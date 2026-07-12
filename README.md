# TransitOps: Smart Transport Operations Platform

TransitOps is an end-to-end transport operations platform that digitizes vehicle, driver, dispatch, maintenance, and expense management. It features a modern, dark-mode "Tesla-like" UI built with React, powered by an Odoo Cloud backend.

## Architecture

This project uses a **Headless Architecture**:
- **Frontend**: Next.js (React) + Vanilla CSS. All UI, routing, and user interactions happen here.
- **Backend API**: Next.js Server Routes (API layer) which communicates securely with Odoo using XML-RPC.
- **Database**: Odoo Online (Cloud SaaS). 

---

## Database Schema Mapping

Because we are using Odoo Online (which is free but does not allow uploading custom Python modules), we map our TransitOps requirements to standard Odoo apps (`Fleet` and `Employees`).

### 1. Vehicles (`fleet.vehicle`)
| TransitOps Field | Odoo Backend Field | Data Type | Notes |
| :--- | :--- | :--- | :--- |
| Registration Number | `license_plate` | String | Unique identifier |
| Vehicle Name/Model | `model_id` | Many2One | Link to `fleet.vehicle.model` |
| Maximum Load Capacity | `description` or Custom Tag | String/Tag | Stored in description or via tags |
| Odometer | `odometer` | Float | Current mileage |
| Acquisition Cost | `acquisition_date` & `net_value`| Float | Used for ROI calculations |
| Status | `state_id` | Many2One | Maps to Available, On Trip, In Shop, Retired |

### 2. Drivers (`hr.employee`)
| TransitOps Field | Odoo Backend Field | Data Type | Notes |
| :--- | :--- | :--- | :--- |
| Name | `name` | String | Driver's full name |
| License Number | `identification_id` | String | ID/License number |
| Contact Number | `work_phone` / `mobile_phone` | String | |
| Safety Score | `notes` or Custom Skill | Integer | Represented out of 100 |
| Status | `hr_presence_state` or Tag | Selection | Maps to Available, On Trip, Off Duty, Suspended |

### 3. Trips (`project.task` or `fleet.vehicle.assignation.log`)
*We will track trips as tasks or assignments linking a driver and a vehicle.*
| TransitOps Field | Odoo Backend Field | Data Type | Notes |
| :--- | :--- | :--- | :--- |
| Trip ID | `name` | String | E.g., TRIP-001 |
| Source & Destination| `description` | String | Parsed out of task description |
| Vehicle | `vehicle_id` (Custom ref) | Many2One | The assigned vehicle |
| Driver | `user_ids` | Many2Many | The assigned driver |
| Cargo Weight | `tag_ids` or Note | Float | Weight for this trip |
| Status | `stage_id` | Selection | Draft -> Dispatched -> Completed -> Cancelled |

### 4. Maintenance (`fleet.vehicle.log.services`)
| TransitOps Field | Odoo Backend Field | Data Type | Notes |
| :--- | :--- | :--- | :--- |
| Vehicle | `vehicle_id` | Many2One | |
| Date | `date` | Date | Date of service |
| Description | `description` | String | What was fixed |
| Cost | `amount` | Float | Cost of the service |
| Status | `state` | Selection | Active (In Shop) / Completed |

### 5. Fuel & Expenses (`fleet.vehicle.log.fuel` / `fleet.vehicle.cost.report`)
| TransitOps Field | Odoo Backend Field | Data Type | Notes |
| :--- | :--- | :--- | :--- |
| Vehicle | `vehicle_id` | Many2One | |
| Date | `date` | Date | |
| Liters | `liter` | Float | Fuel volume |
| Cost | `amount` | Float | Total cost |

---

## Project Setup & How it Works

### 1. Odoo Backend Setup (Free)
1. Go to [odoo.com](https://www.odoo.com) and create a free database.
2. Install the **Fleet** and **Employees** apps.
3. Go to your User Settings in Odoo -> Account Security -> **Generate API Key**.
4. You will need your `Database Name`, `Email`, and `API Key`.

### 2. Local Frontend Setup
1. Open this repository in your terminal.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env.local` file in the root directory and add your Odoo credentials:
   ```env
   ODOO_URL=https://your-database-name.odoo.com
   ODOO_DB=your-database-name
   ODOO_USERNAME=your-email@example.com
   ODOO_API_KEY=your_generated_api_key
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```
5. Open `http://localhost:3000` in your browser. The React application will now securely communicate with your live Odoo database!

---

## Deployment

To deploy this project for free:
1. Push the code to a GitHub repository.
2. Go to [Vercel](https://vercel.com) and import the repository.
3. Add your Odoo `.env` variables into the Vercel Environment Variables settings.
4. Click Deploy. Your site will be live instantly!
