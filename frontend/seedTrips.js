import xmlrpc from 'xmlrpc';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

const url = process.env.ODOO_URL;
const db = process.env.ODOO_DB;
const username = process.env.ODOO_USERNAME;
const password = process.env.ODOO_API_KEY;

const commonClient = xmlrpc.createClient({ url: `${url}/xmlrpc/2/common` });
const modelsClient = xmlrpc.createClient({ url: `${url}/xmlrpc/2/object` });

const authenticate = () => new Promise((resolve, reject) => {
  commonClient.methodCall('authenticate', [db, username, password, {}], (error, uid) => {
    if (error || !uid) reject(error || new Error('Authentication failed'));
    else resolve(uid);
  });
});

const execute_kw = async (uid, model, method, args = [], kwargs = {}) => new Promise((resolve, reject) => {
  modelsClient.methodCall('execute_kw', [db, uid, password, model, method, args, kwargs], (error, result) => {
    if (error) reject(error);
    else resolve(result);
  });
});

async function seedTrips() {
  console.log("🚀 Connecting to Odoo Database to seed Trips...");
  try {
    const uid = await authenticate();
    
    // Get Vehicles
    const vehicles = await execute_kw(uid, 'fleet.vehicle', 'search_read', [[]], {fields: ['id', 'license_plate']});
    if (vehicles.length === 0) return console.log("No vehicles found.");
    
    // Get or Create Service Type for Trips
    const serviceTypes = await execute_kw(uid, 'fleet.service.type', 'search_read', [[]], {fields: ['id', 'name']});
    let tripTypeId = serviceTypes.find(t => t.name === 'Dispatch Trip')?.id;
    if (!tripTypeId) {
       tripTypeId = await execute_kw(uid, 'fleet.service.type', 'create', [{ name: 'Dispatch Trip', category: 'service' }]);
    }

    console.log("🚚 Seeding Trips...");
    await execute_kw(uid, 'fleet.vehicle.log.services', 'create', [{
      vehicle_id: vehicles[0].id,
      amount: 0.00,
      description: 'Trip: Warehouse A to Distribution Center (450kg)',
      service_type_id: tripTypeId
    }]);

    await execute_kw(uid, 'fleet.vehicle.log.services', 'create', [{
      vehicle_id: vehicles.length > 1 ? vehicles[1].id : vehicles[0].id,
      amount: 0.00,
      description: 'Trip: Port F to Skye (1,200kg)',
      service_type_id: tripTypeId
    }]);

    console.log("🎉 Trips Seeded Successfully!");
  } catch (err) {
    console.error("❌ Error interacting with Odoo API:", err);
  }
}

seedTrips();
