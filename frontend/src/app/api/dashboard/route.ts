import { NextResponse } from 'next/server';
import { execute_kw } from '@/lib/odoo';

export async function GET() {
  try {
    const vehiclesCount = await execute_kw('fleet.vehicle', 'search_count', [[]]);
    const driversCount = await execute_kw('hr.employee', 'search_count', [[['job_title', 'ilike', 'Driver']]]);
    
    // Non-Operational Vehicles: Maintenance or Downgraded
    const nonOpVehiclesCount = await execute_kw('fleet.vehicle', 'search_count', [
      ['|', ['state_id.name', '=', 'Maintenance'], ['state_id.name', '=', 'Downgraded']]
    ]);

    // Active Trips: State != done
    const activeTripsCount = await execute_kw('fleet.vehicle.log.services', 'search_count', [
      [['description', 'ilike', 'Trip'], ['state', '!=', 'done']]
    ]);

    // Weekly Trips Data
    const d = new Date();
    d.setDate(d.getDate() - 7);
    const dateStr = d.toISOString().split('T')[0];

    const recentTrips = await execute_kw('fleet.vehicle.log.services', 'search_read', [
      [['description', 'ilike', 'Trip'], ['create_date', '>=', dateStr]]
    ], { fields: ['create_date'] });

    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const weeklyData = [
      { day: 'Mon', trips: 0 },
      { day: 'Tue', trips: 0 },
      { day: 'Wed', trips: 0 },
      { day: 'Thu', trips: 0 },
      { day: 'Fri', trips: 0 },
      { day: 'Sat', trips: 0 },
      { day: 'Sun', trips: 0 }
    ];

    recentTrips.forEach((t: any) => {
      const tripDate = new Date(t.create_date);
      const dayName = days[tripDate.getDay()];
      const dayObj = weeklyData.find(w => w.day === dayName);
      if (dayObj) dayObj.trips++;
    });

    // Reorder array starting from today - 6 days to today
    const sortedWeekly = [];
    for (let i = 6; i >= 0; i--) {
      const targetDate = new Date();
      targetDate.setDate(targetDate.getDate() - i);
      const dayName = days[targetDate.getDay()];
      sortedWeekly.push(weeklyData.find(w => w.day === dayName));
    }

    return NextResponse.json({ 
      success: true, 
      data: {
        vehicles: vehiclesCount,
        drivers: driversCount,
        activeTrips: activeTripsCount,
        nonOperational: nonOpVehiclesCount,
        weeklyTrips: sortedWeekly
      }
    });
  } catch (error: any) {
    console.error("Odoo API Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
