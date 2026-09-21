import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { buildingService } from '../services/buildingService';
import type { BuildingRecord } from '../types/building';

export const buildingRepository = {
  isCloudConnected(): boolean {
    return isSupabaseConfigured();
  },

  getAll(): BuildingRecord[] {
    // In demo mode or local fallback
    return buildingService.getAll();
  },

  async getAllAsync(): Promise<BuildingRecord[]> {
    if (this.isCloudConnected() && supabase) {
      try {
        const { data, error } = await supabase
          .from('buildings')
          .select('*')
          .order('building_code', { ascending: true });

        if (!error && data && data.length > 0) {
          // Map DB columns to BuildingRecord
          return data.map((b: any): BuildingRecord => ({
            id: b.building_code,
            name: b.name,
            location: b.location,
            address: b.address,
            type: b.type,
            constructionYear: b.construction_year,
            approvalYear: b.approval_year,
            completionYear: b.completion_year,
            floors: b.floors,
            owner: b.owner,
            lastRenovation: b.last_renovation,
            lastInspection: b.last_inspection,
            condition: b.condition,
            status: b.status,
            description: b.description || '',
            structuralHealthScore: b.structural_health_score || 88,
            maintenanceStatus: b.maintenance_status || 'Good',
            inspectionStatus: b.inspection_status || 'Up to Date',
            riskRating: b.risk_rating || 'Low',
            totalAreaSqFt: b.total_area_sq_ft,
            occupancyPermitNumber: b.occupancy_permit_number,
            lifecycle: [],
            inspections: [],
            maintenance: [],
            documents: []
          }));
        }
      } catch (err) {
        console.warn('Supabase fetch failed, falling back to local store:', err);
      }
    }
    return buildingService.getAll();
  },

  getById(id: string): BuildingRecord | undefined {
    return buildingService.getById(id);
  },

  create(data: any): BuildingRecord {
    return buildingService.create(data);
  },

  update(id: string, updates: Partial<BuildingRecord>): BuildingRecord | null {
    return buildingService.update(id, updates);
  },

  delete(id: string): boolean {
    return buildingService.delete(id);
  }
};
