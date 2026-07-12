import { NextResponse } from 'next/server';
import { execute_kw } from '@/lib/odoo';

export async function GET() {
  try {
    const services = await execute_kw('fleet.vehicle.log.services', 'search_read', [[]], { 
      fields: ['vehicle_id', 'amount', 'description', 'state'],
      limit: 50
    });

    const formattedServices = services
      .filter((s: any) => {
        if (!s.description) return true;
        const desc = s.description.toLowerCase();
        return !(
          desc.includes('fuel') || desc.includes('petrol') || desc.includes('diesel') ||
          desc.includes('toll') || desc.includes('challan') || desc.includes('fine') || desc.includes('parking')
        );
      })
      .map((s: any) => ({
      id: `MNT-${s.id}`,
      vehicle: s.vehicle_id ? s.vehicle_id[1] : 'Unknown',
      date: 'Today', // Hardcoded as fallback since field differs by Odoo version
      type: s.description || 'General Service',
      cost: `₹${(s.amount || 0).toFixed(2)}`,
      status: s.state === 'done' ? 'Completed' : 'Active'
    }));

    return NextResponse.json({ success: true, data: formattedServices });
  } catch (error: any) {
    console.error("Odoo API Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { vehicle_license, type, cost, category } = body;

    // 1. Get Vehicle ID from License Plate
    const vehicleSearch = await execute_kw('fleet.vehicle', 'search', [[['license_plate', '=', vehicle_license]]]);
    const vehicleId = vehicleSearch[0];
    if (!vehicleId) throw new Error("Vehicle not found in Odoo");

    if (category === 'contract') {
      const newLogId = await execute_kw('fleet.vehicle.log.contract', 'create', [{
        vehicle_id: vehicleId,
        amount: parseFloat(cost) || 0.00,
        cost_generated: parseFloat(cost) || 0.00,
        name: type
      }]);
      return NextResponse.json({ success: true, id: newLogId });
    } else {
      // 2. Get standard Service Type for Maintenance
      const serviceTypes = await execute_kw('fleet.service.type', 'search_read', [[['name', 'ilike', 'maintenance']]], {fields: ['id']});
      let serviceTypeId = serviceTypes.length > 0 ? serviceTypes[0].id : null;
      if (!serviceTypeId) {
         serviceTypeId = await execute_kw('fleet.service.type', 'create', [{ name: 'Repair and maintenance', category: 'service' }]);
      }

      // 3. Create the log
      const newLogId = await execute_kw('fleet.vehicle.log.services', 'create', [{
        vehicle_id: vehicleId,
        amount: parseFloat(cost) || 0.00,
        description: type,
        service_type_id: serviceTypeId
      }]);

      // 4. Update vehicle state to Maintenance
      const maintStates = await execute_kw('fleet.vehicle.state', 'search', [[['name', '=', 'Maintenance']]]);
      if (maintStates.length > 0) {
        await execute_kw('fleet.vehicle', 'write', [[vehicleId], { state_id: maintStates[0] }]);
      }

      return NextResponse.json({ success: true, id: newLogId });
    }
  } catch (error: any) {
    console.error("Odoo Maintenance POST Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
