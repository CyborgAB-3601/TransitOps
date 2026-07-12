import { NextResponse } from 'next/server';
import { execute_kw } from '@/lib/odoo';

export async function GET() {
  try {
    const drivers = await execute_kw('hr.employee', 'search_read', [[['job_title', 'ilike', 'Driver']]], { 
      fields: ['name', 'job_title', 'work_phone', 'department_id'],
      limit: 50
    });

    const formattedDrivers = drivers.map((d: any) => ({
      name: d.name,
      license: 'DL-' + Math.floor(Math.random() * 900000 + 100000), // Mocked for now as employee standard fields don't have this
      category: 'Heavy Rigid', 
      expiry: '12/2028',
      score: Math.floor(Math.random() * 40 + 60), 
      status: 'Available'
    }));

    return NextResponse.json({ success: true, data: formattedDrivers });
  } catch (error: any) {
    console.error("Odoo API Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
