import type { SensorSession, SensorReadingPoint, BuildingRecord } from '../types/building';
import { storageService } from './storage';

export const sensorService = {
  getAllSessions(): SensorSession[] {
    return storageService.getSensorSessions();
  },

  getSessionsForBuilding(buildingId: string): SensorSession[] {
    const list = storageService.getSensorSessions();
    return list.filter(s => s.buildingId.toUpperCase() === buildingId.toUpperCase());
  },

  getSessionById(sessionId: string): SensorSession | undefined {
    const list = storageService.getSensorSessions();
    return list.find(s => s.sessionId.toUpperCase() === sessionId.toUpperCase());
  },

  generateSimulatedReadings(durationMinutes: number = 15): SensorReadingPoint[] {
    const points: SensorReadingPoint[] = [];
    const stepSeconds = Math.max(30, Math.floor((durationMinutes * 60) / 10));
    const totalSteps = Math.floor((durationMinutes * 60) / stepSeconds);

    const baseVib = 0.35 + Math.random() * 0.15;
    const baseTilt = 0.03 + Math.random() * 0.03;
    const baseTemp = 23.5 + Math.random() * 2;
    const baseHum = 48 + Math.random() * 6;
    const baseStrain = 135 + Math.random() * 25;

    for (let i = 0; i <= totalSteps; i++) {
      const offset = i * stepSeconds;
      const mins = Math.floor(offset / 60);
      const secs = offset % 60;
      const timeStr = `${String(10 + Math.floor(mins / 60)).padStart(2, '0')}:${String(mins % 60).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

      points.push({
        timeOffsetSec: offset,
        timestamp: timeStr,
        vibration: Number((baseVib + (Math.sin(i / 2) * 0.08) + (Math.random() * 0.05)).toFixed(3)),
        tilt: Number((baseTilt + (Math.cos(i / 3) * 0.015)).toFixed(3)),
        temperature: Number((baseTemp + (i * 0.04) + (Math.random() * 0.1)).toFixed(1)),
        humidity: Number((baseHum - (i * 0.05) + (Math.random() * 0.2)).toFixed(1)),
        strain: Number((baseStrain + (Math.sin(i) * 6)).toFixed(1))
      });
    }

    return points;
  },

  createSession(params: {
    buildingId: string;
    buildingName: string;
    deviceId: string;
    durationMinutes: number;
    operatorName: string;
    notes?: string;
  }): SensorSession {
    const sessions = storageService.getSensorSessions();
    const sessionId = `INS-${new Date().getFullYear()}-${String(sessions.length + 42).padStart(3, '0')}`;

    const readings = this.generateSimulatedReadings(params.durationMinutes);
    const vibs = readings.map(r => r.vibration);
    const tilts = readings.map(r => r.tilt);
    const temps = readings.map(r => r.temperature);
    const hums = readings.map(r => r.humidity);
    const strains = readings.map(r => r.strain);

    const avg = (arr: number[]) => Number((arr.reduce((a, b) => a + b, 0) / arr.length).toFixed(2));
    const max = (arr: number[]) => Math.max(...arr);

    const newSession: SensorSession = {
      sessionId,
      buildingId: params.buildingId,
      buildingName: params.buildingName,
      deviceId: params.deviceId,
      startedAt: new Date(Date.now() - params.durationMinutes * 60 * 1000).toISOString(),
      endedAt: new Date().toISOString(),
      durationMinutes: params.durationMinutes,
      status: 'Completed',
      operatorName: params.operatorName,
      notes: params.notes || 'Portable telemetry node attached for spot-check inspection. All telemetry channels collected.',
      thresholdsOk: true,
      statusMessage: 'Recorded readings are within configured prototype thresholds.',
      summary: {
        avgVibration: avg(vibs),
        maxVibration: max(vibs),
        avgTilt: avg(tilts),
        avgTemp: avg(temps),
        avgHumidity: avg(hums),
        avgStrain: avg(strains)
      },
      readings
    };

    sessions.unshift(newSession);
    storageService.saveSensorSessions(sessions);

    // Also link session to building record
    const buildings = storageService.getBuildings();
    const bIndex = buildings.findIndex(b => b.id.toUpperCase() === params.buildingId.toUpperCase());
    if (bIndex !== -1) {
      const b = buildings[bIndex];
      b.sensorSessions = [newSession, ...(b.sensorSessions || [])];
      storageService.saveBuildings(buildings);
    }

    // Log activity
    storageService.addActivity({
      type: 'sensor_completed',
      buildingId: params.buildingId,
      buildingName: params.buildingName,
      description: `Portable Inspection Node ${params.deviceId} session ${sessionId} completed (${params.durationMinutes} min). Node detached and available for next structure.`,
      actor: params.operatorName
    });

    return newSession;
  }
};
