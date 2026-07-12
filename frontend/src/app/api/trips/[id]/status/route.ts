import { NextResponse } from 'next/server';
import { execute_kw } from '@/lib/odoo';

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await req.json();
    const { action } = body; // 'Accept', 'Complete', 'Reject'

    // The id coming in is something like 'TRP-18'. We need to extract the number.
    const numericId = parseInt(id.replace('TRP-', ''), 10);
    if (!numericId || isNaN(numericId)) {
      throw new Error("Invalid Trip ID");
    }

    if (action === 'Complete') {
      // Mark as done
      await execute_kw('fleet.vehicle.log.services', 'write', [[numericId], { state: 'done' }]);
    } else if (action === 'Accept') {
      // Append "| Status: In Transit" to description if not already there
      const currentRecs = await execute_kw('fleet.vehicle.log.services', 'read', [[numericId]], { fields: ['description'] });
      if (currentRecs.length > 0) {
        let desc = currentRecs[0].description || '';
        if (!desc.includes('Status: In Transit')) {
          desc = `${desc} | Status: In Transit`;
          await execute_kw('fleet.vehicle.log.services', 'write', [[numericId], { description: desc }]);
        }
      }
    } else if (action === 'Reject') {
       // Since the standard model might not allow arbitrary 'cancelled', we can remove the driver assignment.
       const currentRecs = await execute_kw('fleet.vehicle.log.services', 'read', [[numericId]], { fields: ['description'] });
       if (currentRecs.length > 0) {
         let desc = currentRecs[0].description || '';
         // Remove driver assignment so it falls back to unassigned
         desc = desc.replace(/\|\s*Driver:\s*[^|]+/, '| Driver: Unassigned');
         await execute_kw('fleet.vehicle.log.services', 'write', [[numericId], { description: desc }]);
       }
    } else {
      throw new Error("Invalid action");
    }

    return NextResponse.json({ success: true, message: `Trip status updated` });
  } catch (error: any) {
    console.error("Trip Status Update Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
