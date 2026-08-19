import React from 'react';
import { AlertTriangle, Cpu, Info, Sparkles, ShieldCheck } from 'lucide-react';

export default function DemoBanner({ activeScenario }) {
  return (
    <div className="bg-gradient-to-r from-cyan-950/80 via-slate-900/90 to-blue-950/80 border-b border-cyan-500/30 px-4 py-2 text-xs">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-cyan-300">
          <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-amber-500/20 text-amber-300 border border-amber-500/40">
            <AlertTriangle className="w-3 h-3 mr-1" />
            DECISION-SUPPORT PROTOTYPE
          </span>
          <span className="text-slate-300 hidden sm:inline text-[11px]">
            Integrated with official <strong>Delhi OTD GTFS</strong> static transit schedules. Dynamic sensor telemetry, crowd load, and delay profiles are simulated in real-time.
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-slate-400 text-[11px] hidden md:inline">Simulation Scenario:</span>
          <span className="font-semibold text-cyan-200 uppercase text-[11px] px-2 py-0.5 bg-slate-800 rounded border border-slate-700 font-mono">
            {activeScenario === 'rush_hour' ? '🚨 Rush-Hour Surge' :
             activeScenario === 'heavy_rain_accident' ? '🌧️ Storm & Hazard Reroute' :
             activeScenario === 'eco_day' ? '🌿 Green Mobility Sunday' : '🟢 Normal Baseline Flow'}
          </span>
        </div>
      </div>
    </div>
  );
}
