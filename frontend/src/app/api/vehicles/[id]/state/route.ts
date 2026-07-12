import { NextResponse } from 'next/server';
import { execute_kw } from '@/lib/odoo';

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await req.json();
    const { stateName } = body; // e.g., 'Maintenance', 'Downgraded'
    
    if (!stateName) {
      throw new Error("Missing stateName in request body");
    }

    const vehicleId = parseInt(id, 10);

    if (!vehicleId || isNaN(vehicleId)) {
      throw new Error("Invalid Vehicle ID");
    }

    // 2. Find the correct state ID from fleet.vehicle.state
    const states = await execute_kw('fleet.vehicle.state', 'search', [[['name', '=', stateName]]]);
    const targetStateId = states.length > 0 ? states[0] : null;

    if (!targetStateId) {
      throw new Error(`State '${stateName}' not found in Odoo database.`);
    }

    // 3. Update the vehicle
    await execute_kw('fleet.vehicle', 'write', [[vehicleId], { state_id: targetStateId }]);

    // 4. If moving to Available, close open maintenance logs
    if (stateName === 'Available') {
      const activeServices = await execute_kw('fleet.vehicle.log.services', 'search', [[['vehicle_id', '=', vehicleId], ['state', '!=', 'done'], ['description', 'not ilike', 'Trip']]]);
      if (activeServices.length > 0) {
        await execute_kw('fleet.vehicle.log.services', 'write', [activeServices, { state: 'done' }]);
      }
    }

    return NextResponse.json({ success: true, message: `Vehicle state updated to ${stateName}` });
  } catch (error: any) {
    console.error("Vehicle State Update Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
