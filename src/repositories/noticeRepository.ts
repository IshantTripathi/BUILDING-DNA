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

  resetToDemo(): void {
    this.saveAll(INITIAL_NOTICES);
  }
};
