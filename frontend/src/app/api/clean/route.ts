import { NextResponse } from 'next/server';
import { execute_kw } from '@/lib/odoo';

export async function GET() {
  try {
    const logs = await execute_kw('fleet.vehicle.log.services', 'search', [[['description', 'not ilike', 'Trip']]]);
    if (logs.length > 0) {
      await execute_kw('fleet.vehicle.log.services', 'unlink', [logs]);
    }
    
    // Also reset any vehicles that are stuck in 'Maintenance' back to 'Available'
    const maintStates = await execute_kw('fleet.vehicle.state', 'search', [[['name', '=', 'Maintenance']]]);
    const availStates = await execute_kw('fleet.vehicle.state', 'search', [[['name', '=', 'Registered']]]);
    
    if (maintStates.length > 0 && availStates.length > 0) {
      const stuckVehicles = await execute_kw('fleet.vehicle', 'search', [[['state_id', '=', maintStates[0]]]]);
      if (stuckVehicles.length > 0) {
         await execute_kw('fleet.vehicle', 'write', [stuckVehicles, { state_id: availStates[0] }]);
      }
    }
    
    return NextResponse.json({ success: true, deleted: logs.length });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message });
  }
}
