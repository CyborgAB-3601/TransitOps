import { NextResponse } from 'next/server';
import { execute_kw } from '@/lib/odoo';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    // Fetch logs that have 'Trip:' in the description or use the Dispatch Trip service type
    const trips = await execute_kw('fleet.vehicle.log.services', 'search_read', [[['description', 'ilike', 'Trip']]], { 
      fields: ['vehicle_id', 'description', 'state', 'create_date'],
      limit: 50
    });

    const formattedTrips = trips.map((t: any) => {
      const desc = t.description || '';
      const estDistMatch = desc.match(/Est Dist:\s*([\d.\-]+)km/);
      const distance = estDistMatch ? estDistMatch[1] : '--';
      
      const driverMatch = desc.match(/Driver:\s*([^|]+)/);
      const driver = driverMatch ? driverMatch[1].trim() : 'Unassigned';

        let status = 'Dispatched';
        if (t.state === 'done') {
          status = 'Completed';
        } else if (desc.includes('Status: In Transit')) {
          status = 'Active';
        }

        const tripMatch = desc.match(/Trip:\s*(.+?)\s*to\s*([^|]+)/);
        const source = tripMatch ? tripMatch[1].trim() : 'Unknown';
        const destination = tripMatch ? tripMatch[2].trim() : 'Unknown';

        return {
          id: `TRP-${t.id}`,
          vehicle: t.vehicle_id ? t.vehicle_id[1] : 'Unknown',
          driver,
          source,
          destination,
          sourceCoords: { x: -118.2437, y: 34.0522 }, // Mock Los Angeles
          destCoords: { x: -122.4194, y: 37.7749 },   // Mock San Francisco
          details: desc.replace('Trip:', '').replace('| Status: In Transit', '').trim(),
          distance,
          date: t.create_date ? t.create_date.split(' ')[0] : 'Today',
          status
        };
    });

    return NextResponse.json({ success: true, data: formattedTrips });
  } catch (error: any) {
    console.error("Odoo API Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { vehicle_license, driver_name, source, destination, cargo_weight, est_distance } = body;

    // 1. Get Vehicle ID
    const vehicleSearch = await execute_kw('fleet.vehicle', 'search', [[['license_plate', '=', vehicle_license]]]);
    const vehicleId = vehicleSearch[0];
    if (!vehicleId) throw new Error("Vehicle not found in Odoo");

    // 1.5 Pre-Dispatch Validation: Check if Driver or Vehicle already has an active trip
    const activeTrips = await execute_kw('fleet.vehicle.log.services', 'search_read', [
      [['description', 'ilike', 'Trip'], ['state', '!=', 'done']]
    ], { fields: ['vehicle_id', 'description'] });
    
    for (const t of activeTrips) {
      if (t.vehicle_id && t.vehicle_id[0] === vehicleId) {
        throw new Error("This vehicle is already dispatched on an active trip.");
      }
      if (t.description && t.description.includes(`Driver: ${driver_name}`)) {
        throw new Error("This driver is already assigned to an active trip.");
      }
    }

    // 2. Get or Create Service Type for Trips
    const serviceTypes = await execute_kw('fleet.service.type', 'search_read', [[['name', '=', 'Dispatch Trip']]], {fields: ['id']});
    let tripTypeId = serviceTypes.length > 0 ? serviceTypes[0].id : null;
    if (!tripTypeId) {
       tripTypeId = await execute_kw('fleet.service.type', 'create', [{ name: 'Dispatch Trip', category: 'service' }]);
    }

    // 3. Create the log
    const description = `Trip: ${source} to ${destination} | Driver: ${driver_name} | Cargo: ${cargo_weight}kg | Est Dist: ${est_distance || '--'}km`;
    
    const newTripId = await execute_kw('fleet.vehicle.log.services', 'create', [{
      vehicle_id: vehicleId,
      amount: 0.00,
      description: description,
      service_type_id: tripTypeId
    }]);

    // 4. Automatically update the vehicle's state to "Assigned" and set AssignedDriver
    const assignedState = await execute_kw('fleet.vehicle.state', 'search', [[['name', '=', 'Assigned']]]);
    if (assignedState.length > 0) {
      await execute_kw('fleet.vehicle', 'write', [[vehicleId], { state_id: assignedState[0] }]);
    }
    
    // Automatically assign the driver to this vehicle (and remove from others to enforce 1:1)
    const allVehicles = await execute_kw('fleet.vehicle', 'search_read', [[]], { fields: ['id', 'description'] });
    const existingAssignments = allVehicles.filter((v: any) => v.description && v.description.includes(`AssignedDriver: ${driver_name}`));
    for (const oldVeh of existingAssignments) {
      if (oldVeh.id !== vehicleId) {
        const cleanedParts = oldVeh.description.split('|').map((p: string) => p.trim()).filter((p: string) => !p.startsWith('AssignedDriver:'));
        await execute_kw('fleet.vehicle', 'write', [[oldVeh.id], { description: cleanedParts.join(' | ') }]);
      }
    }
    const targetVehicle = allVehicles.find((v: any) => v.id === vehicleId);
    if (targetVehicle) {
      const parts = targetVehicle.description ? targetVehicle.description.split('|').map((p: string) => p.trim()) : [];
      const cleanedParts = parts.filter((p: string) => !p.startsWith('AssignedDriver:'));
      cleanedParts.push(`AssignedDriver: ${driver_name}`);
      await execute_kw('fleet.vehicle', 'write', [[vehicleId], { description: cleanedParts.join(' | ') }]);
    }

    return NextResponse.json({ success: true, id: newTripId });
  } catch (error: any) {
    console.error("Odoo Trip POST Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
