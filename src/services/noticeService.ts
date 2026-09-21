import { noticeRepository } from '../repositories/noticeRepository';
import { activityService } from './activityService';
import type { NoticeRecord, NoticeSeverity, NoticeStatus, NoticeTriggerSource } from '../types/notice';
import type { BuildingRecord, InspectionRecord, SensorSession, MaintenanceRecord } from '../types/building';

export const noticeService = {
  getAll(): NoticeRecord[] {
    return noticeRepository.getAll();
  },

  getOpen(): NoticeRecord[] {
    return noticeRepository.getOpen();
  },

  getByBuildingId(buildingId: string): NoticeRecord[] {
    return noticeRepository.getByBuildingId(buildingId);
  },

  getById(id: string): NoticeRecord | undefined {
    return noticeRepository.getById(id);
  },

  // --------------------------------------------------------------------------
  // AUTOMATIC NOTICE EVALUATION ENGINE (With Duplicate Prevention)
  // --------------------------------------------------------------------------
  evaluatePortfolio(buildings: BuildingRecord[]): void {
    const today = new Date().toISOString().split('T')[0];

    buildings.forEach(b => {
      // 1. Check Inspection Overdue & Fire Safety Overdue
      if (b.inspections && b.inspections.length > 0) {
        const latestInsp = b.inspections[0];
        if (latestInsp.nextInspectionDate && latestInsp.nextInspectionDate < today) {
          const isFire = latestInsp.type === 'Fire & Life Safety';
          const triggerSource: NoticeTriggerSource = isFire ? 'Fire Safety Overdue' : 'Inspection Overdue';
          const title = isFire ? 'Fire safety inspection overdue' : 'Inspection overdue';
          const type = isFire ? 'Fire & Life Safety' : 'Structural Compliance';

          // Prevent duplicate if unresolved notice already exists
          const existing = noticeRepository.findUnresolved(b.id, triggerSource, latestInsp.id);
          if (!existing) {
            this.createNotice({
              buildingId: b.id,
              buildingName: b.name,
              type,
              severity: 'Attention',
              title,
              description: `Building ${b.id} (${b.name}) has an overdue ${isFire ? 'fire & life safety' : 'statutory'} inspection scheduled for ${latestInsp.nextInspectionDate}.`,
              triggerSource,
              triggerRefId: latestInsp.id,
              recommendedAction: isFire 
                ? 'Mandate certified Fire Marshal on-site audit of suppression systems, wet risers, and emergency stairwell clearances.'
                : 'Schedule a certified structural engineer for non-destructive condition audit.'
            });
          }
        }
      }

      // 2. Check Maintenance Overdue
      if (b.maintenance && b.maintenance.length > 0) {
        const scheduledMnt = b.maintenance.find(m => m.status === 'Scheduled' || m.status === 'In Progress');
        if (scheduledMnt && scheduledMnt.nextCheckDate && scheduledMnt.nextCheckDate < today) {
          const existing = noticeRepository.findUnresolved(b.id, 'Maintenance Overdue', scheduledMnt.id);
          if (!existing) {
            this.createNotice({
              buildingId: b.id,
              buildingName: b.name,
              type: `${scheduledMnt.category} Maintenance`,
              severity: 'Attention',
              title: 'Maintenance overdue',
              description: `Periodic maintenance work order (${scheduledMnt.description}) for ${b.name} lapsed on ${scheduledMnt.nextCheckDate}.`,
              triggerSource: 'Maintenance Overdue',
              triggerRefId: scheduledMnt.id,
              recommendedAction: 'Contact registered contractor or facility management to verify completion or reschedule service.'
            });
          }
        }
      }
    });
  },

  // Triggered when an inspection is recorded
  checkInspection(inspection: InspectionRecord, buildingName: string): NoticeRecord | null {
    if (inspection.result === 'Passed') return null;

    const severity: NoticeSeverity = inspection.result === 'Critical' ? 'Critical' : 'Attention';
    const title = inspection.result === 'Critical' ? 'Critical inspection finding' : 'Inspection requires follow-up';

    const existing = noticeRepository.findUnresolved(inspection.buildingId, 'Inspection Finding', inspection.id);
    if (existing) return existing;

    return this.createNotice({
      buildingId: inspection.buildingId,
      buildingName,
      type: inspection.type,
      severity,
      title,
      description: inspection.observations,
      triggerSource: 'Inspection Finding',
      triggerRefId: inspection.id,
      recommendedAction: inspection.actionRequired || 'Commission certified engineering evaluation and issue rectifying work order.',
      assignedTo: inspection.inspector
    });
  },

  // Triggered when a portable sensor session completes
  checkSensorSession(session: SensorSession, buildingName: string): NoticeRecord | null {
    if (session.thresholdsOk && session.summary.maxVibration <= 1.0) return null;

    const isSevere = session.summary.maxVibration > 2.0;
    const severity: NoticeSeverity = isSevere ? 'Critical' : 'Attention';

    const existing = noticeRepository.findUnresolved(session.buildingId, 'Sensor Threshold', session.sessionId);
    if (existing) return existing;

    return this.createNotice({
      buildingId: session.buildingId,
      buildingName,
      type: 'Instrument Telemetry',
      severity,
      title: 'Unusual vibration reading detected',
      description: 'Recorded sensor readings exceeded the configured prototype threshold and should be reviewed by a qualified inspector.',
      triggerSource: 'Sensor Threshold',
      triggerRefId: session.sessionId,
      recommendedAction: 'Review mechanical isolation mounts on rotating machinery, inspect expansion joints, and compare against baseline vibration logs.',
      assignedTo: session.operatorName
    });
  },

  // Helper to persist notice and log activity
  createNotice(data: Omit<NoticeRecord, 'id' | 'createdAt' | 'status'> & { status?: NoticeStatus }): NoticeRecord {
    const notice = noticeRepository.create({
      ...data,
      status: data.status || 'Open'
    });

    activityService.log({
      type: 'notice_generated' as any,
      buildingId: notice.buildingId,
      buildingName: notice.buildingName,
      description: `[Notice Generated] ${notice.severity}: ${notice.title} (${notice.triggerSource}).`,
      actor: notice.assignedTo || 'Automated Compliance Monitor'
    });

    return notice;
  },

  // --------------------------------------------------------------------------
  // NOTICE LIFECYCLE ACTIONS
  // --------------------------------------------------------------------------
  acknowledge(id: string): NoticeRecord | null {
    const updated = noticeRepository.update(id, { status: 'Acknowledged' });
    if (updated) {
      activityService.log({
        type: 'notice_updated' as any,
        buildingId: updated.buildingId,
        buildingName: updated.buildingName,
        description: `Notice ${updated.id} acknowledged: "${updated.title}".`,
        actor: 'Municipal Inspectorate'
      });
    }
    return updated;
  },

  assign(id: string, inspectorName: string): NoticeRecord | null {
    const updated = noticeRepository.update(id, { 
      status: 'In Progress', 
      assignedTo: inspectorName.trim() 
    });
    if (updated) {
      activityService.log({
        type: 'notice_updated' as any,
        buildingId: updated.buildingId,
        buildingName: updated.buildingName,
        description: `Notice ${updated.id} assigned to ${inspectorName}. Status changed to In Progress.`,
        actor: 'Platform Administrator'
      });
    }
    return updated;
  },

  markInProgress(id: string): NoticeRecord | null {
    return noticeRepository.update(id, { status: 'In Progress' });
  },

  resolve(id: string, resolutionNotes: string): NoticeRecord | null {
    const updated = noticeRepository.update(id, { 
      status: 'Resolved',
      resolvedAt: new Date().toISOString(),
      resolutionNotes: resolutionNotes.trim()
    });

    if (updated) {
      activityService.log({
        type: 'notice_resolved' as any,
        buildingId: updated.buildingId,
        buildingName: updated.buildingName,
        description: `Notice ${updated.id} resolved: ${resolutionNotes.trim()}`,
        actor: updated.assignedTo || 'Municipal Authority'
      });
    }

    return updated;
  }
};
