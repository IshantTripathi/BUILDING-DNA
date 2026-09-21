export type BuildingType = 
  | 'Residential' 
  | 'Commercial' 
  | 'Educational' 
  | 'Healthcare' 
  | 'Industrial' 
  | 'Government';

export type BuildingStatus = 'Good' | 'Attention Required' | 'Critical';
export type BuildingCondition = 'Good' | 'Fair' | 'Poor' | 'Critical';

export type LifecyclePhase = 
  | 'Planning' 
  | 'Approved' 
  | 'Constructed' 
  | 'Occupied' 
  | 'Renovated' 
  | 'Inspected' 
  | 'Current Status';

export interface LifecycleEvent {
  id: string;
  year: number | string;
  phase: LifecyclePhase;
  event: string;
  description: string;
  referenceDoc?: string;
  inspectorOrAuthority?: string;
}

export type InspectionType = 
  | 'Structural Integrity' 
  | 'Fire & Life Safety' 
  | 'Electrical & Systems' 
  | 'Sanitary & Plumbing' 
  | 'Occupancy Audit'
  | 'Instrument Telemetry';

export type InspectionResult = 'Passed' | 'Attention Required' | 'Critical';

export interface InstrumentReadings {
  vibrationRms: number; // mm/s² (e.g. 0.42)
  tiltAngleDeg: number; // degrees (e.g. 0.08)
  ambientTempC: number; // °C (e.g. 26.5)
  relativeHumidityPct: number; // % (e.g. 54)
  concreteMicrostrain: number; // µε (e.g. 180)
  deviceId: string; // e.g. "PIN-001"
  statusNotice: string; // e.g. "Recorded readings are within configured prototype thresholds."
}

export interface InspectionRecord {
  id: string;
  buildingId: string;
  buildingName?: string;
  date: string; // YYYY-MM-DD
  type: InspectionType;
  inspector: string;
  result: InspectionResult;
  observations: string;
  actionRequired: string;
  nextInspectionDate: string;
  instrumentReadings?: InstrumentReadings;
  attachments?: string[];
}

export type MaintenanceCategory = 
  | 'Structural' 
  | 'Electrical' 
  | 'Plumbing' 
  | 'Fire Safety' 
  | 'General';

export type MaintenanceStatus = 'Completed' | 'In Progress' | 'Scheduled';

export interface MaintenanceRecord {
  id: string;
  buildingId: string;
  buildingName?: string;
  date: string; // YYYY-MM-DD
  category: MaintenanceCategory;
  description: string;
  cost: number;
  status: MaintenanceStatus;
  nextCheckDate: string;
  contractor?: string;
}

export type DocumentType = 
  | 'Approval' 
  | 'Completion' 
  | 'Occupancy' 
  | 'Inspection' 
  | 'Maintenance' 
  | 'Other';

export interface DigitalDocument {
  id: string;
  buildingId: string;
  buildingName?: string;
  name: string;
  title?: string;
  type: DocumentType;
  issueDate: string;
  issuingAuthority: string;
  referenceNumber: string;
  fileSize: string;
  visibility: 'Public' | 'Internal';
  verified: boolean;
  notes?: string;
}

export interface SensorReadingPoint {
  timeOffsetSec: number;
  timestamp: string;
  vibration: number; // mm/s²
  tilt: number; // degrees
  temperature: number; // °C
  humidity: number; // %
  strain: number; // µε
}

export interface SensorSession {
  sessionId: string; // e.g. "INS-2026-042"
  buildingId: string;
  buildingName?: string;
  deviceId: string; // e.g. "PIN-001"
  startedAt: string;
  endedAt: string;
  durationMinutes: number;
  status: 'Completed' | 'In Progress' | 'Interrupted';
  operatorName: string;
  notes: string;
  thresholdsOk: boolean;
  statusMessage: string;
  summary: {
    avgVibration: number;
    maxVibration: number;
    avgTilt: number;
    avgTemp: number;
    avgHumidity: number;
    avgStrain: number;
  };
  readings: SensorReadingPoint[];
}

export interface ActivityItem {
  id: string;
  timestamp: string;
  type: 
    | 'building_registered' 
    | 'building_updated' 
    | 'inspection_completed' 
    | 'maintenance_added' 
    | 'document_uploaded' 
    | 'sensor_completed' 
    | 'notice_generated' 
    | 'notice_updated' 
    | 'notice_resolved' 
    | 'user_login';
  buildingId: string;
  buildingName: string;
  description: string;
  actor: string;
}

export interface BuildingRecord {
  id: string; // e.g. "BLD-0001"
  name: string;
  location: string;
  address: string;
  type: BuildingType;
  constructionYear: number;
  approvalYear: number;
  completionYear: number;
  floors: number;
  owner: string;
  lastRenovation: number | null;
  lastInspection: string; // YYYY-MM-DD
  lastMaintenance?: string;
  condition: BuildingCondition;
  status: BuildingStatus;
  description: string;
  
  // Prototype condition indicator
  structuralHealthScore: number; // 0 - 100
  maintenanceStatus: 'Good' | 'Fair' | 'Needs Attention';
  inspectionStatus: 'Up to Date' | 'Due Soon' | 'Overdue';
  riskRating: 'Low' | 'Moderate' | 'Elevated';
  
  totalAreaSqFt?: number;
  occupancyPermitNumber?: string;
  
  lifecycle: LifecycleEvent[];
  inspections: InspectionRecord[];
  maintenance: MaintenanceRecord[];
  documents: DigitalDocument[];
  sensorSessions?: SensorSession[];
  
  createdAt?: string;
  updatedAt?: string;
}
