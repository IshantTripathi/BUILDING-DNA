import type { DigitalDocument, DocumentType } from '../types/building';
import { storageService } from './storage';

export const documentService = {
  getAll(): DigitalDocument[] {
    const buildings = storageService.getBuildings();
    const list: DigitalDocument[] = [];
    buildings.forEach(b => {
      if (b.documents) {
        b.documents.forEach(d => {
          list.push({
            ...d,
            buildingId: b.id,
            buildingName: b.name
          });
        });
      }
    });
    return list.sort((a, b) => new Date(b.issueDate).getTime() - new Date(a.issueDate).getTime());
  },

  add(buildingId: string, docData: Omit<DigitalDocument, 'id' | 'buildingId' | 'buildingName'>): DigitalDocument | null {
    const buildings = storageService.getBuildings();
    const index = buildings.findIndex(b => b.id.toUpperCase() === buildingId.toUpperCase());
    if (index === -1) return null;

    const building = buildings[index];
    const newId = `DOC-${Date.now().toString().slice(-4)}`;

    const newDoc: DigitalDocument = {
      ...docData,
      id: newId,
      buildingId: building.id,
      buildingName: building.name
    };

    building.documents = [newDoc, ...building.documents];
    storageService.saveBuildings(buildings);

    storageService.addActivity({
      type: 'document_uploaded',
      buildingId: building.id,
      buildingName: building.name,
      description: `Document "${docData.name}" (${docData.type}) registered by ${docData.issuingAuthority}.`,
      actor: 'Municipal Archive Officer'
    });

    return newDoc;
  }
};
