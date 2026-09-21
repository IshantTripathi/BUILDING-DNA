import type { BuildingRecord, BuildingType, BuildingStatus, BuildingCondition } from '../types/building';
import { storageService } from './storage';

export const buildingService = {
  getAll(): BuildingRecord[] {
    return storageService.getBuildings();
  },

  getById(id: string): BuildingRecord | undefined {
    const list = storageService.getBuildings();
    const normalized = id.trim().toUpperCase();
    return list.find(b => b.id.toUpperCase() === normalized);
  },

  getNextId(): string {
    const buildings = storageService.getBuildings();
    const numbers = buildings
      .map(b => {
        const match = b.id.match(/BLD-(\d+)/i);
        return match ? parseInt(match[1], 10) : 0;
      })
      .filter(n => !isNaN(n));
    
    const maxNum = numbers.length > 0 ? Math.max(...numbers, 0) : 0;
    return `BLD-${String(maxNum + 1).padStart(4, '0')}`;
  },

  create(data: {
    name: string;
    type: BuildingType;
    location: string;
    address: string;
    constructionYear: number;
    approvalYear: number;
    completionYear: number;
    floors: number;
    owner: string;
    lastRenovation?: number | null;
    lastInspection?: string;
    condition: BuildingCondition;
    description: string;
    totalAreaSqFt?: number;
    occupancyPermitNumber?: string;
  }): BuildingRecord {
    const buildings = storageService.getBuildings();
    const id = this.getNextId();
    const nowYear = new Date().getFullYear();

    let status: BuildingStatus = 'Good';
    let healthScore = 90;
    let riskRating: BuildingRecord['riskRating'] = 'Low';
    let maintStatus: BuildingRecord['maintenanceStatus'] = 'Good';
    let inspStatus: BuildingRecord['inspectionStatus'] = 'Up to Date';

    if (data.condition === 'Fair') {
      status = 'Attention Required';
      healthScore = 75;
      riskRating = 'Moderate';
      maintStatus = 'Fair';
    } else if (data.condition === 'Poor' || data.condition === 'Critical') {
      status = 'Critical';
      healthScore = 60;
      riskRating = 'Elevated';
      maintStatus = 'Needs Attention';
      inspStatus = 'Due Soon';
    }

    const newRecord: BuildingRecord = {
      id,
      name: data.name.trim(),
      location: data.location.trim(),
      address: data.address.trim(),
      type: data.type,
      constructionYear: Number(data.constructionYear),
      approvalYear: Number(data.approvalYear),
      completionYear: Number(data.completionYear),
      floors: Number(data.floors),
      owner: data.owner.trim(),
      lastRenovation: data.lastRenovation ? Number(data.lastRenovation) : null,
      lastInspection: data.lastInspection || new Date().toISOString().split('T')[0],
      condition: data.condition,
      status,
      structuralHealthScore: healthScore,
      maintenanceStatus: maintStatus,
      inspectionStatus: inspStatus,
      riskRating,
      description: data.description.trim(),
      totalAreaSqFt: data.totalAreaSqFt ? Number(data.totalAreaSqFt) : undefined,
      occupancyPermitNumber: data.occupancyPermitNumber || `PERMIT-${id}`,
      lifecycle: [
        {
          id: `LC-${Date.now()}-1`,
          year: data.approvalYear,
          phase: 'Approved',
          event: 'Statutory Municipal Sanction',
          description: `Clearance granted to ${data.owner} for ${data.floors}-floor ${data.type} structure.`,
          referenceDoc: `SANCTION-${data.approvalYear}`,
          inspectorOrAuthority: data.owner
        },
        {
          id: `LC-${Date.now()}-2`,
          year: data.completionYear,
          phase: 'Constructed',
          event: 'Core Structural Completion',
          description: `RCC structural framework completed in ${data.location}.`,
          referenceDoc: `COMPL-${data.completionYear}`,
          inspectorOrAuthority: 'Civil Engineering Cell'
        },
        {
          id: `LC-${Date.now()}-3`,
          year: data.completionYear,
          phase: 'Occupied',
          event: 'Occupancy Certificate Issued',
          description: 'Official occupancy sanction cleared for active service.',
          referenceDoc: data.occupancyPermitNumber || `OCC-${data.completionYear}`,
          inspectorOrAuthority: 'Municipal Authority'
        },
        {
          id: `LC-${Date.now()}-4`,
          year: nowYear,
          phase: 'Current Status',
          event: `Digital Identity Registered — ${status}`,
          description: `Building registered under Building DNA identifier ${id}.`,
          referenceDoc: `REG-${id}`,
          inspectorOrAuthority: 'Building DNA Platform'
        }
      ],
      inspections: [],
      maintenance: [],
      documents: [
        {
          id: `DOC-${Date.now()}-1`,
          buildingId: id,
          buildingName: data.name.trim(),
          name: 'Digital Identification & Sanction Document',
          type: 'Approval',
          issueDate: new Date().toISOString().split('T')[0],
          issuingAuthority: 'Civic Infrastructure Authority',
          referenceNumber: `CERT-${id}`,
          fileSize: '1.2 MB',
          visibility: 'Public',
          verified: true
        }
      ],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    buildings.unshift(newRecord);
    storageService.saveBuildings(buildings);

    // Log activity
    storageService.addActivity({
      type: 'building_registered',
      buildingId: id,
      buildingName: data.name.trim(),
      description: `New building registered with ID ${id} (${data.type}, ${data.floors} floors).`,
      actor: 'Municipal Administrator'
    });

    return newRecord;
  },

  update(id: string, updates: Partial<BuildingRecord>): BuildingRecord | null {
    const buildings = storageService.getBuildings();
    const index = buildings.findIndex(b => b.id.toUpperCase() === id.toUpperCase());
    if (index === -1) return null;

    const updated = {
      ...buildings[index],
      ...updates,
      updatedAt: new Date().toISOString()
    };
    buildings[index] = updated;
    storageService.saveBuildings(buildings);
    return updated;
  },

  delete(id: string): boolean {
    const buildings = storageService.getBuildings();
    const filtered = buildings.filter(b => b.id.toUpperCase() !== id.toUpperCase());
    if (filtered.length === buildings.length) return false;
    storageService.saveBuildings(filtered);
    return true;
  }
};
