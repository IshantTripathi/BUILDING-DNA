import { sensorService } from '../services/sensorService';
import { noticeService } from '../services/noticeService';
import { activityService } from '../services/activityService';
import { evaluateSensorThresholds } from '../config/sensorThresholds';
import type { SensorSession } from '../types/building';
import type { ISensorRepository } from './types';

export const sensorRepository: ISensorRepository = {
  getAllSessions(): SensorSession[] {
    return sensorService.getAllSessions();
  },

  getSessionById(sessionId: string): SensorSession | undefined {
    return sensorService.getSessionById(sessionId);
  },

  getSessionsForBuilding(buildingId: string): SensorSession[] {
    return sensorService.getSessionsForBuilding(buildingId);
  },

  createSession(params: {
    buildingId: string;
    buildingName: string;
    deviceId: string;
    durationMinutes: number;
    operatorName: string;
    notes?: string;
  }): SensorSession {
    const session = sensorService.createSession(params);

    // Evaluate against centralized prototype thresholds
    const evaluation = evaluateSensorThresholds(session.summary);
    session.thresholdsOk = evaluation.passed;
    session.statusMessage = evaluation.statusMessage;

    // Check if notice should be generated
    noticeService.checkSensorSession(session, params.buildingName);

    // Audit log
    activityService.log({
      type: 'sensor_completed',
      buildingId: params.buildingId,
      buildingName: params.buildingName,
      description: `Portable node session completed (${session.sessionId}) by ${params.operatorName}. Status: ${evaluation.statusMessage}`,
      actor: params.operatorName
    });

    return session;
  },

  deleteSession(sessionId: string): boolean {
    const all = sensorService.getAllSessions();
    const remaining = all.filter(s => s.sessionId.toUpperCase() !== sessionId.toUpperCase());
    if (remaining.length === all.length) return false;
    // Persist
    localStorage.setItem('sessions_v2', JSON.stringify(remaining));
    return true;
  }
};
