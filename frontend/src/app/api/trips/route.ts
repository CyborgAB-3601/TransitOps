import { NextResponse } from 'next/server';
import { execute_kw } from '@/lib/odoo';

export async function GET() {
  try {
    // Fetch logs that have 'Trip:' in the description or use the Dispatch Trip service type
    const trips = await execute_kw('fleet.vehicle.log.services', 'search_read', [[['description', 'ilike', 'Trip']]], { 
      fields: ['vehicle_id', 'description', 'state', 'create_date'],
      limit: 50
    });

    const formattedTrips = trips.map((t: any) => ({
      id: `TRP-${t.id}`,
      vehicle: t.vehicle_id ? t.vehicle_id[1] : 'Unknown',
      details: t.description ? t.description.replace('Trip:', '').trim() : 'N/A',
      date: t.create_date ? t.create_date.split(' ')[0] : 'Today',
      status: t.state === 'done' ? 'Completed' : 'Dispatched'
    }));

    return NextResponse.json({ success: true, data: formattedTrips });
  } catch (error: any) {
    console.error("Odoo API Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
