import type { InspectionRecord, BuildingRecord, LifecycleEvent } from '../types/building';
import { storageService } from './storage';

export const inspectionService = {
  getAll(): InspectionRecord[] {
    const buildings = storageService.getBuildings();
    const list: InspectionRecord[] = [];
    buildings.forEach(b => {
      if (b.inspections) {
        b.inspections.forEach(insp => {
          list.push({
            ...insp,
            buildingId: b.id,
            buildingName: b.name
          });
        });
      }
    });
    return list.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  },

  getById(id: string): (InspectionRecord & { building?: BuildingRecord }) | undefined {
    const buildings = storageService.getBuildings();
    const norm = id.trim().toUpperCase();
    for (const b of buildings) {
      const found = b.inspections.find(i => i.id.toUpperCase() === norm);
      if (found) {
        return {
          ...found,
          buildingId: b.id,
          buildingName: b.name,
          building: b
        };
      }
    }
    return undefined;
  },

  add(buildingId: string, data: Omit<InspectionRecord, 'id' | 'buildingId' | 'buildingName'>): InspectionRecord | null {
    const buildings = storageService.getBuildings();
    const index = buildings.findIndex(b => b.id.toUpperCase() === buildingId.toUpperCase());
    if (index === -1) return null;

    const building = buildings[index];
    const newId = `INSP-${Date.now().toString().slice(-4)}`;

    const newInsp: InspectionRecord = {
      ...data,
      id: newId,
      buildingId: building.id,
      buildingName: building.name
    };

    let status = building.status;
    let healthScore = building.structuralHealthScore;
    let inspStatus = building.inspectionStatus;
    let riskRating = building.riskRating;

    if (data.result === 'Critical') {
      status = 'Critical';
      riskRating = 'Elevated';
      healthScore = Math.max(50, healthScore - 15);
      inspStatus = 'Overdue';
    } else if (data.result === 'Attention Required') {
      if (status !== 'Critical') {
        status = 'Attention Required';
        riskRating = 'Moderate';
      }
      healthScore = Math.max(65, Math.min(82, healthScore - 8));
      inspStatus = 'Due Soon';
    } else {
      inspStatus = 'Up to Date';
      if (status === 'Attention Required') {
        status = 'Good';
        riskRating = 'Low';
      }
      healthScore = Math.min(98, healthScore + 4);
    }

    const newLifecycle: LifecycleEvent = {
      id: `LC-INSP-${Date.now()}`,
      year: data.date.split('-')[0] || new Date().getFullYear(),
      phase: 'Inspected',
      event: `${data.type} Inspection (${data.result})`,
      description: data.observations,
      referenceDoc: newId,
      inspectorOrAuthority: data.inspector
    };

    building.lastInspection = data.date;
    building.status = status;
    building.structuralHealthScore = healthScore;
    building.inspectionStatus = inspStatus;
    building.riskRating = riskRating;
    building.inspections = [newInsp, ...building.inspections];
    building.lifecycle = [...building.lifecycle, newLifecycle];
    building.updatedAt = new Date().toISOString();

    buildings[index] = building;
    storageService.saveBuildings(buildings);

    // Log activity
    storageService.addActivity({
      type: 'inspection_completed',
      buildingId: building.id,
      buildingName: building.name,
      description: `${data.type} inspection completed by ${data.inspector}. Finding: ${data.result}.`,
      actor: data.inspector
    });

    return newInsp;
  }
};
