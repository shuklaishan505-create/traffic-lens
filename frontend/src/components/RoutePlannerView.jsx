import React, { useState, useEffect } from 'react';
import {
  Navigation,
  Car,
  Bike,
  Bus,
  Train,
  Footprints,
  Layers,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Leaf,
  Coins,
  Clock,
  CarFront,
  HelpCircle,
  CheckCircle2,
  Sliders,
  MapPin
} from 'lucide-react';
import CityMap from './CityMap';

export default function RoutePlannerView({
  cityHubs,
  cityState,
  onSelectRouteForMap
}) {
  const [origin, setOrigin] = useState('hub_central');
  const [destination, setDestination] = useState('hub_techpark');
  const [mode, setMode] = useState('all');
  const [routePlan, setRoutePlan] = useState(null);
  const [loading, setLoading] = useState(false);
  const [selectedRoute, setSelectedRoute] = useState(null);
  const [showFormulaModal, setShowFormulaModal] = useState(false);

  const fetchRoutes = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/routes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ origin, destination, mode })
      });
      const data = await response.json();
      if (data.success) {
        setRoutePlan(data);
        const rec = data.recommendedRoute || data.routes[0];
        setSelectedRoute(rec);
        if (onSelectRouteForMap) onSelectRouteForMap(rec);
      }
    } catch (err) {
      console.error('Failed to fetch routes', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoutes();
  }, [origin, destination, mode, cityState?.activeScenario]);

  const transportModes = [
    { id: 'all', label: 'All Modes', icon: Sliders },
    { id: 'multi_modal', label: 'Multi-Modal', icon: Layers },
    { id: 'car', label: 'Private Car', icon: Car },
    { id: 'bike', label: 'Eco E-Bike', icon: Bike },
    { id: 'bus', label: 'Electric Bus', icon: Bus },
    { id: 'metro', label: 'Metro Rail', icon: Train },
    { id: 'walking', label: 'Walking', icon: Footprints }
  ];

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="glass-panel p-5 rounded-2xl border border-slate-800 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2">
              <Navigation className="w-6 h-6 text-cyan-400" />
              Smart Multi-Criteria Route Recommendation Engine
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Selects the optimal journey balancing travel time, traffic impedance, carbon footprint, and financial cost.
            </p>
          </div>

          <button
            onClick={() => setShowFormulaModal(true)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-cyan-400 border border-slate-700 text-xs font-semibold self-start md:self-auto"
          >
            <HelpCircle className="w-4 h-4" />
            Scoring Formula Breakdown
          </button>
        </div>

        {/* Origin / Destination / Mode Selectors */}
        <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Origin */}
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-emerald-400" /> Starting Location (Origin)
            </label>
            <select
              value={origin}
              onChange={(e) => setOrigin(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 text-slate-100 rounded-xl px-3 py-2.5 text-xs font-medium focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500"
            >
              {cityHubs?.map((hub) => (
                <option key={hub.id} value={hub.id}>
                  {hub.name} ({hub.zone} Zone)
                </option>
              ))}
            </select>
          </div>

          {/* Destination */}
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-red-400" /> Destination
            </label>
            <select
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 text-slate-100 rounded-xl px-3 py-2.5 text-xs font-medium focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500"
            >
              {cityHubs?.map((hub) => (
                <option key={hub.id} value={hub.id} disabled={hub.id === origin}>
                  {hub.name} ({hub.zone} Zone)
                </option>
              ))}
            </select>
          </div>

          {/* Quick Swap / Recalculate */}
          <div className="flex items-end gap-2">
            <button
              onClick={() => {
                const temp = origin;
                setOrigin(destination);
                setDestination(temp);
              }}
              className="px-3 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 text-xs font-bold transition-all"
              title="Swap Origin and Destination"
            >
              ⇄ Swap
            </button>
            <button
              onClick={fetchRoutes}
              disabled={loading}
              className="flex-1 px-4 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs shadow-lg shadow-cyan-500/20 transition-all flex items-center justify-center gap-2"
            >
              <Sparkles className="w-4 h-4" />
              {loading ? 'Evaluating...' : 'Recalculate Routes'}
            </button>
          </div>
        </div>

        {/* Transport Mode Chips */}
        <div className="mt-4 pt-4 border-t border-slate-800">
          <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
            Filter by Transport Mode:
          </label>
          <div className="flex flex-wrap gap-2">
            {transportModes.map((m) => {
              const Icon = m.icon;
              const isSelected = mode === m.id;
              return (
                <button
                  key={m.id}
                  onClick={() => setMode(m.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                    isSelected
                      ? 'bg-cyan-500/20 border-cyan-500 text-cyan-300 shadow-sm shadow-cyan-500/20'
                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white hover:border-slate-700'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {m.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Recommended Route Spotlight Card */}
      {routePlan?.recommendedRoute && (
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-950/70 via-slate-900 to-slate-950 border-2 border-emerald-500/60 p-5 sm:p-6 shadow-2xl">
          <div className="absolute top-0 right-0 bg-emerald-500 text-slate-950 font-extrabold text-[11px] uppercase tracking-widest px-4 py-1 rounded-bl-xl flex items-center gap-1 shadow-md">
            <ShieldCheck className="w-3.5 h-3.5" />
            ⭐ Recommended Route (AI Choice)
          </div>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mt-2">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/40">
                  {routePlan.recommendedRoute.routeKey}
                </span>
                <h2 className="text-xl sm:text-2xl font-black text-white">
                  {routePlan.recommendedRoute.name}
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-emerald-300/90 mt-2 font-medium max-w-2xl leading-relaxed">
                💡 {routePlan.recommendedRoute.recommendationRationale}
              </p>
            </div>

            {/* Smart Score Pill */}
            <div className="flex flex-col items-center justify-center p-4 rounded-2xl bg-slate-900/90 border border-emerald-500/40 text-center min-w-[140px] shadow-lg">
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Smart Score</span>
              <span className="text-4xl font-black font-mono text-emerald-400 glow-text-green">
                {routePlan.recommendedRoute.smartScore}/100
              </span>
              <span className="text-[10px] text-emerald-300 mt-0.5">Top Composite Utility</span>
            </div>
          </div>

          {/* Metric Comparison Badges */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mt-5 pt-4 border-t border-emerald-500/20">
            <div className="bg-slate-900/70 p-2.5 rounded-xl border border-slate-800">
              <div className="flex items-center gap-1 text-[11px] text-slate-400">
                <Clock className="w-3.5 h-3.5 text-cyan-400" /> Travel Time
              </div>
              <p className="text-base font-bold font-mono text-white mt-1">
                {routePlan.recommendedRoute.durationMinutes} mins
              </p>
            </div>

            <div className="bg-slate-900/70 p-2.5 rounded-xl border border-slate-800">
              <div className="flex items-center gap-1 text-[11px] text-slate-400">
                <CarFront className="w-3.5 h-3.5 text-amber-400" /> Traffic Level
              </div>
              <p className="text-base font-bold text-white mt-1">
                {routePlan.recommendedRoute.trafficLevel}
              </p>
            </div>

            <div className="bg-slate-900/70 p-2.5 rounded-xl border border-slate-800">
              <div className="flex items-center gap-1 text-[11px] text-slate-400">
                <Leaf className="w-3.5 h-3.5 text-emerald-400" /> CO₂ Emission
              </div>
              <p className="text-base font-bold font-mono text-emerald-400 mt-1">
                {routePlan.recommendedRoute.co2Kg} kg
              </p>
            </div>

            <div className="bg-slate-900/70 p-2.5 rounded-xl border border-slate-800">
              <div className="flex items-center gap-1 text-[11px] text-slate-400">
                <Coins className="w-3.5 h-3.5 text-purple-400" /> Estimated Cost
              </div>
              <p className="text-base font-bold font-mono text-purple-300 mt-1">
                ₹{routePlan.recommendedRoute.costINR}
              </p>
            </div>

            <div className="bg-slate-900/70 p-2.5 rounded-xl border border-slate-800 col-span-2 sm:col-span-1">
              <div className="flex items-center gap-1 text-[11px] text-slate-400">
                <Navigation className="w-3.5 h-3.5 text-blue-400" /> Distance
              </div>
              <p className="text-base font-bold font-mono text-white mt-1">
                {routePlan.recommendedRoute.distanceKm} km
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Route Alternatives List & Map View */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left 7 cols: All Alternative Route Cards */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <span>All Evaluated Route Alternatives</span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 font-mono">
                {routePlan?.routes?.length || 0} Options
              </span>
            </h3>
            <span className="text-xs text-slate-400">Sorted by Smart Score (Highest First)</span>
          </div>

          <div className="space-y-3">
            {routePlan?.routes?.map((route) => {
              const isSelected = selectedRoute?.id === route.id;
              return (
                <div
                  key={route.id}
                  onClick={() => {
                    setSelectedRoute(route);
                    if (onSelectRouteForMap) onSelectRouteForMap(route);
                  }}
                  className={`cursor-pointer p-4 rounded-2xl border transition-all ${
                    route.isRecommended
                      ? 'bg-slate-900/90 border-emerald-500/50 shadow-lg shadow-emerald-500/10'
                      : isSelected
                      ? 'bg-slate-900 border-cyan-500/60 shadow-lg shadow-cyan-500/10'
                      : 'glass-panel border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                          {route.routeKey}
                        </span>
                        <h4 className="text-sm font-bold text-white">{route.name}</h4>
                        {route.isRecommended && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                            Recommended
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-400 mt-1">
                        Mode: <span className="text-slate-200 font-medium">{route.modeLabel}</span> • Distance: <span className="text-slate-200 font-mono">{route.distanceKm} km</span>
                      </p>
                    </div>

                    {/* Score badge */}
                    <div className="text-right">
                      <div className="flex items-baseline gap-1">
                        <span className="text-xs text-slate-400">Score:</span>
                        <span className={`text-xl font-black font-mono ${
                          route.smartScore >= 80 ? 'text-emerald-400' :
                          route.smartScore >= 65 ? 'text-cyan-400' : 'text-amber-400'
                        }`}>
                          {route.smartScore}
                        </span>
                        <span className="text-[10px] text-slate-500">/100</span>
                      </div>
                    </div>
                  </div>

                  {/* 4 Core Metrics Grid */}
                  <div className="grid grid-cols-4 gap-2 mt-3 pt-3 border-t border-slate-800/80 text-xs">
                    <div>
                      <span className="text-[10px] text-slate-400 block">Time</span>
                      <strong className="text-white font-mono">{route.durationMinutes} min</strong>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block">Traffic</span>
                      <strong className={route.trafficLevel === 'Heavy' ? 'text-red-400' : route.trafficLevel === 'Moderate' ? 'text-amber-400' : 'text-emerald-400'}>
                        {route.trafficLevel}
                      </strong>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block">CO₂</span>
                      <strong className="text-emerald-400 font-mono">{route.co2Kg} kg</strong>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block">Cost</span>
                      <strong className="text-purple-300 font-mono">₹{route.costINR}</strong>
                    </div>
                  </div>

                  {/* Normalized Penalty Breakdown */}
                  <div className="mt-2.5 pt-2 border-t border-slate-800/50 flex flex-wrap items-center justify-between text-[10px] text-slate-400 gap-1">
                    <span>Penalty Breakdown:</span>
                    <span>Time (40%): <strong className="text-slate-300 font-mono">{route.scoreBreakdown?.timeContribution}</strong></span>
                    <span>Traffic (25%): <strong className="text-slate-300 font-mono">{route.scoreBreakdown?.trafficContribution}</strong></span>
                    <span>CO₂ (20%): <strong className="text-slate-300 font-mono">{route.scoreBreakdown?.co2Contribution}</strong></span>
                    <span>Cost (15%): <strong className="text-slate-300 font-mono">{route.scoreBreakdown?.costContribution}</strong></span>
                  </div>

                  {/* Tags */}
                  <div className="mt-2 flex flex-wrap gap-1">
                    {route.tags?.map((t, idx) => (
                      <span key={idx} className="text-[10px] px-2 py-0.5 rounded bg-slate-800/80 text-slate-400">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right 5 cols: Route Map & Turn Breakdown */}
        <div className="lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <MapPin className="w-4 h-4 text-cyan-400" />
              Route Visualizer ({selectedRoute?.name || 'Selected Route'})
            </h3>
          </div>

          <CityMap
            cityState={cityState}
            selectedRoute={selectedRoute}
            height="380px"
          />

          {/* Route Segment Itinerary */}
          {selectedRoute?.segments && (
            <div className="glass-panel p-4 rounded-2xl border border-slate-800">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
                Journey Segment Timeline
              </h4>
              <div className="space-y-3 relative before:absolute before:left-3 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-700">
                {selectedRoute.segments.map((seg, idx) => (
                  <div key={idx} className="flex items-start gap-3 relative pl-6">
                    <span className="absolute left-1.5 top-1.5 w-3 h-3 rounded-full bg-cyan-500 border-2 border-slate-900"></span>
                    <div className="flex-1 text-xs">
                      <div className="flex justify-between items-center">
                        <span className="font-bold text-white capitalize">{seg.mode} Leg</span>
                        <span className="text-slate-400 font-mono">{seg.durationMinutes} mins • {seg.distanceKm} km</span>
                      </div>
                      <p className="text-slate-300 mt-0.5">{seg.from} &rarr; {seg.to}</p>
                      {seg.desc && <p className="text-[11px] text-cyan-400/80 mt-0.5">{seg.desc}</p>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Formula Modal */}
      {showFormulaModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="glass-panel max-w-xl w-full p-6 rounded-2xl border border-cyan-500/40 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-lg font-black text-white flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-cyan-400" />
                Smart Transportation Score Algorithm
              </h3>
              <button
                onClick={() => setShowFormulaModal(false)}
                className="text-slate-400 hover:text-white text-lg font-bold"
              >
                ✕
              </button>
            </div>

            <div className="p-4 rounded-xl bg-slate-900 font-mono text-xs text-cyan-300 border border-slate-800 leading-relaxed">
              Smart Score = 100 - (
              <br />&nbsp;&nbsp;0.40 × normalizedTime +
              <br />&nbsp;&nbsp;0.25 × normalizedTraffic +
              <br />&nbsp;&nbsp;0.20 × normalizedCO2 +
              <br />&nbsp;&nbsp;0.15 × normalizedCost
              <br />)
            </div>

            <div className="space-y-2 text-xs text-slate-300">
              <h4 className="font-bold text-white">Normalization Logic (0–100 Penalty Scale):</h4>
              <ul className="list-disc pl-4 space-y-1 text-slate-400">
                <li><strong className="text-slate-200">Travel Time (40%):</strong> Normalized minutes per km scaled against optimal transit speeds (0.8 min/km ≈ 0 penalty; 4.5+ min/km ≈ 100 penalty).</li>
                <li><strong className="text-slate-200">Traffic Congestion (25%):</strong> Direct road congestion index mapping (0 = Free Flow, 100 = Gridlock).</li>
                <li><strong className="text-slate-200">CO₂ Emission (20%):</strong> Carbon intensity scaled from 0g/km (Walking/Bike) up to 220g/km (Solo ICE Car).</li>
                <li><strong className="text-slate-200">Financial Cost (15%):</strong> Journey expense scaled from ₹0 (Walking/Bike) to ₹14/km (Fuel + Toll + Parking).</li>
              </ul>
              <p className="text-emerald-400 font-medium pt-2">
                ✅ Subtracting the weighted penalty from 100 produces an intuitive 0–100 score where 100 is an optimal, zero-emission, free, rapid commute.
              </p>
            </div>

            <button
              onClick={() => setShowFormulaModal(false)}
              className="w-full py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
