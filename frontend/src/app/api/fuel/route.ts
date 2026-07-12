import { NextResponse } from 'next/server';
import { execute_kw } from '@/lib/odoo';

export async function GET() {
  try {
    const services = await execute_kw('fleet.vehicle.log.services', 'search_read', [[]], { 
      fields: ['vehicle_id', 'amount', 'description'],
      limit: 100
    });

    const formatted = services
      .filter((s: any) => s.description && (s.description.toLowerCase().includes('fuel') || s.description.toLowerCase().includes('petrol') || s.description.toLowerCase().includes('diesel')))
      .map((s: any) => ({
        id: "FUEL-" + s.id,
        vehicle: s.vehicle_id ? s.vehicle_id[1] : 'Unknown',
        date: 'Today',
        type: s.description || 'Fuel Fill',
        cost: "$" + (s.amount || 0).toFixed(2),
        liters: 0
      }));

    return NextResponse.json({ success: true, data: formatted });
  } catch (error: any) {
    console.error("Odoo Fuel API Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { vehicle_license, cost, liters } = body;

    const vehicleSearch = await execute_kw('fleet.vehicle', 'search', [[['license_plate', '=', vehicle_license]]]);
    const vehicleId = vehicleSearch[0];
    if (!vehicleId) throw new Error("Vehicle not found in Odoo");

    // Get or Create Service Type for Fuel
    const serviceTypes = await execute_kw('fleet.service.type', 'search_read', [[['name', '=', 'Fuel Fill']]], {fields: ['id']});
    let serviceTypeId = serviceTypes.length > 0 ? serviceTypes[0].id : null;
    if (!serviceTypeId) {
       serviceTypeId = await execute_kw('fleet.service.type', 'create', [{ name: 'Fuel Fill', category: 'service' }]);
    }

    const newLogId = await execute_kw('fleet.vehicle.log.services', 'create', [{
      vehicle_id: vehicleId,
      amount: parseFloat(cost) || 0.00,
      description: `Fuel Fill - ${liters}L`,
      service_type_id: serviceTypeId
    }]);

    return NextResponse.json({ success: true, id: newLogId });
  } catch (error: any) {
    console.error("Odoo Fuel POST Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
