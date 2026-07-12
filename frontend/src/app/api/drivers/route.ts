import { NextResponse } from 'next/server';
import { execute_kw } from '@/lib/odoo';

export async function GET() {
  try {
    const drivers = await execute_kw('hr.employee', 'search_read', [[['job_title', 'ilike', 'Driver']]], { 
      fields: ['name', 'job_title', 'work_phone', 'department_id', 'image_1920'],
      limit: 50
    });

    const formattedDrivers = drivers.map((d: any) => {
      const parts = d.job_title ? d.job_title.split('|') : [];
      return {
        name: d.name,
        license: parts[1] || ('DL-' + Math.floor(Math.random() * 900000 + 100000)),
        category: parts[2] || 'Heavy Rigid', 
        expiry: parts[3] || '12/2028',
        score: Math.floor(Math.random() * 40 + 60), 
        status: 'Available',
        image: d.image_1920 || null
      };
    });

    return NextResponse.json({ success: true, data: formattedDrivers });
  } catch (error: any) {
    console.error("Odoo API Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { name, license, category, expiry, image_base64 } = body;

    const payload: any = {
      name,
      // Workaround: Store extra fields in job_title separated by |
      job_title: `Driver|${license || 'N/A'}|${category || 'Standard'}|${expiry || 'N/A'}`
    };

    if (image_base64) {
      const base64Data = image_base64.split(',')[1] || image_base64;
      payload.image_1920 = base64Data;
    }

    const newDriverId = await execute_kw('hr.employee', 'create', [payload]);

    return NextResponse.json({ success: true, id: newDriverId });

  } catch (error: any) {
    console.error("Odoo POST Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
