import { NextResponse } from 'next/server';
import { execute_kw } from '@/lib/odoo';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const vehicles = await execute_kw('fleet.vehicle', 'search_read', [[]], { 
      fields: ['license_plate', 'model_id', 'odometer', 'description', 'state_id', 'image_1920', 'car_value', 'net_car_value'],
      limit: 50
    });

    let contractError = null;
    const contracts = await execute_kw('fleet.vehicle.log.contract', 'search_read', [[]], {
      limit: 100
    }).catch((e: any) => {
      contractError = e.message;
      return [];
    });

    // Map Odoo data to frontend structure
    const formattedVehicles = vehicles.map((v: any) => {
      const descClean = v.description ? v.description.replace(/<[^>]*>?/gm, '') : '';
      
      const vContract = contracts.find((c: any) => c.vehicle_id && c.vehicle_id[0] === v.id);
      // Odoo varies between 'cost_generated', 'sum_cost', 'cost_amount', and 'amount' for Activation/Total cost.
      const contractCost = vContract ? (vContract.cost_generated || vContract.sum_cost || vContract.cost_amount || vContract.amount) : null;

      return {
        id: v.license_plate || 'UNKNOWN',
        odoo_id: v.id,
        model: v.model_id ? v.model_id[1] : 'Unknown Model',
        type: descClean.includes('Type:') ? descClean.split('|').find((s: string) => s.includes('Type:'))?.replace('Type:', '').trim() || 'Standard' : 'Standard',
        capacity: descClean.includes('Capacity:') ? descClean.split('|').find((s: string) => s.includes('Capacity:'))?.replace('Capacity:', '').trim() || 'N/A' : 'N/A',
        assignedDriver: descClean.includes('AssignedDriver:') ? descClean.split('|').find((s: string) => s.includes('AssignedDriver:'))?.replace('AssignedDriver:', '').trim() || null : null,
        odo: v.odometer || 0,
        status: v.state_id ? v.state_id[1] : 'Available',
        image: v.image_1920 || null,
        initialCost: v.net_car_value || v.car_value || contractCost || 0 // Strictly from Odoo
      };
    });

    return NextResponse.json(formattedVehicles);
  } catch (error: any) {
    console.error("Odoo API Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { license_plate, model_name, type, capacity, odometer, image_base64 } = body;

    // 1. Find or create the model in Odoo
    const modelSearch = await execute_kw('fleet.vehicle.model', 'search', [[['name', '=', model_name]]]);
    let modelId = modelSearch[0];
    if (!modelId) {
       // Just fallback to the first model if it doesn't exist for demo purposes, 
       // or create it. Let's just create it under a Generic brand.
       const brandSearch = await execute_kw('fleet.vehicle.model.brand', 'search', [[]]);
       let brandId = brandSearch[0];
       modelId = await execute_kw('fleet.vehicle.model', 'create', [{ name: model_name, brand_id: brandId }]);
    }

    // 2. Format description
    const description = `Type: ${type} | Capacity: ${capacity}`;

    // 3. Prepare vehicle payload
    const payload: any = {
      license_plate,
      model_id: modelId,
      odometer: parseInt(odometer) || 0,
      description
    };

    // Strip the "data:image/jpeg;base64," prefix if it exists before sending to Odoo
    if (image_base64) {
      const base64Data = image_base64.split(',')[1] || image_base64;
      payload.image_1920 = base64Data;
    }

    const newVehicleId = await execute_kw('fleet.vehicle', 'create', [payload]);

    return NextResponse.json({ success: true, id: newVehicleId });

  } catch (error: any) {
    console.error("Odoo POST Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const body = await req.json();
    const { odoo_id, license_plate, model_name, type, capacity, odometer, image_base64 } = body;

    if (!odoo_id) throw new Error("Missing odoo_id for update");

    const payload: any = {};
    if (license_plate) payload.license_plate = license_plate;
    if (odometer) payload.odometer = parseInt(odometer) || 0;
    if (type || capacity) payload.description = `Type: ${type || 'Standard'} | Capacity: ${capacity || 'N/A'}`;

    if (model_name) {
      const modelSearch = await execute_kw('fleet.vehicle.model', 'search', [[['name', '=', model_name]]]);
      let modelId = modelSearch[0];
      if (!modelId) {
         const brandSearch = await execute_kw('fleet.vehicle.model.brand', 'search', [[]]);
         let brandId = brandSearch[0];
         modelId = await execute_kw('fleet.vehicle.model', 'create', [{ name: model_name, brand_id: brandId }]);
      }
      payload.model_id = modelId;
    }

    if (image_base64 && image_base64.length > 100) {
      const base64Data = image_base64.split(',')[1] || image_base64;
      payload.image_1920 = base64Data;
    }

    const success = await execute_kw('fleet.vehicle', 'write', [[parseInt(odoo_id)], payload]);

    return NextResponse.json({ success: true });

  } catch (error: any) {
    console.error("Odoo PUT Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
