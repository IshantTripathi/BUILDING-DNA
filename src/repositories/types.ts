import type { BuildingRecord, InspectionRecord, MaintenanceRecord, SensorSession, DigitalDocument } from '../types/building';
import type { NoticeRecord } from '../types/notice';

export interface IBuildingRepository {
  getAll(): Promise<BuildingRecord[]> | BuildingRecord[];
  getById(id: string): Promise<BuildingRecord | undefined> | (BuildingRecord | undefined);
  create(data: any): Promise<BuildingRecord> | BuildingRecord;
  update(id: string, updates: Partial<BuildingRecord>): Promise<BuildingRecord | null> | (BuildingRecord | null);
  delete(id: string): Promise<boolean> | boolean;
}

export interface INoticeRepository {
  getAll(): NoticeRecord[];
  getOpen(): NoticeRecord[];
  getByBuildingId(buildingId: string): NoticeRecord[];
  getById(id: string): NoticeRecord | undefined;
  create(notice: Omit<NoticeRecord, 'id' | 'createdAt'>): NoticeRecord;
  update(id: string, updates: Partial<NoticeRecord>): NoticeRecord | null;
  findUnresolved(buildingId: string, triggerSource: string, triggerRefId?: string): NoticeRecord | undefined;
}
