import { NextResponse } from 'next/server';
import { execute_kw } from '@/lib/odoo';

export async function GET() {
  try {
    const services = await execute_kw('fleet.vehicle.log.services', 'search_read', [[]], { limit: 10 });
    
    // Also try to check if hr.employee exists and has driver info
    const employees = await execute_kw('hr.employee', 'search_read', [[]], { limit: 5 }).catch(() => []);
    
    return NextResponse.json({ success: true, services, employees });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
