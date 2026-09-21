/**
 * Building DNA — Centralized Sensor Prototype Thresholds
 * 
 * IMPORTANT DISCLAIMER:
 * Prototype thresholds. Recorded sensor readings are indicative engineering
 * spot-check metrics and do NOT replace or supersede a certified physical
 * structural inspection conducted by a licensed engineer.
 */

export const STATUTORY_DISCLAIMER = 
  'Prototype thresholds. Recorded sensor readings are indicative engineering spot-check metrics and do NOT replace or supersede a certified physical structural inspection conducted by a licensed engineer.';

export interface MetricThreshold {
  label: string;
  unit: string;
  warning: number;
  critical: number;
  description: string;
}

export const SENSOR_THRESHOLDS: Record<string, MetricThreshold> = {
  vibrationRms: {
    label: 'Vibration RMS',
    unit: 'mm/s²',
    warning: 0.50,
    critical: 0.75,
    description: 'Dynamic floor and beam acceleration RMS'
  },
  tiltAngleDeg: {
    label: 'Tilt Angle',
    unit: '°',
    warning: 0.06,
    critical: 0.10,
    description: 'Vertical column axis angular deviation'
  },
  concreteMicrostrain: {
    label: 'Concrete Microstrain',
    unit: 'µε',
    warning: 220,
    critical: 280,
    description: 'Surface elastic strain across load-bearing shear elements'
  },
  ambientTempC: {
    label: 'Ambient Temperature',
    unit: '°C',
    warning: 38,
    critical: 45,
    description: 'Ambient thermal range during spot telemetry collection'
  },
  relativeHumidityPct: {
    label: 'Relative Humidity',
    unit: '%',
    warning: 75,
    critical: 85,
    description: 'Ambient atmospheric humidity'
  }
};

export interface ThresholdEvaluationResult {
  passed: boolean;
  severity: 'Attention' | 'Critical' | null;
  statusMessage: string;
  breaches: string[];
}

export function evaluateSensorThresholds(summary: {
  avgVibration: number;
  maxVibration: number;
  avgTilt: number;
  avgTemp: number;
  avgHumidity: number;
  avgStrain: number;
}): ThresholdEvaluationResult {
  const breaches: string[] = [];
  let isCritical = false;

  // 1. Vibration
  if (summary.maxVibration >= SENSOR_THRESHOLDS.vibrationRms.critical) {
    breaches.push(`Vibration peak (${summary.maxVibration} mm/s²) exceeded critical threshold (${SENSOR_THRESHOLDS.vibrationRms.critical} mm/s²)`);
    isCritical = true;
  } else if (summary.maxVibration >= SENSOR_THRESHOLDS.vibrationRms.warning) {
    breaches.push(`Vibration peak (${summary.maxVibration} mm/s²) reached warning threshold (${SENSOR_THRESHOLDS.vibrationRms.warning} mm/s²)`);
  }

  // 2. Tilt
  if (summary.avgTilt >= SENSOR_THRESHOLDS.tiltAngleDeg.critical) {
    breaches.push(`Tilt deviation (${summary.avgTilt}°) exceeded critical limit (${SENSOR_THRESHOLDS.tiltAngleDeg.critical}°)`);
    isCritical = true;
  } else if (summary.avgTilt >= SENSOR_THRESHOLDS.tiltAngleDeg.warning) {
    breaches.push(`Tilt deviation (${summary.avgTilt}°) reached advisory limit (${SENSOR_THRESHOLDS.tiltAngleDeg.warning}°)`);
  }

  // 3. Strain
  if (summary.avgStrain >= SENSOR_THRESHOLDS.concreteMicrostrain.critical) {
    breaches.push(`Concrete microstrain (${summary.avgStrain} µε) exceeded critical benchmark (${SENSOR_THRESHOLDS.concreteMicrostrain.critical} µε)`);
    isCritical = true;
  } else if (summary.avgStrain >= SENSOR_THRESHOLDS.concreteMicrostrain.warning) {
    breaches.push(`Concrete microstrain (${summary.avgStrain} µε) reached warning benchmark (${SENSOR_THRESHOLDS.concreteMicrostrain.warning} µε)`);
  }

  if (breaches.length > 0) {
    return {
      passed: false,
      severity: isCritical ? 'Critical' : 'Attention',
      statusMessage: 'Recorded sensor readings exceeded configured prototype thresholds and require review.',
      breaches
    };
  }

  return {
    passed: true,
    severity: null,
    statusMessage: 'Recorded readings are within configured prototype thresholds.',
    breaches: []
  };
}
