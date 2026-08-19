import React from 'react';
import { Play, RotateCcw, CloudRain, Zap, TrendingUp, Leaf, Activity, Sparkles } from 'lucide-react';

export default function SimulationBar({
  activeScenario,
  scenarioDescription,
  onTriggerScenario,
  onStepSimulation,
  isAutoSimulating,
  setIsAutoSimulating,
  isSimulating
}) {
  const scenarios = [
    {
      id: 'normal',
      label: 'Baseline Flow',
      icon: Activity,
      color: 'hover:border-emerald-500 text-emerald-400',
      activeColor: 'bg-emerald-500/20 border-emerald-500 text-emerald-300 shadow-emerald-500/20'
    },
    {
      id: 'rush_hour',
      label: 'Rush-Hour Surge',
      icon: TrendingUp,
      color: 'hover:border-amber-500 text-amber-400',
      activeColor: 'bg-amber-500/20 border-amber-500 text-amber-300 shadow-amber-500/20'
    },
    {
      id: 'heavy_rain_accident',
      label: 'Storm & Crash Event',
      icon: CloudRain,
      color: 'hover:border-red-500 text-red-400',
      activeColor: 'bg-red-500/20 border-red-500 text-red-300 shadow-red-500/20'
    },
    {
      id: 'eco_day',
      label: 'Green Mobility Day',
      icon: Leaf,
      color: 'hover:border-cyan-500 text-cyan-400',
      activeColor: 'bg-cyan-500/20 border-cyan-500 text-cyan-300 shadow-cyan-500/20'
    }
  ];

  return (
    <div className="bg-slate-900 border-b border-slate-800 p-3 sm:p-4 shadow-lg">
      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
        {/* Left: Simulation Engine Trigger Button */}
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={onStepSimulation}
            disabled={isSimulating}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl font-bold text-xs uppercase tracking-wider transition-all shadow-md ${
              isSimulating
                ? 'bg-cyan-600 text-white cursor-wait opacity-80'
                : 'bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 shadow-cyan-500/25 hover:scale-[1.02] active:scale-[0.98]'
            }`}
          >
            <Sparkles className={`w-4 h-4 ${isSimulating ? 'animate-spin' : ''}`} />
            {isSimulating ? 'Updating City...' : 'Run Simulation Step'}
          </button>

          <div className="h-6 w-px bg-slate-800 hidden sm:block"></div>

          {/* Scenario Selector Pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-semibold text-slate-400 mr-1 hidden sm:inline">Scenarios:</span>
            {scenarios.map((sc) => {
              const Icon = sc.icon;
              const isActive = activeScenario === sc.id;
              return (
                <button
                  key={sc.id}
                  onClick={() => onTriggerScenario(sc.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all shadow-sm ${
                    isActive
                      ? sc.activeColor
                      : `bg-slate-800/80 border-slate-700 text-slate-300 ${sc.color}`
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {sc.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Live Scenario Status & Auto-tick toggle */}
        <div className="flex items-center justify-between w-full lg:w-auto gap-4 text-xs">
          <div className="text-slate-400 text-right hidden md:block">
            <p className="text-[11px] font-medium text-slate-300 italic max-w-md truncate">
              {scenarioDescription}
            </p>
          </div>

          <button
            onClick={() => setIsAutoSimulating(!isAutoSimulating)}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-medium transition-all ${
              isAutoSimulating
                ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-400'
                : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white'
            }`}
          >
            <span className={`w-2 h-2 rounded-full ${isAutoSimulating ? 'bg-emerald-400 animate-ping' : 'bg-slate-500'}`}></span>
            {isAutoSimulating ? 'Auto-GPS Sim: ON' : 'Auto-GPS Sim: Paused'}
          </button>
        </div>
      </div>
    </div>
  );
}
