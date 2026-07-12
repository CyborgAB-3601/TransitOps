import { NextResponse } from 'next/server';
import { execute_kw } from '@/lib/odoo';

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const { driverName } = await req.json();
    const targetVehicleId = parseInt(id, 10);
    
    // 1. Search for all vehicles to find any that have this driver currently assigned.
    const allVehicles = await execute_kw('fleet.vehicle', 'search_read', [[]], {
      fields: ['id', 'description', 'license_plate']
    });

    // We only want 1 vehicle to have this driver assigned.
    const existingAssignments = allVehicles.filter((v: any) => v.description && v.description.includes(`AssignedDriver: ${driverName}`));
    
    for (const oldVeh of existingAssignments) {
      if (oldVeh.id !== targetVehicleId) {
        // Remove the AssignedDriver from this old vehicle
        const parts = oldVeh.description.split('|').map((p: string) => p.trim());
        const cleanedParts = parts.filter((p: string) => !p.startsWith('AssignedDriver:'));
        const newDesc = cleanedParts.join(' | ');
        await execute_kw('fleet.vehicle', 'write', [[oldVeh.id], { description: newDesc }]);
      }
    }

    // 2. Assign to the target vehicle
    const targetVehicle = allVehicles.find((v: any) => v.id === targetVehicleId);
    if (!targetVehicle) {
      return NextResponse.json({ success: false, error: 'Vehicle not found' }, { status: 404 });
    }

    const parts = targetVehicle.description ? targetVehicle.description.split('|').map((p: string) => p.trim()) : [];
    const cleanedParts = parts.filter((p: string) => !p.startsWith('AssignedDriver:'));
    
    // Only append if we're actually assigning someone (driverName could be empty if "Unassigning")
    if (driverName && driverName !== 'None') {
      cleanedParts.push(`AssignedDriver: ${driverName}`);
    }
    
    const finalDesc = cleanedParts.join(' | ');
    await execute_kw('fleet.vehicle', 'write', [[targetVehicleId], { description: finalDesc }]);

    return NextResponse.json({ success: true, message: `Driver ${driverName} assigned to vehicle.` });
  } catch (error: any) {
    console.error("Assign Driver Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
