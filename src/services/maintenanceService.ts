import type { MaintenanceRecord, BuildingRecord } from '../types/building';
import { storageService } from './storage';

export const maintenanceService = {
  getAll(): MaintenanceRecord[] {
    const buildings = storageService.getBuildings();
    const list: MaintenanceRecord[] = [];
    buildings.forEach(b => {
      if (b.maintenance) {
        b.maintenance.forEach(m => {
          list.push({
            ...m,
            buildingId: b.id,
            buildingName: b.name
          });
        });
      }
    });
    return list.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  },

  add(buildingId: string, data: Omit<MaintenanceRecord, 'id' | 'buildingId' | 'buildingName'>): MaintenanceRecord | null {
    const buildings = storageService.getBuildings();
    const index = buildings.findIndex(b => b.id.toUpperCase() === buildingId.toUpperCase());
    if (index === -1) return null;

    const building = buildings[index];
    const newId = `MNT-${Date.now().toString().slice(-4)}`;

    const newMnt: MaintenanceRecord = {
      ...data,
      id: newId,
      buildingId: building.id,
      buildingName: building.name
    };

    let healthScore = building.structuralHealthScore;
    if (data.status === 'Completed' && data.category === 'Structural') {
      healthScore = Math.min(96, healthScore + 4);
    }

    building.lastMaintenance = data.date;
    building.structuralHealthScore = healthScore;
    building.maintenanceStatus = data.status === 'In Progress' ? 'Needs Attention' : 'Good';
    building.maintenance = [newMnt, ...building.maintenance];
    building.updatedAt = new Date().toISOString();

    buildings[index] = building;
    storageService.saveBuildings(buildings);

    // Log activity
    storageService.addActivity({
      type: 'maintenance_added',
      buildingId: building.id,
      buildingName: building.name,
      description: `${data.category} maintenance (${data.status}): ${data.description}. Cost: ₹${data.cost.toLocaleString('en-IN')}.`,
      actor: data.contractor || 'Facilities Management'
    });

    return newMnt;
  }
};
