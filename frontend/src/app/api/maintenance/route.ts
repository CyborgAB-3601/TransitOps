import { NextResponse } from 'next/server';
import { execute_kw } from '@/lib/odoo';

export async function GET() {
  try {
    const services = await execute_kw('fleet.vehicle.log.services', 'search_read', [[]], { 
      fields: ['vehicle_id', 'amount', 'description', 'state'],
      limit: 50
    });

    const formattedServices = services.map((s: any) => ({
      id: `MNT-${s.id}`,
      vehicle: s.vehicle_id ? s.vehicle_id[1] : 'Unknown',
      date: 'Today', // Hardcoded as fallback since field differs by Odoo version
      type: s.description || 'General Service',
      cost: `$${(s.amount || 0).toFixed(2)}`,
      status: s.state === 'done' ? 'Completed' : 'Active'
    }));

    return NextResponse.json({ success: true, data: formattedServices });
  } catch (error: any) {
    console.error("Odoo API Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
