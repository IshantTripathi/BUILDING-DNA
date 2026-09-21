import type { AssignmentRecord, IAssignmentRepository } from './types';
import { activityService } from '../services/activityService';

const ASSIGNMENTS_KEY = 'building_dna_assignments_v2';

const INITIAL_ASSIGNMENTS: AssignmentRecord[] = [
  {
    id: 'ASG-2026-001',
    noticeId: 'NOT-2026-001',
    buildingId: 'BLD-0004',
    buildingName: 'Surya Vihar Complex — Tower B',
    assignedTo: 'Pooja Verma',
    assignedBy: 'Vikram Sethi',
    dueDate: '2026-10-05',
    status: 'In Progress',
    notes: 'Prioritize non-destructive ultrasound scan of shear cracking at Podia level P2.',
    createdAt: new Date(Date.now() - 30 * 3600 * 1000).toISOString()
  },
  {
    id: 'ASG-2026-002',
    noticeId: 'NOT-2026-002',
    buildingId: 'BLD-0002',
    buildingName: 'Metro Health Memorial Wing',
    assignedTo: 'Rahul Sharma',
    assignedBy: 'Vikram Sethi',
    dueDate: '2026-09-30',
    status: 'Pending',
    notes: 'Verify wet riser hydro-test records and emergency staircase compartmentalization.',
    createdAt: new Date(Date.now() - 40 * 3600 * 1000).toISOString()
  }
];

export const assignmentRepository: IAssignmentRepository = {
  getAll(): AssignmentRecord[] {
    try {
      const saved = localStorage.getItem(ASSIGNMENTS_KEY);
      if (!saved) {
        localStorage.setItem(ASSIGNMENTS_KEY, JSON.stringify(INITIAL_ASSIGNMENTS));
        return INITIAL_ASSIGNMENTS;
      }
      const parsed = JSON.parse(saved);
      return Array.isArray(parsed) ? parsed : INITIAL_ASSIGNMENTS;
    } catch {
      return INITIAL_ASSIGNMENTS;
    }
  },

  getByNoticeId(noticeId: string): AssignmentRecord[] {
    const norm = noticeId.trim().toUpperCase();
    return this.getAll().filter(a => a.noticeId.toUpperCase() === norm);
  },

  getByInspector(inspectorNameOrId: string): AssignmentRecord[] {
    const norm = inspectorNameOrId.trim().toLowerCase();
    return this.getAll().filter(a => 
      a.assignedTo.toLowerCase().includes(norm) ||
      norm.includes(a.assignedTo.toLowerCase())
    );
  },

  create(data: Omit<AssignmentRecord, 'id' | 'createdAt'>): AssignmentRecord {
    const list = this.getAll();
    const newAsg: AssignmentRecord = {
      ...data,
      id: `ASG-${new Date().getFullYear()}-${String(list.length + 1).padStart(3, '0')}`,
      createdAt: new Date().toISOString()
    };
    list.unshift(newAsg);
    localStorage.setItem(ASSIGNMENTS_KEY, JSON.stringify(list));

    activityService.log({
      type: 'notice_updated',
      buildingId: data.buildingId,
      buildingName: data.buildingName || data.buildingId,
      description: `Task assigned to ${data.assignedTo} for notice ${data.noticeId} (Due: ${data.dueDate})`,
      actor: data.assignedBy || 'Administrator'
    });

    return newAsg;
  },

  updateStatus(id: string, status: AssignmentRecord['status'], completedAt?: string): AssignmentRecord | null {
    const list = this.getAll();
    const idx = list.findIndex(a => a.id.toUpperCase() === id.toUpperCase());
    if (idx === -1) return null;

    list[idx] = {
      ...list[idx],
      status,
      completedAt: status === 'Completed' ? (completedAt || new Date().toISOString()) : list[idx].completedAt
    };
    localStorage.setItem(ASSIGNMENTS_KEY, JSON.stringify(list));
    return list[idx];
  }
};
