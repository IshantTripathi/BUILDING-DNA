export type NoticeSeverity = 'Critical' | 'Attention';

export type NoticeStatus = 'Open' | 'Acknowledged' | 'In Progress' | 'Resolved';

export type NoticeTriggerSource = 
  | 'Inspection Overdue' 
  | 'Inspection Finding' 
  | 'Sensor Threshold' 
  | 'Maintenance Overdue' 
  | 'Fire Safety Overdue';

export interface NoticeRecord {
  id: string; // e.g. "NOT-2026-001"
  buildingId: string; // e.g. "BLD-0001"
  buildingName: string;
  type: string; // e.g. "Structural Compliance", "Non-Destructive Telemetry"
  severity: NoticeSeverity;
  title: string;
  description: string;
  triggerSource: NoticeTriggerSource;
  triggerRefId?: string; // ID of inspection, sensor session, or maintenance record
  recommendedAction: string;
  status: NoticeStatus;
  createdAt: string;
  dueDate?: string;
  resolvedAt?: string;
  assignedTo?: string; // Inspector name or ID
  resolutionNotes?: string;
}
