import { NextResponse } from 'next/server';
import { execute_kw } from '@/lib/odoo';

export async function GET() {
  try {
    // 1. Fetch available vehicles from Odoo
    // We map 'fleet.vehicle' which is the standard Odoo vehicle model
    const vehicles = await execute_kw('fleet.vehicle', 'search_read', [[['state_id', '!=', false]]], { 
      fields: ['license_plate', 'model_id', 'odometer'],
      limit: 50
    });

    // 2. Return as clean JSON to our React frontend
    return NextResponse.json({ success: true, data: vehicles });
  } catch (error: any) {
    console.error("Odoo API Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
