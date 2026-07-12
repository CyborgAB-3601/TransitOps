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

async function seedDatabase() {
  console.log("🚀 Connecting to Odoo Database...");
  try {
    const uid = await authenticate();
    console.log(`✅ Authenticated! User ID: ${uid}`);

    // --- GET VEHICLES ---
    const existingVehicles = await execute_kw(uid, 'fleet.vehicle', 'search_read', [[]], {fields: ['id', 'license_plate']});
    if (existingVehicles.length === 0) {
       console.log("No vehicles found to attach maintenance to.");
       return;
    }
    const vehicleId = existingVehicles[0].id;

    // --- FIND SERVICE TYPES ---
    // Odoo fleet module uses fleet.service.type
    const serviceTypes = await execute_kw(uid, 'fleet.service.type', 'search_read', [[]], {fields: ['id', 'name', 'category']});
    
    let maintenanceTypeId = null;
    let expenseTypeId = null;

    if (serviceTypes.length > 0) {
       // Just grab any valid service type for the demo
       maintenanceTypeId = serviceTypes.find(t => t.name.includes('Repair') || t.name.includes('Maintenance'))?.id || serviceTypes[0].id;
       expenseTypeId = serviceTypes.find(t => t.name.includes('Fuel') || t.name.includes('Tax'))?.id || serviceTypes[0].id;
    } else {
       // If no service types exist, we create them
       maintenanceTypeId = await execute_kw(uid, 'fleet.service.type', 'create', [{ name: 'Repair and Maintenance', category: 'service' }]);
       expenseTypeId = await execute_kw(uid, 'fleet.service.type', 'create', [{ name: 'Fuel / Toll', category: 'both' }]);
    }

    // --- MAINTENANCE (fleet.vehicle.log.services) ---
    console.log("🔧 Seeding Maintenance Log...");
    await execute_kw(uid, 'fleet.vehicle.log.services', 'create', [{
      vehicle_id: vehicleId,
      amount: 450.00,
      description: 'Brake Replacement',
      service_type_id: maintenanceTypeId
    }]);

    console.log("⛽ Seeding Expense Log...");
    await execute_kw(uid, 'fleet.vehicle.log.services', 'create', [{
      vehicle_id: vehicleId,
      amount: 120.00,
      description: 'Diesel Refuel (120L)',
      service_type_id: expenseTypeId
    }]);

    console.log("🎉 Database Seeded Successfully!");
  } catch (err) {
    console.error("❌ Error interacting with Odoo API:", err);
  }
}

seedDatabase();
