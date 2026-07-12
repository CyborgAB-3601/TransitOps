// @ts-ignore
import xmlrpc from 'xmlrpc';

// Environment variables from your .env.local file
const url = process.env.ODOO_URL || 'https://your-db.odoo.com';
const db = process.env.ODOO_DB || 'your-db';
const username = process.env.ODOO_USERNAME || 'admin@admin.com';
const password = process.env.ODOO_API_KEY || 'your-api-key';

// Odoo uses two endpoints: /xmlrpc/2/common for authentication and /xmlrpc/2/object for data
const commonClient = xmlrpc.createClient({ url: `${url}/xmlrpc/2/common` });
const modelsClient = xmlrpc.createClient({ url: `${url}/xmlrpc/2/object` });

/**
 * Authenticates with Odoo and returns a User ID (uid) required for further requests.
 */
export const authenticate = (): Promise<number> => {
  return new Promise((resolve, reject) => {
    commonClient.methodCall('authenticate', [db, username, password, {}], (error: any, uid: any) => {
      if (error || !uid) {
        reject(error || new Error('Authentication failed'));
      } else {
        resolve(uid);
      }
    });
  });
};

/**
 * Executes a method on an Odoo model (e.g., search_read to fetch data)
 * Example usage: 
 * const vehicles = await execute_kw('fleet.vehicle', 'search_read', [[['state_id', '=', 'Available']]], { fields: ['license_plate', 'model_id'] })
 */
export const execute_kw = async (model: string, method: string, args: any[] = [], kwargs: any = {}): Promise<any> => {
  const uid = await authenticate();
  return new Promise((resolve, reject) => {
    modelsClient.methodCall('execute_kw', [db, uid, password, model, method, args, kwargs], (error: any, result: any) => {
      if (error) {
        reject(error);
      } else {
        resolve(result);
      }
    });
  });
};
