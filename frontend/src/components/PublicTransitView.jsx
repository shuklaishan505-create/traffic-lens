import React, { useState, useEffect } from 'react';
import {
  Bus,
  Train,
  Clock,
  Users,
  Zap,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Filter,
  Search,
  BatteryCharging,
  MapPin,
  Compass,
  ExternalLink,
  ShieldCheck,
  Info,
  Calendar,
  Layers,
  Sparkles
} from 'lucide-react';
import {
  fetchGTFSRoutes,
  fetchGTFSStops,
  fetchGTFSRouteDetails,
  fetchGTFSStopDetails,
  searchGTFS,
  fetchUpcomingServices
} from '../services/api';

export default function PublicTransitView({ cityState }) {
  const [activeTab, setActiveTab] = useState('routes'); // 'routes', 'stops', 'search'
  const [searchQuery, setSearchQuery] = useState('');
  const [routes, setRoutes] = useState([]);
  const [stops, setStops] = useState([]);
  const [selectedRouteId, setSelectedRouteId] = useState(null);
  const [selectedRouteDetails, setSelectedRouteDetails] = useState(null);
  const [selectedStopId, setSelectedStopId] = useState(null);
  const [selectedStopDetails, setSelectedStopDetails] = useState(null);
  const [upcomingServices, setUpcomingServices] = useState([]);
  const [searchResults, setSearchResults] = useState(null);
  const [loading, setLoading] = useState(false);

  // Load GTFS Routes and Stops on mount
  useEffect(() => {
    const loadInitialGTFS = async () => {
      setLoading(true);
      try {
        const [routesRes, stopsRes] = await Promise.all([
          fetchGTFSRoutes(),
          fetchGTFSStops()
        ]);
        if (routesRes.success) setRoutes(routesRes.routes);
        if (stopsRes.success) setStops(stopsRes.stops);
      } catch (err) {
        console.error('Error loading GTFS datasets', err);
      } finally {
        setLoading(false);
      }
    };
    loadInitialGTFS();
  }, []);

  // Handle Route Selection
  const handleSelectRoute = async (routeId) => {
    setSelectedRouteId(routeId);
    try {
      const res = await fetchGTFSRouteDetails(routeId);
      if (res.success) {
        setSelectedRouteDetails(res.route);
      }
    } catch (err) {
      console.error('Error fetching route details', err);
    }
  };

  // Handle Stop Selection
  const handleSelectStop = async (stopId) => {
    setSelectedStopId(stopId);
    try {
      const [stopRes, upcomingRes] = await Promise.all([
        fetchGTFSStopDetails(stopId),
        fetchUpcomingServices(stopId)
      ]);
      if (stopRes.success) setSelectedStopDetails(stopRes.stop);
      if (upcomingRes.success) setUpcomingServices(upcomingRes.services);
    } catch (err) {
      console.error('Error fetching stop details', err);
    }
  };

  // Handle Search Input
  useEffect(() => {
    if (!searchQuery || searchQuery.trim().length === 0) {
      setSearchResults(null);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await searchGTFS(searchQuery);
        if (res.success) {
          setSearchResults(res);
        }
      } catch (e) {
        // quiet catch
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  return (
    <div className="space-y-6">
      {/* Official Delhi OTD Attribution Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-blue-950/60 to-slate-900 p-5 rounded-2xl border border-blue-500/30 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider bg-emerald-500/20 text-emerald-400 border border-emerald-500/40">
                OFFICIAL SOURCE: DELHI OTD GTFS
              </span>
              <h1 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2">
                <Bus className="w-6 h-6 text-cyan-400" />
                Delhi Public Transit Matrix (DTC / DIMTS / DMRC)
              </h1>
            </div>
            <p className="text-xs sm:text-sm text-slate-300 mt-1">
              Integrated with the official <strong>Delhi Open Transit Data (OTD)</strong> GTFS repository.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <a
              href="https://otd.delhi.gov.in/"
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-400 border border-slate-700 text-xs font-semibold transition-all"
            >
              <span>otd.delhi.gov.in</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* Real vs Simulated Clarification Notice */}
        <div className="mt-4 pt-3 border-t border-slate-800/80 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="bg-slate-950/60 p-2.5 rounded-xl border border-emerald-500/20 flex items-start gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 mt-1.5 shrink-0"></span>
            <div>
              <strong className="text-emerald-300 font-bold block">REAL GTFS DATA:</strong>
              <span className="text-slate-400 text-[11px]">
                Bus/Metro routes, stop names, exact GPS coordinates, trip sequences, and scheduled timetables.
              </span>
            </div>
          </div>

          <div className="bg-slate-950/60 p-2.5 rounded-xl border border-amber-500/20 flex items-start gap-2">
            <span className="w-2 h-2 rounded-full bg-amber-400 mt-1.5 shrink-0"></span>
            <div>
              <strong className="text-amber-300 font-bold block">SIMULATED DATA (No Paid API Required):</strong>
              <span className="text-slate-400 text-[11px]">
                Passenger crowd occupancy %, dynamic traffic delays, and simulated GPS movement.
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Search & Navigation Bar */}
      <div className="glass-panel p-4 rounded-2xl border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* View Tabs */}
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <button
            onClick={() => { setActiveTab('routes'); setSearchQuery(''); }}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'routes'
                ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
                : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
            }`}
          >
            🚌 Real Routes ({routes.length})
          </button>
          <button
            onClick={() => { setActiveTab('stops'); setSearchQuery(''); }}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'stops'
                ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
                : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
            }`}
          >
            📍 Real GTFS Stops ({stops.length})
          </button>
        </div>

        {/* Global Transit Search Bar */}
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search Route (e.g. 502, Blue Line) or Stop (e.g. Kashmere Gate)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 text-slate-100 rounded-xl pl-10 pr-4 py-2.5 text-xs font-medium focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500"
          />
        </div>
      </div>

      {/* Search Results Display if Query Entered */}
      {searchQuery && searchResults && (
        <div className="glass-panel p-5 rounded-2xl border border-cyan-500/40 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Search className="w-4 h-4 text-cyan-400" />
              Search Results for "{searchQuery}"
            </h3>
            <span className="text-xs text-slate-400">
              Found {searchResults.totalRoutesFound} Routes • {searchResults.totalStopsFound} Stops
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Matching Routes */}
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase text-slate-400 block">Matching Routes:</span>
              {searchResults.routes.length > 0 ? (
                searchResults.routes.map(r => (
                  <div
                    key={r.route_id}
                    onClick={() => handleSelectRoute(r.route_id)}
                    className="p-3 rounded-xl bg-slate-900 border border-slate-800 hover:border-cyan-500/50 cursor-pointer flex items-center justify-between text-xs"
                  >
                    <div>
                      <span className="font-bold text-cyan-400">{r.route_short_name}</span>
                      <p className="text-slate-300 text-[11px] truncate max-w-xs">{r.route_long_name}</p>
                    </div>
                    <span className="text-[10px] text-slate-500 uppercase">{r.agency_name}</span>
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-500 italic">No matching routes.</p>
              )}
            </div>

            {/* Matching Stops */}
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase text-slate-400 block">Matching Stops:</span>
              {searchResults.stops.length > 0 ? (
                searchResults.stops.map(s => (
                  <div
                    key={s.stop_id}
                    onClick={() => handleSelectStop(s.stop_id)}
                    className="p-3 rounded-xl bg-slate-900 border border-slate-800 hover:border-emerald-500/50 cursor-pointer flex items-center justify-between text-xs"
                  >
                    <div>
                      <span className="font-bold text-emerald-400">{s.stop_name}</span>
                      <p className="text-slate-400 text-[10px]">Zone: {s.zone_id} • Lat: {s.stop_lat}, Lon: {s.stop_lon}</p>
                    </div>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-mono">
                      {s.routesCount || 0} Routes
                    </span>
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-500 italic">No matching stops.</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Main Content: Routes Tab */}
      {activeTab === 'routes' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left 6 cols: Routes List */}
          <div className="lg:col-span-6 space-y-3">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <span>Official Delhi Transit Lines</span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 font-mono">
                {routes.length} Active Lines
              </span>
            </h2>

            <div className="space-y-3 max-h-[620px] overflow-y-auto pr-1">
              {routes.map((r) => {
                const isSelected = selectedRouteId === r.route_id;
                return (
                  <div
                    key={r.route_id}
                    onClick={() => handleSelectRoute(r.route_id)}
                    className={`cursor-pointer p-4 rounded-2xl border transition-all ${
                      isSelected
                        ? 'bg-slate-900 border-cyan-500/70 shadow-lg shadow-cyan-500/10'
                        : 'glass-panel border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span
                          className="w-10 h-10 rounded-xl font-mono font-black text-sm flex items-center justify-center border shadow-md shrink-0"
                          style={{
                            backgroundColor: `${r.route_color}20`,
                            color: r.route_color === '#0066CC' ? '#38bdf8' : r.route_color,
                            borderColor: `${r.route_color}40`
                          }}
                        >
                          {r.route_short_name}
                        </span>
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="text-sm font-bold text-white">{r.route_long_name}</h3>
                          </div>
                          <p className="text-xs text-slate-400 mt-0.5">
                            Agency: <strong className="text-slate-200">{r.agency_name}</strong> • Mode: <span className="text-cyan-400 font-semibold">{r.mode_label}</span>
                          </p>
                        </div>
                      </div>

                      <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-slate-800 text-slate-300">
                        {r.stopsCount} Stops
                      </span>
                    </div>

                    <div className="mt-3 pt-2.5 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400">
                      <span>Origin: <strong className="text-slate-200">{r.originStop}</strong></span>
                      <span>&rarr;</span>
                      <span>Dest: <strong className="text-slate-200">{r.destinationStop}</strong></span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right 6 cols: Selected Route Details & Stop Sequence */}
          <div className="lg:col-span-6 space-y-4">
            {selectedRouteDetails ? (
              <div className="glass-panel p-5 rounded-2xl border border-cyan-500/40 space-y-4 shadow-xl">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-400">
                      {selectedRouteDetails.agency_name} • {selectedRouteDetails.mode_label}
                    </span>
                    <h3 className="text-lg font-black text-white mt-0.5">
                      {selectedRouteDetails.route_short_name}: {selectedRouteDetails.route_long_name}
                    </h3>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 font-mono text-xs font-bold border border-emerald-500/40">
                    REAL GTFS
                  </span>
                </div>

                {/* Stop Sequence Itinerary */}
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-cyan-400" />
                    Ordered Stop Sequence ({selectedRouteDetails.stops?.length || 0} Stops):
                  </h4>

                  <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1 relative before:absolute before:left-3 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-700">
                    {selectedRouteDetails.stops?.map((stop, idx) => (
                      <div
                        key={stop.stop_id}
                        onClick={() => handleSelectStop(stop.stop_id)}
                        className="flex items-start gap-3 relative pl-6 cursor-pointer group"
                      >
                        <span className="absolute left-1.5 top-1.5 w-3 h-3 rounded-full bg-cyan-500 border-2 border-slate-900 group-hover:scale-125 transition-transform"></span>
                        <div className="flex-1 bg-slate-900/80 p-2.5 rounded-xl border border-slate-800 group-hover:border-cyan-500/50 text-xs">
                          <div className="flex justify-between items-center">
                            <span className="font-bold text-white group-hover:text-cyan-400 transition-colors">
                              {idx + 1}. {stop.stop_name}
                            </span>
                            <span className="text-[10px] font-mono text-slate-400">
                              Zone: {stop.zone_id}
                            </span>
                          </div>
                          <p className="text-[10px] text-slate-400 mt-0.5 font-mono">
                            GPS: {stop.stop_lat.toFixed(4)}, {stop.stop_lon.toFixed(4)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Operating Trips & Approximate Timetables */}
                {selectedRouteDetails.trips && selectedRouteDetails.trips.length > 0 && (
                  <div className="pt-3 border-t border-slate-800 text-xs space-y-2">
                    <h4 className="font-bold text-white flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-amber-400" />
                      Scheduled Trips & Timetables (Approximate Estimates):
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {selectedRouteDetails.trips.map(trip => (
                        <div key={trip.trip_id} className="bg-slate-900 p-2.5 rounded-xl border border-slate-800 text-[11px] space-y-1">
                          <div className="flex justify-between font-bold text-slate-200">
                            <span>{trip.trip_headsign}</span>
                            <span className="font-mono text-cyan-400">{trip.firstDeparture}</span>
                          </div>
                          <p className="text-[10px] text-slate-400">
                            Stops: {trip.stopCount} • Terminus Arrival: <span className="font-mono text-white">{trip.lastArrival}</span>
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="glass-panel p-8 rounded-2xl border border-slate-800 text-center space-y-3">
                <Compass className="w-10 h-10 text-cyan-400 mx-auto animate-spin" style={{ animationDuration: '15s' }} />
                <h3 className="text-base font-bold text-white">Select a Transit Route</h3>
                <p className="text-xs text-slate-400 max-w-sm mx-auto">
                  Click any official Delhi bus or metro line from the left list to inspect its ordered stops, coordinates, and scheduled timetables.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Main Content: Stops Tab */}
      {activeTab === 'stops' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left 6 cols: Stops List */}
          <div className="lg:col-span-6 space-y-3">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <span>Official Delhi GTFS Stops</span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 font-mono">
                {stops.length} Stops Indexed
              </span>
            </h2>

            <div className="space-y-2.5 max-h-[620px] overflow-y-auto pr-1">
              {stops.map((s) => {
                const isSelected = selectedStopId === s.stop_id;
                return (
                  <div
                    key={s.stop_id}
                    onClick={() => handleSelectStop(s.stop_id)}
                    className={`cursor-pointer p-3.5 rounded-2xl border transition-all ${
                      isSelected
                        ? 'bg-slate-900 border-emerald-500/70 shadow-lg shadow-emerald-500/10'
                        : 'glass-panel border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <MapPin className="w-4 h-4 text-emerald-400" />
                          <h3 className="text-sm font-bold text-white">{s.stop_name}</h3>
                        </div>
                        <p className="text-xs text-slate-400 mt-1 font-mono">
                          Lat: {s.stop_lat.toFixed(4)}, Lon: {s.stop_lon.toFixed(4)} • Zone: {s.zone_id}
                        </p>
                      </div>

                      <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-slate-800 text-emerald-300">
                        {s.routesCount} Lines
                      </span>
                    </div>

                    {/* Serving Routes preview */}
                    {s.servingRoutes && s.servingRoutes.length > 0 && (
                      <div className="mt-2.5 flex flex-wrap gap-1">
                        {s.servingRoutes.slice(0, 5).map((sr, idx) => (
                          <span key={idx} className="text-[10px] px-1.5 py-0.2 rounded bg-slate-800 text-cyan-300 font-mono">
                            {sr.short_name}
                          </span>
                        ))}
                        {s.servingRoutes.length > 5 && (
                          <span className="text-[10px] text-slate-500 font-mono">+{s.servingRoutes.length - 5} more</span>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right 6 cols: Selected Stop Details & Upcoming Services */}
          <div className="lg:col-span-6 space-y-4">
            {selectedStopDetails ? (
              <div className="glass-panel p-5 rounded-2xl border border-emerald-500/40 space-y-4 shadow-xl">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                      GTFS Stop ID: #{selectedStopDetails.stop_id}
                    </span>
                    <h3 className="text-lg font-black text-white mt-0.5">
                      {selectedStopDetails.stop_name}
                    </h3>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 font-mono text-xs font-bold border border-emerald-500/40">
                    REAL GTFS STOP
                  </span>
                </div>

                {/* Stop Metadata */}
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="bg-slate-900 p-3 rounded-xl border border-slate-800">
                    <span className="text-slate-400 text-[10px] uppercase font-bold block">GPS Latitude</span>
                    <strong className="text-white font-mono text-sm block mt-1">{selectedStopDetails.stop_lat}</strong>
                  </div>
                  <div className="bg-slate-900 p-3 rounded-xl border border-slate-800">
                    <span className="text-slate-400 text-[10px] uppercase font-bold block">GPS Longitude</span>
                    <strong className="text-white font-mono text-sm block mt-1">{selectedStopDetails.stop_lon}</strong>
                  </div>
                </div>

                {/* Upcoming Scheduled Services */}
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-cyan-400" />
                    Upcoming Scheduled Services (Approximate Timetable):
                  </h4>

                  <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
                    {upcomingServices.length > 0 ? (
                      upcomingServices.map((svc, idx) => (
                        <div key={idx} className="bg-slate-900/90 p-3 rounded-xl border border-slate-800 flex items-center justify-between text-xs">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-cyan-400 font-mono">{svc.route_number}</span>
                              <span className="text-slate-200 font-semibold">{svc.headsign}</span>
                            </div>
                            <p className="text-[10px] text-slate-400 mt-0.5">
                              Agency: {svc.agency} • Mode: {svc.mode}
                            </p>
                          </div>

                          <div className="text-right">
                            <span className="text-sm font-bold font-mono text-emerald-400">
                              {svc.scheduled_arrival}
                            </span>
                            <span className="text-[9px] text-slate-500 block">Approx. Schedule</span>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-slate-500 italic p-4 text-center">No scheduled services recorded for this stop.</p>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="glass-panel p-8 rounded-2xl border border-slate-800 text-center space-y-3">
                <MapPin className="w-10 h-10 text-emerald-400 mx-auto" />
                <h3 className="text-base font-bold text-white">Select a Stop</h3>
                <p className="text-xs text-slate-400 max-w-sm mx-auto">
                  Click any official Delhi bus terminal or metro station to view GPS coordinates, serving routes, and upcoming scheduled services.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
