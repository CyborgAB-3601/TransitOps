import { NextResponse } from 'next/server';
import { execute_kw } from '@/lib/odoo';

export async function GET() {
  try {
    const vehicles = await execute_kw('fleet.vehicle', 'search_read', [[]], { 
      fields: ['license_plate', 'model_id', 'odometer', 'description', 'state_id'],
      limit: 50
    });

    // Map Odoo data to frontend structure
    const formattedVehicles = vehicles.map((v: any) => {
      const descClean = v.description ? v.description.replace(/<[^>]*>?/gm, '') : '';
      return {
        id: v.license_plate || 'UNKNOWN',
        model: v.model_id ? v.model_id[1] : 'Unknown Model',
        type: descClean.includes('Type:') ? descClean.split('|')[0].replace('Type:', '').trim() : 'Standard',
        capacity: descClean.includes('Capacity:') ? descClean.split('Capacity:')[1].trim() : 'N/A',
        odo: v.odometer || 0,
        status: v.state_id ? v.state_id[1] : 'Available'
      };
    });

    return NextResponse.json({ success: true, data: formattedVehicles });
  } catch (error: any) {
    console.error("Odoo API Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
