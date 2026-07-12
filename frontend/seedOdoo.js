import xmlrpc from 'xmlrpc';
import dotenv from 'dotenv';
import path from 'path';

// Load variables from .env.local
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

const url = process.env.ODOO_URL;
const db = process.env.ODOO_DB;
const username = process.env.ODOO_USERNAME;
const password = process.env.ODOO_API_KEY;

if (!url || !db || !username || !password) {
  console.error("❌ Missing Odoo credentials in .env.local!");
  process.exit(1);
}

const commonClient = xmlrpc.createClient({ url: `${url}/xmlrpc/2/common` });
const modelsClient = xmlrpc.createClient({ url: `${url}/xmlrpc/2/object` });

const authenticate = () => {
  return new Promise((resolve, reject) => {
    commonClient.methodCall('authenticate', [db, username, password, {}], (error, uid) => {
      if (error || !uid) {
        reject(error || new Error('Authentication failed. Check your API Key and details.'));
      } else {
        resolve(uid);
      }
    });
  });
};

const execute_kw = async (uid, model, method, args = [], kwargs = {}) => {
  return new Promise((resolve, reject) => {
    modelsClient.methodCall('execute_kw', [db, uid, password, model, method, args, kwargs], (error, result) => {
      if (error) {
        reject(error);
      } else {
        resolve(result);
      }
    });
  });
};

async function seedDatabase() {
  console.log("🚀 Connecting to Odoo Database...");
  
  try {
    const uid = await authenticate();
    console.log(`✅ Authenticated successfully! User ID: ${uid}`);

    // 1. Create a Vehicle Brand and Model if it doesn't exist
    console.log("🚗 Creating a Vehicle Brand (Ford)...");
    const brandId = await execute_kw(uid, 'fleet.vehicle.model.brand', 'create', [{ name: 'Ford' }]);
    
    console.log("🚗 Creating a Vehicle Model (Transit)...");
    const modelId = await execute_kw(uid, 'fleet.vehicle.model', 'create', [{ 
      name: 'Transit', 
      brand_id: brandId 
    }]);

    // 2. Create the Vehicle
    console.log("🚙 Adding Vehicle 'VAN-05' to the registry...");
    const vehicleId = await execute_kw(uid, 'fleet.vehicle', 'create', [{
      license_plate: 'VAN-05',
      model_id: modelId,
      odometer: 45200,
      description: 'Max Capacity: 1500 kg', // Storing capacity in description
    }]);
    console.log(`✅ Vehicle Created! ID: ${vehicleId}`);

    // 3. Create a Driver
    console.log("🧑‍✈️ Adding Driver 'Alex Johnson'...");
    const driverId = await execute_kw(uid, 'hr.employee', 'create', [{
      name: 'Alex Johnson',
      job_title: 'Driver',
      work_phone: '+1 555-0198',
    }]);
    console.log(`✅ Driver Created! ID: ${driverId}`);

    console.log("🎉 Database Seeded Successfully! Go check your Odoo dashboard.");

  } catch (err) {
    console.error("❌ Error interacting with Odoo API:", err);
  }
}

seedDatabase();
