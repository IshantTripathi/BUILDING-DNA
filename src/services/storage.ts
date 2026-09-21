import type { BuildingRecord, ActivityItem, SensorSession } from '../types/building';
import { INITIAL_BUILDINGS, INITIAL_ACTIVITIES, INITIAL_SENSOR_SESSIONS } from '../data/seedData';

const BUILDINGS_KEY = 'building_dna_buildings_v2';
const ACTIVITIES_KEY = 'building_dna_activities_v2';
const SESSIONS_KEY = 'building_dna_sessions_v2';

export const storageService = {
  // Raw Buildings
  getBuildings(): BuildingRecord[] {
    try {
      const data = localStorage.getItem(BUILDINGS_KEY);
      if (!data) {
        this.saveBuildings(INITIAL_BUILDINGS);
        return INITIAL_BUILDINGS;
      }
      const parsed = JSON.parse(data);
      if (!Array.isArray(parsed) || parsed.length === 0) {
        this.saveBuildings(INITIAL_BUILDINGS);
        return INITIAL_BUILDINGS;
      }
      return parsed;
    } catch (e) {
      console.error('Error loading buildings from localStorage:', e);
      this.saveBuildings(INITIAL_BUILDINGS);
      return INITIAL_BUILDINGS;
    }
  },

  saveBuildings(buildings: BuildingRecord[]): void {
    localStorage.setItem(BUILDINGS_KEY, JSON.stringify(buildings));
  },

  // Raw Activities
  getActivities(): ActivityItem[] {
    try {
      const data = localStorage.getItem(ACTIVITIES_KEY);
      if (!data) {
        this.saveActivities(INITIAL_ACTIVITIES);
        return INITIAL_ACTIVITIES;
      }
      return JSON.parse(data);
    } catch {
      this.saveActivities(INITIAL_ACTIVITIES);
      return INITIAL_ACTIVITIES;
    }
  },

  saveActivities(activities: ActivityItem[]): void {
    localStorage.setItem(ACTIVITIES_KEY, JSON.stringify(activities));
  },

  addActivity(item: Omit<ActivityItem, 'id' | 'timestamp'>): void {
    const list = this.getActivities();
    const newAct: ActivityItem = {
      ...item,
      id: `ACT-${Date.now()}`,
      timestamp: new Date().toISOString()
    };
    list.unshift(newAct);
    this.saveActivities(list.slice(0, 50)); // keep last 50
  },

  // Raw Sensor Sessions
  getSensorSessions(): SensorSession[] {
    try {
      const data = localStorage.getItem(SESSIONS_KEY);
      if (!data) {
        this.saveSensorSessions(INITIAL_SENSOR_SESSIONS);
        return INITIAL_SENSOR_SESSIONS;
      }
      return JSON.parse(data);
    } catch {
      this.saveSensorSessions(INITIAL_SENSOR_SESSIONS);
      return INITIAL_SENSOR_SESSIONS;
    }
  },

  saveSensorSessions(sessions: SensorSession[]): void {
    localStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions));
  },

  // Global operations
  resetToDemoData(): void {
    localStorage.setItem(BUILDINGS_KEY, JSON.stringify(INITIAL_BUILDINGS));
    localStorage.setItem(ACTIVITIES_KEY, JSON.stringify(INITIAL_ACTIVITIES));
    localStorage.setItem(SESSIONS_KEY, JSON.stringify(INITIAL_SENSOR_SESSIONS));
  },

  exportAllData(): string {
    const payload = {
      version: '2.0',
      exportedAt: new Date().toISOString(),
      buildings: this.getBuildings(),
      activities: this.getActivities(),
      sensorSessions: this.getSensorSessions()
    };
    return JSON.stringify(payload, null, 2);
  },

  importData(jsonStr: string): boolean {
    try {
      const parsed = JSON.parse(jsonStr);
      if (Array.isArray(parsed.buildings)) {
        this.saveBuildings(parsed.buildings);
      }
      if (Array.isArray(parsed.activities)) {
        this.saveActivities(parsed.activities);
      }
      if (Array.isArray(parsed.sensorSessions)) {
        this.saveSensorSessions(parsed.sensorSessions);
      }
      return true;
    } catch (e) {
      console.error('Import failed:', e);
      return false;
    }
  },

  // Backwards compatibility helpers for existing components
  getBuildingById(id: string): BuildingRecord | undefined {
    const list = this.getBuildings();
    const norm = id.trim().toUpperCase();
    return list.find(b => b.id.toUpperCase() === norm);
  },

  updateBuilding(id: string, updates: Partial<BuildingRecord>): BuildingRecord | null {
    const list = this.getBuildings();
    const norm = id.trim().toUpperCase();
    const idx = list.findIndex(b => b.id.toUpperCase() === norm);
    if (idx === -1) return null;
    list[idx] = { ...list[idx], ...updates, updatedAt: new Date().toISOString() };
    this.saveBuildings(list);
    return list[idx];
  },

  deleteBuilding(id: string): boolean {
    const list = this.getBuildings();
    const norm = id.trim().toUpperCase();
    const filtered = list.filter(b => b.id.toUpperCase() !== norm);
    if (filtered.length === list.length) return false;
    this.saveBuildings(filtered);
    return true;
  },

  addInspection(buildingId: string, data: any): any {
    const list = this.getBuildings();
    const norm = buildingId.trim().toUpperCase();
    const idx = list.findIndex(b => b.id.toUpperCase() === norm);
    if (idx === -1) return null;
    const bld = list[idx];
    const newId = `INSP-${Date.now().toString().slice(-4)}`;
    const newInsp = { ...data, id: newId, buildingId: bld.id, buildingName: bld.name };
    bld.inspections = [newInsp, ...(bld.inspections || [])];
    bld.lastInspection = data.date || new Date().toISOString().split('T')[0];
    list[idx] = bld;
    this.saveBuildings(list);
    this.addActivity({
      type: 'inspection_completed',
      buildingId: bld.id,
      buildingName: bld.name,
      description: `${data.type || 'Audit'} inspection recorded (${data.result || 'Satisfactory'}). Inspector: ${data.inspector}.`,
      actor: data.inspector
    });
    return newInsp;
  },

  addMaintenance(buildingId: string, data: any): any {
    const list = this.getBuildings();
    const norm = buildingId.trim().toUpperCase();
    const idx = list.findIndex(b => b.id.toUpperCase() === norm);
    if (idx === -1) return null;
    const bld = list[idx];
    const newId = `MNT-${Date.now().toString().slice(-4)}`;
    const newMnt = { ...data, id: newId, buildingId: bld.id, buildingName: bld.name };
    bld.maintenance = [newMnt, ...(bld.maintenance || [])];
    bld.lastMaintenance = data.date || new Date().toISOString().split('T')[0];
    list[idx] = bld;
    this.saveBuildings(list);
    this.addActivity({
      type: 'maintenance_added',
      buildingId: bld.id,
      buildingName: bld.name,
      description: `${data.category || 'Maintenance'} log: ${data.description}. Cost: ₹${(data.cost || 0).toLocaleString('en-IN')}.`,
      actor: data.contractor || 'Operations'
    });
    return newMnt;
  },

  exportRegistryJson(): string {
    return this.exportAllData();
  },

  getNextBuildingId(): string {
    const list = this.getBuildings();
    const nums = list.map(b => {
      const match = b.id.match(/BLD-(\d+)/i);
      return match ? parseInt(match[1], 10) : 0;
    }).filter(n => !isNaN(n));
    const max = nums.length > 0 ? Math.max(...nums, 0) : 0;
    return `BLD-${String(max + 1).padStart(4, '0')}`;
  },

  createBuilding(data: any): BuildingRecord {
    const id = this.getNextBuildingId();
    const newB: BuildingRecord = {
      id,
      name: data.name,
      type: data.type,
      location: data.location,
      address: data.address,
      constructionYear: data.constructionYear,
      approvalYear: data.approvalYear,
      completionYear: data.completionYear,
      floors: data.floors,
      owner: data.owner,
      lastRenovation: data.lastRenovation || null,
      lastInspection: data.lastInspection || new Date().toISOString().split('T')[0],
      status: 'Good',
      condition: data.condition,
      structuralHealthScore: 88,
      riskRating: 'Low',
      maintenanceStatus: 'Good',
      inspectionStatus: 'Up to Date',
      description: data.description,
      totalAreaSqFt: data.totalAreaSqFt || 30000,
      occupancyPermitNumber: data.occupancyPermitNumber || `GDA/OCC/${data.completionYear}/${Math.floor(Math.random()*900+100)}`,
      lifecycle: [
        {
          id: `EVT-01`,
          year: data.approvalYear,
          phase: 'Approved',
          event: 'Municipal Sanction Granted',
          description: 'Development sanction approved by local planning authority.',
          inspectorOrAuthority: 'Planning Authority'
        },
        {
          id: `EVT-02`,
          year: data.completionYear,
          phase: 'Constructed',
          event: 'Construction Completed & Occupancy Issued',
          description: 'Full occupancy permit granted following engineering sign-off.',
          inspectorOrAuthority: 'Municipal Engineering Board'
        }
      ],
      inspections: [],
      maintenance: [],
      documents: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    const list = this.getBuildings();
    list.unshift(newB);
    this.saveBuildings(list);
    this.addActivity({
      type: 'building_registered',
      buildingId: newB.id,
      buildingName: newB.name,
      description: `New building identity registered with assigned ID ${newB.id}`,
      actor: 'Municipal Registrar'
    });
    return newB;
  }
};
