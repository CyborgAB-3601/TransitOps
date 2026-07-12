import { NextResponse } from 'next/server';
import { execute_kw } from '@/lib/odoo';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    // 1. Get vehicles in Maintenance
    // State ID 4 is "Maintenance" based on our previous script, but to be robust, we fetch the state first.
    const maintState = await execute_kw('fleet.vehicle.state', 'search', [[['name', '=', 'Maintenance']]]);
    const maintStateId = maintState.length > 0 ? maintState[0] : -1;
    
    let vehiclesInMaint = 0;
    if (maintStateId !== -1) {
      vehiclesInMaint = await execute_kw('fleet.vehicle', 'search_count', [[['state_id', '=', maintStateId]]]);
    }

    // 2. Fetch Drivers and their License Data
    const drivers = await execute_kw('hr.employee', 'search_read', [[['job_title', 'ilike', 'Driver']]], {
      fields: ['id', 'name', 'additional_note', 'image_1920']
    });

    const activeTrips = await execute_kw('fleet.vehicle.log.services', 'search_read', [[['description', 'ilike', 'Trip'], ['state', '!=', 'done']]], { fields: ['description', 'vehicle_id'] }).catch(() => []);
    const driversOnTripMap: Record<string, string> = {};
    activeTrips.forEach((t: any) => {
      const match = t.description?.match(/Driver:\s*([^|]+)/);
      if (match && t.vehicle_id) {
        driversOnTripMap[match[1].trim()] = t.vehicle_id[1];
      }
    });

    const parsedDrivers = drivers.map((d: any) => {
      let license = 'N/A';
      let expiry = 'N/A';
      let category = 'Standard';
      let status = 'Unknown';
      
      try {
        if (d.additional_note) {
          const parsed = JSON.parse(d.additional_note);
          license = parsed.license || parsed.dl || 'N/A';
          expiry = parsed.expiry || 'N/A';
          category = parsed.category || 'Standard';
          
          if (parsed.suspended) {
            status = 'Suspended';
          } else if (expiry !== 'N/A') {
            const expDate = new Date(expiry);
            const today = new Date();
            const diffTime = expDate.getTime() - today.getTime();
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            
            if (diffDays < 0) status = 'Expired';
            else if (diffDays <= 30) status = 'Expiring Soon';
            else status = 'Valid';
          }
        }
      } catch (e) {
        // Not JSON, ignore
      }

      return {
        id: d.id,
        odoo_id: d.id,
        name: d.name,
        license,
        category,
        expiry,
        image: d.image_1920 ? d.image_1920.toString() : null,
        score: Math.floor(Math.random() * 30) + 70, // mocked score
        suspended: !!(d.additional_note && JSON.parse(d.additional_note).suspended),
        assignment: driversOnTripMap[d.name] || null,
        status
      };
    });

    const validDrivers = parsedDrivers.filter((d: any) => d.status === 'Valid').length;
    const complianceRate = parsedDrivers.length > 0 ? Math.round((validDrivers / parsedDrivers.length) * 100) : 0;

    // 3. Fetch Fines/Challans from Services
    const services = await execute_kw('fleet.vehicle.log.services', 'search_read', [[]], {
      fields: ['id', 'description', 'amount', 'vehicle_id', 'date']
    }).catch(() => []); // Odoo 15+ sometimes crashes on date field. If so, we'll try without date.
    
    let challans = [];
    if (services.length > 0) {
      challans = services.filter((s: any) => 
        s.description && (s.description.toLowerCase().includes('challan') || s.description.toLowerCase().includes('fine'))
      );
    } else {
      // Fallback without date field
      const fallbackServices = await execute_kw('fleet.vehicle.log.services', 'search_read', [[]], {
        fields: ['id', 'description', 'amount', 'vehicle_id']
      }).catch(() => []);
      
      challans = fallbackServices.filter((s: any) => 
        s.description && (s.description.toLowerCase().includes('challan') || s.description.toLowerCase().includes('fine'))
      );
    }

    const challanCount = challans.length;
    
    // Safety Score: start at 100, -10 per challan, -5 for expired license
    let safetyScore = 100 - (challanCount * 10);
    const expiredCount = parsedDrivers.filter((d: any) => d.status === 'Expired').length;
    safetyScore -= (expiredCount * 5);
    
    if (safetyScore < 0) safetyScore = 0;

    return NextResponse.json({
      success: true,
      data: {
        vehiclesInMaint,
        challanCount,
        complianceRate,
        safetyScore,
        drivers: parsedDrivers,
        recentChallans: challans.slice(0, 5).map((c: any) => ({
          id: c.id,
          description: c.description,
          amount: c.amount,
          vehicle: c.vehicle_id ? c.vehicle_id[1] : 'Unknown',
          date: c.date || 'Unknown'
        }))
      }
    });
  } catch (error: any) {
    console.error("Safety API Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
