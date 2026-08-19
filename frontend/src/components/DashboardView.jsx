import React from 'react';
import {
  Car,
  Clock,
  Activity,
  ArrowRight,
  Zap,
  Layers,
  MapPin,
  Compass,
  Radio,
  Bus,
  SquareParking,
  ShieldCheck
} from 'lucide-react';
import CityMap from './CityMap';

export default function DashboardView({
  cityState,
  onNavigate,
  onSelectParkingHub
}) {
  const traffic = cityState?.traffic || {};
  const transit = cityState?.transit || {};
  const parking = cityState?.parking || [];
  const roadSegments = traffic?.roadSegments || [];

  const totalParkingSpots = parking.reduce((sum, p) => sum + p.totalSpaces, 0) || 1;
  const availableParkingSpots = parking.reduce((sum, p) => sum + p.availableSpaces, 0) || 0;
  const parkingVacancyPct = Math.round((availableParkingSpots / totalParkingSpots) * 100);

  const congestionIndex = traffic.cityCongestionIndex || 62;
  const avgSpeed = traffic.averageCitySpeedKmH || 34;
  const totalVehicles = traffic.totalActiveVehicles || 28450;
  const commuteDelay = traffic.commuteDelayIndex || '+11 mins';

  const getCongestionBadge = (index) => {
    if (index >= 75) {
      return { label: 'Heavy Traffic', color: 'bg-red-500/20 text-red-300 border-red-500/40' };
    }
    if (index >= 40) {
      return { label: 'Moderate Traffic', color: 'bg-amber-500/20 text-amber-300 border-amber-500/40' };
    }
    return { label: 'Low Traffic', color: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' };
  };

  const getSegmentColor = (status) => {
    if (status === 'Severe' || status === 'Heavy') return 'text-red-400 border-red-500/40 bg-red-500/10';
    if (status === 'Moderate') return 'text-amber-400 border-amber-500/40 bg-amber-500/10';
    return 'text-emerald-400 border-emerald-500/40 bg-emerald-500/10';
  };

  const statusBadge = getCongestionBadge(congestionIndex);

  return (
    <div className="space-y-5">
      {/* Top Header Bar */}
      <div className="glass-panel p-4 sm:p-5 rounded-2xl border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xl">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
            <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight flex items-center gap-2">
              TrafficLens Command Center
            </h1>
            <span className="hidden sm:inline-block text-[10px] uppercase font-bold tracking-widest px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
              Live Monitoring
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
            Real-time urban traffic density, corridor velocity, and live telemetry across Delhi NCR.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => onNavigate('routes')}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs shadow-lg shadow-cyan-500/20 transition-all hover:scale-105"
          >
            <span>Plan Route</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => onNavigate('multimodal')}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold text-xs transition-all"
          >
            <Layers className="w-3.5 h-3.5 text-cyan-400" />
            <span>Multi-Modal</span>
          </button>
        </div>
      </div>

      {/* Main Content Layout: Large Traffic Map (Left) + Vertical Live Traffic Sidebar (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Column (8 cols): Large Interactive Traffic Map */}
        <div className="lg:col-span-8 flex flex-col space-y-2.5">
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-2">
              <Compass className="w-4 h-4 text-cyan-400" />
              <h2 className="text-sm font-bold text-slate-200">
                Live City Traffic Map
              </h2>
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-slate-900 border border-slate-800 text-[11px]">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                48 Road Sensors Online
              </span>
            </div>
          </div>

          <div className="flex-1 rounded-2xl overflow-hidden shadow-2xl border border-slate-800">
            <CityMap
              cityState={cityState}
              onSelectParkingHub={onSelectParkingHub}
              height="580px"
            />
          </div>
        </div>

        {/* Right Column (4 cols): Vertical Live Traffic Sidebar */}
        <div className="lg:col-span-4 flex flex-col space-y-3">
          {/* Sidebar Header */}
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-2">
              <Radio className="w-4 h-4 text-emerald-400 animate-pulse" />
              <h2 className="text-sm font-bold text-white uppercase tracking-wider">
                Live Traffic Data
              </h2>
            </div>
            <span className="px-2 py-0.5 rounded-md text-[10px] font-mono font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
              ● System Online
            </span>
          </div>

          {/* Vertically Stacked Metric Cards (Internally Scrollable if viewport is tight) */}
          <div className="space-y-3 max-h-[580px] overflow-y-auto pr-1">
            {/* 1. Traffic Density / Congestion Index */}
            <div className="glass-panel p-4 rounded-2xl border border-slate-800 hover:border-slate-700 transition-all">
              <div className="flex items-center justify-between text-xs text-slate-400 font-semibold">
                <span className="uppercase tracking-wider">Traffic Density</span>
                <Car className="w-4 h-4 text-amber-400" />
              </div>
              <div className="mt-2 flex items-baseline justify-between">
                <span className="text-3xl font-black font-mono text-white">
                  {congestionIndex}%
                </span>
                <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-lg border ${statusBadge.color}`}>
                  {statusBadge.label}
                </span>
              </div>
              {/* Visual Progress Bar */}
              <div className="w-full bg-slate-900 rounded-full h-1.5 mt-2.5 overflow-hidden border border-slate-800">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    congestionIndex >= 75 ? 'bg-red-500' : congestionIndex >= 40 ? 'bg-amber-500' : 'bg-emerald-500'
                  }`}
                  style={{ width: `${congestionIndex}%` }}
                ></div>
              </div>
            </div>

            {/* 2. Average Velocity */}
            <div className="glass-panel p-4 rounded-2xl border border-slate-800 hover:border-slate-700 transition-all">
              <div className="flex items-center justify-between text-xs text-slate-400 font-semibold">
                <span className="uppercase tracking-wider">Average Speed</span>
                <Activity className="w-4 h-4 text-cyan-400" />
              </div>
              <div className="mt-2 flex items-baseline justify-between">
                <span className="text-3xl font-black font-mono text-cyan-400">
                  {avgSpeed} <span className="text-sm font-sans font-medium text-slate-400">km/h</span>
                </span>
                <span className="text-[11px] text-slate-400 font-mono">
                  Target: 55 km/h
                </span>
              </div>
              <p className="text-[11px] text-slate-400 mt-1.5">
                Calculated across arterial corridors & flyovers.
              </p>
            </div>

            {/* 3. Active Vehicle Count */}
            <div className="glass-panel p-4 rounded-2xl border border-slate-800 hover:border-slate-700 transition-all">
              <div className="flex items-center justify-between text-xs text-slate-400 font-semibold">
                <span className="uppercase tracking-wider">Active Vehicles</span>
                <Zap className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="mt-2 flex items-baseline justify-between">
                <span className="text-2xl font-black font-mono text-white">
                  {totalVehicles.toLocaleString()}
                </span>
                <span className="text-[11px] text-emerald-400 font-medium">
                  Active in Grid
                </span>
              </div>
              <p className="text-[11px] text-slate-400 mt-1.5">
                Delay Factor: <strong className="text-amber-400 font-mono">{commuteDelay}</strong> average
              </p>
            </div>

            {/* 4. Monitored Road Corridors Breakdown */}
            <div className="glass-panel p-4 rounded-2xl border border-slate-800 hover:border-slate-700 transition-all space-y-2.5">
              <div className="flex items-center justify-between text-xs text-slate-400 font-semibold border-b border-slate-800 pb-2">
                <span className="uppercase tracking-wider">Monitored Corridors</span>
                <span className="font-mono text-slate-300">{roadSegments.length} Active</span>
              </div>

              <div className="space-y-2 max-h-[160px] overflow-y-auto pr-0.5">
                {roadSegments.map((seg) => (
                  <div
                    key={seg.id}
                    className="p-2 rounded-xl bg-slate-900/80 border border-slate-800/80 flex items-center justify-between text-xs"
                  >
                    <div className="truncate max-w-[170px]">
                      <span className="font-semibold text-slate-200 block truncate">{seg.name}</span>
                      <span className="text-[10px] text-slate-400 font-mono">{seg.currentSpeed} km/h • {seg.distanceKm} km</span>
                    </div>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${getSegmentColor(seg.status)} shrink-0 font-mono`}>
                      {seg.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* 5. Public Transit Fleet Status (Delhi OTD GTFS) */}
            <div className="glass-panel p-3.5 rounded-2xl border border-slate-800 hover:border-slate-700 transition-all">
              <div className="flex items-center justify-between text-xs text-slate-400 font-semibold">
                <span className="uppercase tracking-wider">Public Transit Fleet</span>
                <Bus className="w-4 h-4 text-blue-400" />
              </div>
              <div className="mt-1.5 flex items-baseline justify-between">
                <span className="text-xl font-bold font-mono text-blue-400">
                  {(transit.buses?.length || 0) + (transit.metros?.length || 0)} Real Lines
                </span>
                <span className="text-[11px] text-emerald-400 font-bold font-mono">
                  88% On-Time
                </span>
              </div>
              <div className="mt-1 flex items-center justify-between text-[11px] text-slate-400">
                <span>Source: Official Delhi OTD GTFS</span>
                <button
                  onClick={() => onNavigate('transit')}
                  className="text-cyan-400 hover:underline text-[10px] font-semibold"
                >
                  View Lines &rarr;
                </button>
              </div>
            </div>

            {/* 6. Smart Parking Vacancy */}
            <div className="glass-panel p-3.5 rounded-2xl border border-slate-800 hover:border-slate-700 transition-all">
              <div className="flex items-center justify-between text-xs text-slate-400 font-semibold">
                <span className="uppercase tracking-wider">Smart Parking</span>
                <SquareParking className="w-4 h-4 text-purple-400" />
              </div>
              <div className="mt-1.5 flex items-baseline justify-between">
                <span className="text-xl font-bold font-mono text-purple-300">
                  {availableParkingSpots} <span className="text-xs font-normal text-slate-400">/ {totalParkingSpots}</span>
                </span>
                <span className="text-[11px] text-slate-300 font-mono">
                  {parkingVacancyPct}% Vacant
                </span>
              </div>
              <div className="mt-1 flex items-center justify-between text-[11px] text-slate-400">
                <span>Multi-deck garages</span>
                <button
                  onClick={() => onNavigate('parking')}
                  className="text-cyan-400 hover:underline text-[10px] font-semibold"
                >
                  Reserve Slot &rarr;
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
