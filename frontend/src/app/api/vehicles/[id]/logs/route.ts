import { NextResponse } from 'next/server';
import { execute_kw } from '@/lib/odoo';

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;

    const vehicleId = parseInt(id, 10);

    if (!vehicleId || isNaN(vehicleId)) {
      throw new Error("Invalid Vehicle ID");
    }

    // 2. Fetch logs for this vehicle
    const services = await execute_kw('fleet.vehicle.log.services', 'search_read', [[['vehicle_id', '=', vehicleId]]], {
      fields: ['id', 'description', 'amount', 'date', 'service_type_id', 'state'],
      order: 'date desc' // Assuming date field exists or fallback
    }).catch(async () => {
      // Fallback if date field is invalid
      return await execute_kw('fleet.vehicle.log.services', 'search_read', [[['vehicle_id', '=', vehicleId]]], {
        fields: ['id', 'description', 'amount', 'service_type_id', 'state']
      });
    });

    const maintenanceLogs: any[] = [];
    const challans: any[] = [];
    const fuelLogs: any[] = [];

    services.forEach((s: any) => {
      const desc = (s.description || '').toLowerCase();
      const logItem = {
        id: s.id,
        description: s.description || 'Unknown Service',
        amount: s.amount || 0,
        date: s.date || 'N/A',
        state: s.state || 'done'
      };

      if (desc.includes('challan') || desc.includes('fine')) {
        challans.push(logItem);
      } else if (desc.includes('fuel') || desc.includes('petrol') || desc.includes('diesel')) {
        fuelLogs.push(logItem);
      } else {
        maintenanceLogs.push(logItem);
      }
    });

    return NextResponse.json({ 
      success: true, 
      data: {
        maintenanceLogs,
        challans,
        fuelLogs
      }
    });
  } catch (error: any) {
    console.error("Vehicle Logs Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
