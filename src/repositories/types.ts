import type { 
  BuildingRecord, 
  InspectionRecord, 
  MaintenanceRecord, 
  SensorSession, 
  DigitalDocument, 
  LifecycleEvent, 
  ActivityItem 
} from '../types/building';
import type { NoticeRecord } from '../types/notice';

export interface AssignmentRecord {
  id: string;
  noticeId: string;
  buildingId: string;
  buildingName?: string;
  assignedTo: string; // User ID or Inspector Name
  assignedBy: string;
  dueDate: string;
  status: 'Pending' | 'In Progress' | 'Completed';
  notes?: string;
  createdAt: string;
  completedAt?: string;
}

export interface UserProfileRecord {
  id: string;
  fullName: string;
  email: string;
  organization: string;
  role: 'Administrator' | 'Inspector' | 'Manager';
  createdAt?: string;
  updatedAt?: string;
}

export interface IBuildingRepository {
  getAll(): BuildingRecord[];
  getAllAsync?(): Promise<BuildingRecord[]>;
  getById(id: string): BuildingRecord | undefined;
  create(data: any): BuildingRecord;
  update(id: string, updates: Partial<BuildingRecord>): BuildingRecord | null;
  delete(id: string): boolean;
  getNextId(): string;
}

export interface IInspectionRepository {
  getAll(): InspectionRecord[];
  getById(id: string): InspectionRecord | undefined;
  getByBuildingId(buildingId: string): InspectionRecord[];
  create(buildingId: string, data: Omit<InspectionRecord, 'id'>): InspectionRecord;
  update(id: string, updates: Partial<InspectionRecord>): InspectionRecord | null;
  delete(id: string): boolean;
}

export interface IMaintenanceRepository {
  getAll(): MaintenanceRecord[];
  getById(id: string): MaintenanceRecord | undefined;
  getByBuildingId(buildingId: string): MaintenanceRecord[];
  create(buildingId: string, data: Omit<MaintenanceRecord, 'id'>): MaintenanceRecord;
  update(id: string, updates: Partial<MaintenanceRecord>): MaintenanceRecord | null;
  delete(id: string): boolean;
}

export interface ISensorRepository {
  getAllSessions(): SensorSession[];
  getSessionById(sessionId: string): SensorSession | undefined;
  getSessionsForBuilding(buildingId: string): SensorSession[];
  createSession(params: {
    buildingId: string;
    buildingName: string;
    deviceId: string;
    durationMinutes: number;
    operatorName: string;
    notes?: string;
  }): SensorSession;
  deleteSession(sessionId: string): boolean;
}

export interface INoticeRepository {
  getAll(): NoticeRecord[];
  getOpen(): NoticeRecord[];
  getByBuildingId(buildingId: string): NoticeRecord[];
  getById(id: string): NoticeRecord | undefined;
  create(notice: Omit<NoticeRecord, 'id' | 'createdAt'>): NoticeRecord;
  update(id: string, updates: Partial<NoticeRecord>): NoticeRecord | null;
  delete(id: string): boolean;
  findUnresolved(buildingId: string, triggerSource: string, triggerRefId?: string): NoticeRecord | undefined;
  evaluatePortfolio(buildings: any[]): void;
  resolve(id: string, resolutionNotes: string): NoticeRecord | null;
  acknowledge?(id: string): NoticeRecord | null;
  assign?(id: string, inspectorName: string): NoticeRecord | null;
}

export interface IDocumentRepository {
  getAll(): DigitalDocument[];
  getById(id: string): DigitalDocument | undefined;
  getByBuildingId(buildingId: string): DigitalDocument[];
  getPublicByBuildingId(buildingId: string): DigitalDocument[];
  create(buildingId: string, doc: Omit<DigitalDocument, 'id' | 'buildingId' | 'buildingName'>): DigitalDocument;
  delete(id: string): boolean;
}

export interface ILifecycleRepository {
  getByBuildingId(buildingId: string): LifecycleEvent[];
  addEvent(buildingId: string, event: Omit<LifecycleEvent, 'id'>): LifecycleEvent;
  deleteEvent(buildingId: string, eventId: string): boolean;
}

export interface IActivityRepository {
  getAll(): ActivityItem[];
  getRecent(limit?: number): ActivityItem[];
  getByBuildingId(buildingId: string): ActivityItem[];
  log(item: Omit<ActivityItem, 'id' | 'timestamp'>): ActivityItem;
}

export interface IProfileRepository {
  getAll(): UserProfileRecord[];
  getById(id: string): UserProfileRecord | undefined;
  getInspectors(): UserProfileRecord[];
  create(profile: UserProfileRecord): UserProfileRecord;
  update(id: string, updates: Partial<UserProfileRecord>): UserProfileRecord | null;
}

export interface IAssignmentRepository {
  getAll(): AssignmentRecord[];
  getByNoticeId(noticeId: string): AssignmentRecord[];
  getByInspector(inspectorNameOrId: string): AssignmentRecord[];
  create(assignment: Omit<AssignmentRecord, 'id' | 'createdAt'>): AssignmentRecord;
  updateStatus(id: string, status: AssignmentRecord['status'], completedAt?: string): AssignmentRecord | null;
}
