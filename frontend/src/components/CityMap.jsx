import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, CircleMarker, useMap } from 'react-leaflet';
import L from 'leaflet';
import {
  Bus,
  Layers,
  Wind,
  SquareParking,
  AlertTriangle,
  MapPin,
  Compass,
  Zap,
  Info
} from 'lucide-react';
import { fetchGTFSStops } from '../services/api';

function ChangeView({ center, zoom }) {
  const map = useMap();
  useEffect(() => {
    if (center) {
      map.setView(center, zoom);
    }
  }, [center, zoom, map]);
  return null;
}

const createIcon = (bgClass, borderClass, text, iconHtml) => {
  return L.divIcon({
    className: 'custom-leaflet-icon',
    html: `
      <div style="
        background: ${bgClass};
        border: 2px solid ${borderClass};
        border-radius: 50%;
        width: 32px;
        height: 32px;
        display: flex;
        align-items: center;
        justify-content: center;
        color: white;
        box-shadow: 0 0 12px ${borderClass};
        font-weight: bold;
        font-size: 11px;
      ">
        ${iconHtml || text}
      </div>
    `,
    iconSize: [32, 32],
    iconAnchor: [16, 16],
    popupAnchor: [0, -18]
  });
};

export default function CityMap({
  cityState,
  selectedRoute,
  onSelectParkingHub,
  height = '500px'
}) {
  const [layers, setLayers] = useState({
    traffic: true,
    gtfsStops: true,
    buses: true,
    metros: true,
    aqi: true,
    parking: true,
    incidents: true
  });

  const [gtfsStops, setGtfsStops] = useState([]);

  useEffect(() => {
    fetchGTFSStops().then(res => {
      if (res.success) setGtfsStops(res.stops);
    }).catch(() => {});
  }, []);

  const delhiCenter = [28.6139, 77.2197]; // Delhi Rajiv Chowk / Central Coordinate

  const toggleLayer = (layerKey) => {
    setLayers(prev => ({ ...prev, [layerKey]: !prev[layerKey] }));
  };

  const getTrafficColor = (status) => {
    if (status === 'Severe') return '#ef4444';
    if (status === 'Heavy') return '#f97316';
    if (status === 'Moderate') return '#eab308';
    return '#10b981';
  };

  return (
    <div className="relative w-full rounded-2xl overflow-hidden border border-slate-800 bg-slate-950 shadow-2xl">
      {/* Map Header */}
      <div className="absolute top-3 left-3 right-3 z-[1000] flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        <div className="pointer-events-auto bg-slate-900/90 backdrop-blur-md px-3 py-1.5 rounded-xl border border-slate-700/80 text-xs font-semibold text-cyan-300 flex items-center gap-2 shadow-lg">
          <Compass className="w-4 h-4 text-cyan-400 animate-spin" style={{ animationDuration: '10s' }} />
          <span>Delhi NCR Mobility GIS Network</span>
          <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-mono">
            Delhi OTD GTFS
          </span>
        </div>

        {/* Layer Filters */}
        <div className="pointer-events-auto flex flex-wrap items-center gap-1 bg-slate-900/90 backdrop-blur-md p-1 rounded-xl border border-slate-700/80 shadow-lg">
          <button
            onClick={() => toggleLayer('traffic')}
            className={`px-2 py-1 rounded-lg text-[11px] font-medium transition-all ${
              layers.traffic ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            🛣️ Traffic
          </button>
          <button
            onClick={() => toggleLayer('gtfsStops')}
            className={`px-2 py-1 rounded-lg text-[11px] font-medium transition-all ${
              layers.gtfsStops ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            📍 GTFS Stops
          </button>
          <button
            onClick={() => toggleLayer('buses')}
            className={`px-2 py-1 rounded-lg text-[11px] font-medium transition-all ${
              layers.buses ? 'bg-blue-500/20 text-blue-300 border border-blue-500/40' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            🚌 DTC Buses
          </button>
          <button
            onClick={() => toggleLayer('metros')}
            className={`px-2 py-1 rounded-lg text-[11px] font-medium transition-all ${
              layers.metros ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/40' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            🚇 DMRC Metro
          </button>
          <button
            onClick={() => toggleLayer('aqi')}
            className={`px-2 py-1 rounded-lg text-[11px] font-medium transition-all ${
              layers.aqi ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            🍃 AQI
          </button>
          <button
            onClick={() => toggleLayer('parking')}
            className={`px-2 py-1 rounded-lg text-[11px] font-medium transition-all ${
              layers.parking ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            🅿️ Parking
          </button>
          <button
            onClick={() => toggleLayer('incidents')}
            className={`px-2 py-1 rounded-lg text-[11px] font-medium transition-all ${
              layers.incidents ? 'bg-red-500/20 text-red-300 border border-red-500/40' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            ⚠️ Incidents
          </button>
        </div>
      </div>

      {/* Map Container */}
      <div style={{ height }}>
        <MapContainer
          center={delhiCenter}
          zoom={12}
          scrollWheelZoom={true}
          style={{ height: '100%', width: '100%' }}
        >
          <ChangeView center={selectedRoute?.coordinates?.[0] ? selectedRoute.coordinates[Math.floor(selectedRoute.coordinates.length / 2)] : delhiCenter} zoom={12} />
          
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {/* 1. Road Segments Traffic Lines */}
          {layers.traffic && cityState?.traffic?.roadSegments?.map((seg) => (
            <Polyline
              key={seg.id}
              positions={seg.pathCoordinates}
              pathOptions={{
                color: getTrafficColor(seg.status),
                weight: 6,
                opacity: 0.85,
                dashArray: seg.status === 'Severe' ? '6, 6' : undefined
              }}
            >
              <Popup>
                <div className="text-xs p-1">
                  <p className="font-bold text-slate-100">{seg.name}</p>
                  <p className="text-slate-300 mt-1">Status: <span className="font-bold" style={{ color: getTrafficColor(seg.status) }}>{seg.status} Congestion</span></p>
                  <p className="text-slate-400">Current Velocity: <span className="text-cyan-400 font-mono">{seg.currentSpeed} km/h</span></p>
                  <p className="text-slate-400">Congestion Index: <span className="text-amber-400 font-mono">{seg.congestionIndex}/100</span></p>
                </div>
              </Popup>
            </Polyline>
          ))}

          {/* 2. Real Delhi GTFS Bus & Metro Stops */}
          {layers.gtfsStops && gtfsStops.map((stop) => (
            <CircleMarker
              key={stop.stop_id}
              center={[stop.stop_lat, stop.stop_lon]}
              radius={5}
              pathOptions={{
                fillColor: '#06b6d4',
                fillOpacity: 0.8,
                color: '#ffffff',
                weight: 1.5
              }}
            >
              <Popup>
                <div className="text-xs p-1 space-y-1">
                  <div className="flex items-center justify-between border-b border-slate-700 pb-1">
                    <span className="font-bold text-cyan-300">{stop.stop_name}</span>
                  </div>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-mono font-bold block">
                    REAL DELHI GTFS STOP
                  </span>
                  <p className="text-slate-300 font-mono text-[10px]">
                    Lat: {stop.stop_lat}, Lon: {stop.stop_lon}
                  </p>
                  <p className="text-slate-400 text-[10px]">Zone: {stop.zone_id}</p>
                  {stop.servingRoutes && (
                    <p className="text-[10px] text-slate-300">Serving {stop.routesCount} Delhi transit lines</p>
                  )}
                </div>
              </Popup>
            </CircleMarker>
          ))}

          {/* 3. Public Transit Buses */}
          {layers.buses && cityState?.transit?.buses?.map((bus) => (
            <Marker
              key={bus.id}
              position={[bus.currentLocation.lat, bus.currentLocation.lng]}
              icon={createIcon('#1e3a8a', '#3b82f6', bus.routeNumber, `🚌`)}
            >
              <Popup>
                <div className="text-xs p-1 space-y-1">
                  <div className="flex items-center justify-between gap-2 border-b border-slate-700 pb-1">
                    <span className="font-extrabold text-blue-400">{bus.name}</span>
                    {bus.isElectric && (
                      <span className="px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-400 font-mono text-[10px]">
                        ⚡ 100% EV
                      </span>
                    )}
                  </div>
                  <p className="text-[10px] text-emerald-400 font-semibold">Route: Real Delhi OTD GTFS Line</p>
                  <p className="text-slate-300">Next Scheduled Stop: <span className="text-white font-semibold">{bus.nextStop}</span></p>
                  <p className="text-slate-300">Approx. Arrival ETA: <span className="text-cyan-400 font-bold font-mono">{bus.etaMins} mins</span></p>
                  <p className="text-slate-300">
                    Occupancy (Simulated): <span className="font-bold">{bus.occupancyPercent}% ({bus.crowdLevel})</span>
                  </p>
                  <div className="w-full bg-slate-800 rounded-full h-1.5">
                    <div
                      className={`h-1.5 rounded-full ${bus.occupancyPercent > 80 ? 'bg-red-500' : bus.occupancyPercent > 50 ? 'bg-amber-500' : 'bg-emerald-500'}`}
                      style={{ width: `${bus.occupancyPercent}%` }}
                    ></div>
                  </div>
                  <p className="text-[10px] text-slate-400 mt-1">Status: <span className={bus.status === 'On Time' ? 'text-emerald-400' : 'text-amber-400'}>{bus.status}</span></p>
                </div>
              </Popup>
            </Marker>
          ))}

          {/* 4. AQI Stations */}
          {layers.aqi && cityState?.aqi?.stations?.map((station) => (
            <CircleMarker
              key={station.id}
              center={[station.lat, station.lng]}
              radius={14}
              pathOptions={{
                fillColor: station.categoryColor,
                fillOpacity: 0.75,
                color: '#ffffff',
                weight: 2
              }}
            >
              <Popup>
                <div className="text-xs p-1 space-y-1">
                  <div className="flex items-center justify-between border-b border-slate-700 pb-1">
                    <span className="font-bold text-slate-100">{station.name}</span>
                    <span className="font-mono font-bold px-1.5 py-0.5 rounded text-slate-950" style={{ background: station.categoryColor }}>
                      AQI {station.aqi}
                    </span>
                  </div>
                  <p className="text-slate-300">Status: <span className="font-semibold" style={{ color: station.categoryColor }}>{station.status}</span></p>
                  <div className="grid grid-cols-2 gap-1 text-[10px] bg-slate-800 p-1.5 rounded mt-1">
                    <div>PM2.5: <span className="font-mono text-cyan-300">{station.pm25} µg/m³</span></div>
                    <div>PM10: <span className="font-mono text-cyan-300">{station.pm10} µg/m³</span></div>
                    <div>NO₂: <span className="font-mono text-cyan-300">{station.no2} ppb</span></div>
                    <div>CO₂: <span className="font-mono text-cyan-300">{station.co2} ppm</span></div>
                  </div>
                </div>
              </Popup>
            </CircleMarker>
          ))}

          {/* 5. Smart Parking Hubs */}
          {layers.parking && cityState?.parking?.map((park) => (
            <Marker
              key={park.id}
              position={[park.lat, park.lng]}
              icon={createIcon('#581c87', '#a855f7', 'P', `🅿️`)}
            >
              <Popup>
                <div className="text-xs p-1 space-y-1">
                  <div className="font-bold text-purple-300 border-b border-slate-700 pb-1">{park.name}</div>
                  <div className="flex justify-between items-center text-slate-300">
                    <span>Available Spaces:</span>
                    <span className="font-bold font-mono text-emerald-400 text-sm">{park.availableSpaces} / {park.totalSpaces}</span>
                  </div>
                  <p className="text-slate-400">Tariff: <span className="text-white font-semibold">₹{park.hourlyRateINR}/hr</span></p>
                  {onSelectParkingHub && (
                    <button
                      onClick={() => onSelectParkingHub(park.id)}
                      className="w-full mt-2 py-1 px-2 rounded bg-purple-600 hover:bg-purple-500 text-white font-bold text-[11px]"
                    >
                      Reserve Spot Pass
                    </button>
                  )}
                </div>
              </Popup>
            </Marker>
          ))}

          {/* 6. Road Hazards */}
          {layers.incidents && cityState?.incidents?.map((inc) => (
            <Marker
              key={inc.id}
              position={[inc.lat, inc.lng]}
              icon={createIcon('#7f1d1d', '#ef4444', '!', `⚠️`)}
            >
              <Popup>
                <div className="text-xs p-1 space-y-1 max-w-[220px]">
                  <div className="flex items-center gap-1 text-red-400 font-extrabold border-b border-slate-700 pb-1">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>{inc.title}</span>
                  </div>
                  <p className="text-slate-300 font-medium">{inc.location}</p>
                  <p className="text-amber-400">Expected Delay: +{inc.expectedDelayMins} mins</p>
                  <p className="text-[11px] text-slate-400 bg-slate-800 p-1.5 rounded">{inc.advisory}</p>
                </div>
              </Popup>
            </Marker>
          ))}

          {/* 7. Selected Route Polyline Overlay */}
          {selectedRoute?.coordinates && (
            <Polyline
              positions={selectedRoute.coordinates}
              pathOptions={{
                color: selectedRoute.mode === 'multi_modal' ? '#06b6d4' : selectedRoute.mode === 'bike' ? '#10b981' : '#f59e0b',
                weight: 7,
                opacity: 0.95,
                dashArray: selectedRoute.mode === 'multi_modal' ? '8, 6' : undefined
              }}
            >
              <Popup>
                <div className="text-xs p-1">
                  <span className="font-bold text-cyan-400">{selectedRoute.name}</span>
                  <p className="text-slate-200">Smart Score: <span className="font-bold text-emerald-400">{selectedRoute.smartScore}/100</span></p>
                  <p className="text-slate-300">Duration: {selectedRoute.durationMinutes} mins • Distance: {selectedRoute.distanceKm} km</p>
                </div>
              </Popup>
            </Polyline>
          )}
        </MapContainer>
      </div>
    </div>
  );
}
