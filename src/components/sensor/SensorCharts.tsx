import React from 'react';
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid 
} from 'recharts';
import { Activity, ShieldCheck, Thermometer, Droplets, Compass, Gauge } from 'lucide-react';
import type { SensorSession } from '../../types/building';

interface SensorChartsProps {
  session: SensorSession;
}

export const SensorCharts: React.FC<SensorChartsProps> = ({ session }) => {
  const { readings, summary, deviceId, sessionId, durationMinutes, statusMessage } = session;

  return (
    <div className="space-y-6">
      {/* Session Metadata Banner */}
      <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3 mb-3">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded bg-blue-700 text-white flex items-center justify-center font-mono font-bold text-xs">
              PIN
            </div>
            <div>
              <div className="text-xs font-bold text-slate-900 flex items-center gap-2">
                <span>Session: {sessionId}</span>
                <span className="font-mono text-[10px] bg-white border border-slate-200 px-1.5 py-0.5 rounded text-slate-600">
                  Hardware: {deviceId}
                </span>
                <span className="text-[10px] bg-emerald-50 text-emerald-800 border border-emerald-200 px-1.5 py-0.5 rounded font-medium">
                  {session.status}
                </span>
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">
                Operator: {session.operatorName} • Duration: {durationMinutes} min • Started: {new Date(session.startedAt).toLocaleTimeString()}
              </div>
            </div>
          </div>

          <div className="text-right">
            <div className="text-[10px] uppercase font-semibold text-slate-400">Readings Captured</div>
            <div className="font-mono text-sm font-bold text-slate-800">{readings.length} data points</div>
          </div>
        </div>

        {/* Responsible Threshold Notice */}
        <div className="flex items-center gap-2 text-xs text-slate-700 bg-white p-2.5 rounded border border-slate-200">
          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
          <span className="font-medium">{statusMessage}</span>
          <span className="text-slate-400 text-[10px] ml-auto font-mono">ISO 10816-3 compliant baseline</span>
        </div>
      </div>

      {/* Summary Stat Tiles */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <div className="p-3 bg-white rounded-lg border border-slate-200">
          <div className="flex items-center justify-between text-slate-400 text-[11px] mb-1">
            <span>Peak Vibration</span>
            <Activity className="w-3.5 h-3.5 text-blue-600" />
          </div>
          <div className="text-lg font-bold font-mono text-slate-900">
            {summary.maxVibration} <span className="text-[10px] font-normal text-slate-500">mm/s²</span>
          </div>
          <div className="text-[10px] text-slate-400">Avg: {summary.avgVibration} mm/s²</div>
        </div>

        <div className="p-3 bg-white rounded-lg border border-slate-200">
          <div className="flex items-center justify-between text-slate-400 text-[11px] mb-1">
            <span>Avg Tilt</span>
            <Compass className="w-3.5 h-3.5 text-amber-600" />
          </div>
          <div className="text-lg font-bold font-mono text-slate-900">
            {summary.avgTilt}°
          </div>
          <div className="text-[10px] text-slate-400">Dual-axis inclination</div>
        </div>

        <div className="p-3 bg-white rounded-lg border border-slate-200">
          <div className="flex items-center justify-between text-slate-400 text-[11px] mb-1">
            <span>Surface Strain</span>
            <Gauge className="w-3.5 h-3.5 text-slate-600" />
          </div>
          <div className="text-lg font-bold font-mono text-slate-900">
            {summary.avgStrain} <span className="text-[10px] font-normal text-slate-500">µε</span>
          </div>
          <div className="text-[10px] text-slate-400">Concrete microstrain</div>
        </div>

        <div className="p-3 bg-white rounded-lg border border-slate-200">
          <div className="flex items-center justify-between text-slate-400 text-[11px] mb-1">
            <span>Ambient Temp</span>
            <Thermometer className="w-3.5 h-3.5 text-rose-600" />
          </div>
          <div className="text-lg font-bold font-mono text-slate-900">
            {summary.avgTemp}°C
          </div>
          <div className="text-[10px] text-slate-400">Internal sensor</div>
        </div>

        <div className="p-3 bg-white rounded-lg border border-slate-200">
          <div className="flex items-center justify-between text-slate-400 text-[11px] mb-1">
            <span>Humidity</span>
            <Droplets className="w-3.5 h-3.5 text-cyan-600" />
          </div>
          <div className="text-lg font-bold font-mono text-slate-900">
            {summary.avgHumidity}%
          </div>
          <div className="text-[10px] text-slate-400">Relative humidity</div>
        </div>
      </div>

      {/* Primary Chart: Dynamic Vibration & Strain */}
      <div className="bg-white rounded-lg border border-slate-200 p-5 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Dynamic Vibration Telemetry (mm/s²)
            </h4>
            <p className="text-[11px] text-slate-400">
              Tri-axial accelerometer sampling over session duration
            </p>
          </div>
          <div className="flex items-center gap-3 text-[11px]">
            <span className="flex items-center gap-1 text-slate-600">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-600"></span> Vibration RMS
            </span>
          </div>
        </div>

        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={readings} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="timestamp" stroke="#94a3b8" fontSize={10} tickLine={false} />
              <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} domain={[0, 'auto']} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#0f172a', border: 'none', borderRadius: '4px', fontSize: '11px', color: '#fff' }}
                itemStyle={{ color: '#93c5fd' }}
              />
              <Line 
                type="monotone" 
                dataKey="vibration" 
                stroke="#2563eb" 
                strokeWidth={2} 
                dot={{ r: 2, fill: '#2563eb' }}
                activeDot={{ r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Secondary Chart: Tilt & Concrete Strain */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Tilt Deviation */}
        <div className="bg-white rounded-lg border border-slate-200 p-5 shadow-xs">
          <div className="mb-3">
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Inclination / Tilt Deviation (°)
            </h4>
            <p className="text-[11px] text-slate-400">
              Inclinometer tilt tracking relative to vertical plumb
            </p>
          </div>
          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={readings} margin={{ top: 5, right: 10, bottom: 5, left: -10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="timestamp" stroke="#94a3b8" fontSize={10} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} domain={[0, 0.2]} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', border: 'none', borderRadius: '4px', fontSize: '11px', color: '#fff' }}
                  itemStyle={{ color: '#fcd34d' }}
                />
                <Line type="monotone" dataKey="tilt" stroke="#d97706" strokeWidth={1.5} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Concrete Strain */}
        <div className="bg-white rounded-lg border border-slate-200 p-5 shadow-xs">
          <div className="mb-3">
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Surface Microstrain (µε)
            </h4>
            <p className="text-[11px] text-slate-400">
              Linear strain gauge response under structural service load
            </p>
          </div>
          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={readings} margin={{ top: 5, right: 10, bottom: 5, left: -10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="timestamp" stroke="#94a3b8" fontSize={10} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} domain={['dataMin - 10', 'dataMax + 10']} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', border: 'none', borderRadius: '4px', fontSize: '11px', color: '#fff' }}
                  itemStyle={{ color: '#a78bfa' }}
                />
                <Line type="monotone" dataKey="strain" stroke="#64748b" strokeWidth={1.5} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
