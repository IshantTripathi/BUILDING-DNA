import { documentService } from '../services/documentService';
import { buildingService } from '../services/buildingService';
import { activityService } from '../services/activityService';
import type { DigitalDocument } from '../types/building';
import type { IDocumentRepository } from './types';

export const documentRepository: IDocumentRepository = {
  getAll(): DigitalDocument[] {
    return documentService.getAll();
  },

  getById(id: string): DigitalDocument | undefined {
    const norm = id.trim().toUpperCase();
    return this.getAll().find(d => d.id.toUpperCase() === norm);
  },

  getByBuildingId(buildingId: string): DigitalDocument[] {
    const norm = buildingId.trim().toUpperCase();
    return this.getAll().filter(d => d.buildingId.toUpperCase() === norm);
  },

  getPublicByBuildingId(buildingId: string): DigitalDocument[] {
    return this.getByBuildingId(buildingId).filter(d => d.visibility === 'Public');
  },

  create(buildingId: string, doc: Omit<DigitalDocument, 'id' | 'buildingId' | 'buildingName'>): DigitalDocument {
    const created = documentService.add(buildingId, doc);
    const building = buildingService.getById(buildingId);

    if (created) {
      activityService.log({
        type: 'document_uploaded',
        buildingId,
        buildingName: building ? building.name : buildingId,
        description: `Document added: ${created.name} (${created.type})`,
        actor: created.issuingAuthority || 'Records Bureau'
      });
      return created;
    }

    // Fallback if add returned null
    const fallback: DigitalDocument = {
      ...doc,
      id: `DOC-${Date.now().toString().slice(-4)}`,
      buildingId,
      buildingName: building ? building.name : buildingId
    };
    return fallback;
  },

  delete(id: string): boolean {
    const all = documentService.getAll();
    const doc = all.find(d => d.id.toUpperCase() === id.toUpperCase());
    if (!doc) return false;

    const building = buildingService.getById(doc.buildingId);
    if (!building) return false;

    const remaining = building.documents.filter(d => d.id.toUpperCase() !== id.toUpperCase());
    buildingService.update(building.id, { documents: remaining });
    return true;
  }
};
