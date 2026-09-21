import { inspectionService } from '../services/inspectionService';
import { buildingService } from '../services/buildingService';
import { noticeService } from '../services/noticeService';
import { activityService } from '../services/activityService';
import type { InspectionRecord } from '../types/building';
import type { IInspectionRepository } from './types';

export const inspectionRepository: IInspectionRepository = {
  getAll(): InspectionRecord[] {
    return inspectionService.getAll();
  },

  getById(id: string): InspectionRecord | undefined {
    return inspectionService.getById(id);
  },

  getByBuildingId(buildingId: string): InspectionRecord[] {
    const building = buildingService.getById(buildingId);
    return building ? building.inspections : [];
  },

  create(buildingId: string, data: Omit<InspectionRecord, 'id'>): InspectionRecord {
    const created = inspectionService.add(buildingId, data);
    const building = buildingService.getById(buildingId);
    
    const record: InspectionRecord = created || {
      ...data,
      id: `INSP-${Date.now().toString().slice(-4)}`,
      buildingId,
      buildingName: building ? building.name : buildingId
    };

    // Automatically evaluate if notice should be generated for findings
    if (building) {
      noticeService.checkInspection(record, building.name);
    }

    // Audit log
    activityService.log({
      type: 'inspection_completed',
      buildingId,
      buildingName: building ? building.name : buildingId,
      description: `Inspection logged (${record.type}) with result: ${record.result}`,
      actor: record.inspector
    });

    return record;
  },

  update(id: string, updates: Partial<InspectionRecord>): InspectionRecord | null {
    const all = inspectionService.getAll();
    const target = all.find(i => i.id.toUpperCase() === id.toUpperCase());
    if (!target) return null;

    const building = buildingService.getById(target.buildingId);
    if (!building) return null;

    const updatedInspections = building.inspections.map(i => 
      i.id.toUpperCase() === id.toUpperCase() ? { ...i, ...updates } : i
    );
    buildingService.update(building.id, { inspections: updatedInspections });

    return { ...target, ...updates };
  },

  delete(id: string): boolean {
    const all = inspectionService.getAll();
    const target = all.find(i => i.id.toUpperCase() === id.toUpperCase());
    if (!target) return null as any;

    const building = buildingService.getById(target.buildingId);
    if (!building) return false;

    const remaining = building.inspections.filter(i => i.id.toUpperCase() !== id.toUpperCase());
    buildingService.update(building.id, { inspections: remaining });
    return true;
  }
};
