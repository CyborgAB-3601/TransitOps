import { NextResponse } from 'next/server';
import { execute_kw } from '@/lib/odoo';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const drivers = await execute_kw('hr.employee', 'search_read', [[['job_title', 'ilike', 'Driver']]], {
      fields: ['id', 'name', 'additional_note', 'image_1920']
    });

    const activeTrips = await execute_kw('fleet.vehicle.log.services', 'search_read', [[['description', 'ilike', 'Trip'], ['state', '!=', 'done']]], { fields: ['description'] }).catch(() => []);
    const driversOnTrip = activeTrips.map((t: any) => {
      const match = t.description?.match(/Driver:\s*([^|]+)/);
      return match ? match[1].trim() : null;
    }).filter(Boolean);

    const formattedDrivers = drivers.map((d: any) => {
      let license = 'N/A';
      let expiry = 'N/A';
      let category = 'Standard';
      let isSuspended = false;
      try {
        if (d.additional_note) {
          const parsed = JSON.parse(d.additional_note);
          license = parsed.license || parsed.dl || 'N/A';
          expiry = parsed.expiry || 'N/A';
          category = parsed.category || 'Standard';
          isSuspended = parsed.suspended === true;
        }
      } catch (e) {}

      let activeStatus = driversOnTrip.includes(d.name) ? 'On Trip' : 'Available';

      return {
        id: d.id,
        odoo_id: d.id,
        name: d.name,
        license,
        category,
        expiry,
        image: d.image_1920 ? d.image_1920.toString() : null,
        score: Math.floor(Math.random() * 30) + 70, // mocked score
        status: isSuspended ? 'Suspended' : activeStatus
      };
    });

    return NextResponse.json({ success: true, data: formattedDrivers });
  } catch (error: any) {
    console.error("Drivers GET Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { name, license, category, expiry, image_base64 } = body;

    if (!name || (!license && !body.dl) || !expiry) {
      throw new Error("Missing required fields: name, license, expiry");
    }

    const additional_note = JSON.stringify({ license: license || body.dl, category, expiry });

    const payload: any = {
      name,
      job_title: 'Driver',
      additional_note
    };

    if (image_base64) {
      payload.image_1920 = image_base64.split(',')[1] || image_base64;
    }

    const newDriverId = await execute_kw('hr.employee', 'create', [payload]);

    return NextResponse.json({ success: true, id: newDriverId });
  } catch (error: any) {
    console.error("Drivers POST Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const body = await req.json();
    const { odoo_id, name, license, category, expiry, image_base64, suspended } = body;

    if (!odoo_id) throw new Error("Missing odoo_id");

    const additional_note = JSON.stringify({ license, category, expiry, suspended });
    
    const payload: any = {
      name,
      additional_note
    };

    if (image_base64) {
      payload.image_1920 = image_base64.split(',')[1] || image_base64;
    }

    const result = await execute_kw('hr.employee', 'write', [[parseInt(odoo_id)], payload]);
    return NextResponse.json({ success: true, result });
  } catch (error: any) {
    console.error("Drivers PUT Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
