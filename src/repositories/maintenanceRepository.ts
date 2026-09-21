import { maintenanceService } from '../services/maintenanceService';
import { buildingService } from '../services/buildingService';
import { activityService } from '../services/activityService';
import type { MaintenanceRecord } from '../types/building';
import type { IMaintenanceRepository } from './types';

export const maintenanceRepository: IMaintenanceRepository = {
  getAll(): MaintenanceRecord[] {
    return maintenanceService.getAll();
  },

  getById(id: string): MaintenanceRecord | undefined {
    const norm = id.trim().toUpperCase();
    return this.getAll().find(m => m.id.toUpperCase() === norm);
  },

  getByBuildingId(buildingId: string): MaintenanceRecord[] {
    const building = buildingService.getById(buildingId);
    return building ? building.maintenance : [];
  },

  create(buildingId: string, data: Omit<MaintenanceRecord, 'id'>): MaintenanceRecord {
    const created = maintenanceService.add(buildingId, data);
    const building = buildingService.getById(buildingId);

    const record: MaintenanceRecord = created || {
      ...data,
      id: `MNT-${Date.now().toString().slice(-4)}`,
      buildingId,
      buildingName: building ? building.name : buildingId
    };

    // Audit log
    activityService.log({
      type: 'maintenance_added',
      buildingId,
      buildingName: building ? building.name : buildingId,
      description: `Maintenance order created: ${record.description} (₹${record.cost.toLocaleString('en-IN')})`,
      actor: record.contractor || 'Facility Management'
    });

    return record;
  },

  update(id: string, updates: Partial<MaintenanceRecord>): MaintenanceRecord | null {
    const all = maintenanceService.getAll();
    const target = all.find(m => m.id.toUpperCase() === id.toUpperCase());
    if (!target) return null;

    const building = buildingService.getById(target.buildingId);
    if (!building) return null;

    const updatedMaintenance = building.maintenance.map(m => 
      m.id.toUpperCase() === id.toUpperCase() ? { ...m, ...updates } : m
    );
    buildingService.update(building.id, { maintenance: updatedMaintenance });

    return { ...target, ...updates };
  },

  delete(id: string): boolean {
    const all = maintenanceService.getAll();
    const target = all.find(m => m.id.toUpperCase() === id.toUpperCase());
    if (!target) return false;

    const building = buildingService.getById(target.buildingId);
    if (!building) return false;

    const remaining = building.maintenance.filter(m => m.id.toUpperCase() !== id.toUpperCase());
    buildingService.update(building.id, { maintenance: remaining });
    return true;
  }
};
