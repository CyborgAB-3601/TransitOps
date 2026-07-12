import { NextResponse } from 'next/server';
import { execute_kw } from '@/lib/odoo';

export async function GET() {
  try {
    const vehiclesCount = await execute_kw('fleet.vehicle', 'search_count', [[]]);
    const driversCount = await execute_kw('hr.employee', 'search_count', [[['job_title', 'ilike', 'Driver']]]);
    const activeTripsCount = await execute_kw('fleet.vehicle', 'search_count', [[['state_id', '!=', false]]]); // Mocking active trips as vehicles with states

    return NextResponse.json({ 
      success: true, 
      data: {
        vehicles: vehiclesCount,
        drivers: driversCount,
        activeTrips: activeTripsCount
      }
    });
  } catch (error: any) {
    console.error("Odoo API Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
