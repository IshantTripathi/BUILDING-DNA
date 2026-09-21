import type { NoticeRecord } from '../types/notice';

const NOTICES_KEY = 'building_dna_notices_v2';

const INITIAL_NOTICES: NoticeRecord[] = [
  {
    id: 'NOT-2026-001',
    buildingId: 'BLD-0004',
    buildingName: 'Surya Vihar Complex — Tower B',
    type: 'Structural Integrity',
    severity: 'Critical',
    title: 'Critical inspection finding',
    description: 'Structural inspection revealed deep vertical shear cracking at Podia level P2. Remedial bracing required before occupancy renewal.',
    triggerSource: 'Inspection Finding',
    triggerRefId: 'INSP-1014',
    recommendedAction: 'Mandate non-destructive ultrasound scan and commission structural propping within 14 calendar days.',
    status: 'Open',
    createdAt: new Date(Date.now() - 36 * 3600 * 1000).toISOString(),
    assignedTo: 'Vikram Sethi, Principal Auditor'
  },
  {
    id: 'NOT-2026-002',
    buildingId: 'BLD-0002',
    buildingName: 'Metro Health Memorial Wing',
    type: 'Fire & Life Safety',
    severity: 'Attention',
    title: 'Fire safety inspection overdue',
    description: 'Mandatory annual fire suppression and wet riser pressure audit lapsed on 2026-08-15. Statutory compliance clearance required.',
    triggerSource: 'Fire Safety Overdue',
    triggerRefId: 'FIRE-2026-02',
    recommendedAction: 'Schedule certified Fire Marshal on-site pressure inspection and recalibrate riser valves.',
    status: 'Open',
    createdAt: new Date(Date.now() - 48 * 3600 * 1000).toISOString(),
    assignedTo: 'Capt. R. Deshmukh'
  },
  {
    id: 'NOT-2026-003',
    buildingId: 'BLD-0002',
    buildingName: 'Metro Health Memorial Wing',
    type: 'Structural Telemetry',
    severity: 'Attention',
    title: 'Unusual vibration reading detected',
    description: 'Recorded sensor readings exceeded the configured prototype threshold and should be reviewed by a qualified inspector.',
    triggerSource: 'Sensor Threshold',
    triggerRefId: 'INS-2026-042',
    recommendedAction: 'Review mechanical isolation mounts on HVAC chiller pumps at roof plant room.',
    status: 'Acknowledged',
    createdAt: new Date(Date.now() - 72 * 3600 * 1000).toISOString(),
    assignedTo: 'Pooja Verma, Structural Technologist'
  }
];

export const noticeRepository = {
  getAll(): NoticeRecord[] {
    try {
      const data = localStorage.getItem(NOTICES_KEY);
      if (!data) {
        this.saveAll(INITIAL_NOTICES);
        return INITIAL_NOTICES;
      }
      const parsed = JSON.parse(data);
      if (!Array.isArray(parsed) || parsed.length === 0) {
        this.saveAll(INITIAL_NOTICES);
        return INITIAL_NOTICES;
      }
      return parsed;
    } catch {
      this.saveAll(INITIAL_NOTICES);
      return INITIAL_NOTICES;
    }
  },

  saveAll(notices: NoticeRecord[]): void {
    localStorage.setItem(NOTICES_KEY, JSON.stringify(notices));
  },

  getOpen(): NoticeRecord[] {
    return this.getAll().filter(n => n.status !== 'Resolved');
  },

  getByBuildingId(buildingId: string): NoticeRecord[] {
    const norm = buildingId.trim().toUpperCase();
    return this.getAll().filter(n => n.buildingId.toUpperCase() === norm);
  },

  getById(id: string): NoticeRecord | undefined {
    const norm = id.trim().toUpperCase();
    return this.getAll().find(n => n.id.toUpperCase() === norm);
  },

  findUnresolved(buildingId: string, triggerSource: string, triggerRefId?: string): NoticeRecord | undefined {
    const normBld = buildingId.trim().toUpperCase();
    const notices = this.getAll();
    return notices.find(n => 
      n.buildingId.toUpperCase() === normBld &&
      n.triggerSource === triggerSource &&
      n.status !== 'Resolved' &&
      (!triggerRefId || n.triggerRefId === triggerRefId)
    );
  },

  create(data: Omit<NoticeRecord, 'id' | 'createdAt'>): NoticeRecord {
    const list = this.getAll();
    const nextNum = list.length + 1;
    const newNotice: NoticeRecord = {
      ...data,
      id: `NOT-${new Date().getFullYear()}-${String(nextNum).padStart(3, '0')}`,
      createdAt: new Date().toISOString()
    };
    list.unshift(newNotice);
    this.saveAll(list);
    return newNotice;
  },

  update(id: string, updates: Partial<NoticeRecord>): NoticeRecord | null {
    const list = this.getAll();
    const norm = id.trim().toUpperCase();
    const index = list.findIndex(n => n.id.toUpperCase() === norm);
    if (index === -1) return null;

    const updated = {
      ...list[index],
      ...updates
    };

    if (updates.status === 'Resolved' && !updated.resolvedAt) {
      updated.resolvedAt = new Date().toISOString();
    }

    list[index] = updated;
    this.saveAll(list);
    return updated;
  },

  delete(id: string): boolean {
    const list = this.getAll();
    const norm = id.trim().toUpperCase();
    const filtered = list.filter(n => n.id.toUpperCase() !== norm);
    if (filtered.length === list.length) return false;
    this.saveAll(filtered);
    return true;
  },

  evaluatePortfolio(buildings: any[]): void {
    const today = new Date().toISOString().split('T')[0];

    buildings.forEach(b => {
      // 1. Check Inspection Overdue & Fire Safety Overdue
      if (b.inspections && b.inspections.length > 0) {
        const latestInsp = b.inspections[0];
        if (latestInsp.nextInspectionDate && latestInsp.nextInspectionDate < today) {
          const isFire = latestInsp.type === 'Fire & Life Safety';
          const triggerSource = isFire ? 'Fire Safety Overdue' : 'Inspection Overdue';
          const title = isFire ? 'Fire safety inspection overdue' : 'Inspection overdue';
          const type = isFire ? 'Fire & Life Safety' : 'Structural Compliance';

          // Prevent duplicate if unresolved notice already exists
          const existing = this.findUnresolved(b.id, triggerSource, latestInsp.id);
          if (!existing) {
            this.create({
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
                : 'Schedule a certified structural engineer for non-destructive condition audit.',
              status: 'Open'
            });
          }
        }
      }

      // 2. Check Maintenance Overdue
      if (b.maintenance && b.maintenance.length > 0) {
        const scheduledMnt = b.maintenance.find((m: any) => m.status === 'Scheduled' || m.status === 'In Progress');
        if (scheduledMnt && scheduledMnt.nextCheckDate && scheduledMnt.nextCheckDate < today) {
          const existing = this.findUnresolved(b.id, 'Maintenance Overdue', scheduledMnt.id);
          if (!existing) {
            this.create({
              buildingId: b.id,
              buildingName: b.name,
              type: `${scheduledMnt.category} Maintenance`,
              severity: 'Attention',
              title: 'Maintenance overdue',
              description: `Periodic maintenance work order (${scheduledMnt.description}) for ${b.name} lapsed on ${scheduledMnt.nextCheckDate}.`,
              triggerSource: 'Maintenance Overdue',
              triggerRefId: scheduledMnt.id,
              recommendedAction: 'Contact registered contractor or facility management to verify completion or reschedule service.',
              status: 'Open'
            });
          }
        }
      }
    });
  },

  resolve(id: string, resolutionNotes: string): NoticeRecord | null {
    const updated = this.update(id, {
      status: 'Resolved',
      resolvedAt: new Date().toISOString(),
      resolutionNotes: resolutionNotes.trim()
    });

    return updated;
  },

  acknowledge(id: string): NoticeRecord | null {
    return this.update(id, { status: 'Acknowledged' });
  },

  assign(id: string, inspectorName: string): NoticeRecord | null {
    return this.update(id, {
      status: 'In Progress',
      assignedTo: inspectorName.trim()
    });
  },

  resetToDemo(): void {
    this.saveAll(INITIAL_NOTICES);
  }
};
