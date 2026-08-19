import React, { useState } from 'react';
import {
  SquareParking,
  Zap,
  ShieldCheck,
  CheckCircle2,
  Clock,
  QrCode,
  Sparkles,
  MapPin,
  Coins,
  Car
} from 'lucide-react';
import { reserveParkingSpot } from '../services/api';

export default function SmartParkingView({ cityState, onTriggerSimulation }) {
  const parkingHubs = cityState?.parking || [];
  const [selectedHub, setSelectedHub] = useState(parkingHubs[0]?.id || 'park_techpark');
  const [reservationPass, setReservationPass] = useState(null);
  const [reserving, setReserving] = useState(false);

  const activeHub = parkingHubs.find(p => p.id === selectedHub) || parkingHubs[0];

  const handleReserve = async (hubId) => {
    setReserving(true);
    try {
      const res = await reserveParkingSpot(hubId || activeHub.id);
      if (res.success) {
        setReservationPass(res);
      }
    } catch (err) {
      console.error('Reservation error', err);
    } finally {
      setReserving(false);
    }
  };

  const totalSpots = parkingHubs.reduce((sum, p) => sum + p.totalSpaces, 0);
  const totalAvailable = parkingHubs.reduce((sum, p) => sum + p.availableSpaces, 0);
  const totalOccupied = totalSpots - totalAvailable;
  const totalEVAvailable = parkingHubs.reduce((sum, p) => sum + p.evChargersAvailable, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="glass-panel p-5 rounded-2xl border border-slate-800 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2">
              <SquareParking className="w-6 h-6 text-purple-400" />
              Smart IoT Parking Availability & Fast-Reserve Grid
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Eliminates urban block-circling delays by providing live bay sensors and automated reservation passes.
            </p>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-purple-300">
            <span className="w-2.5 h-2.5 rounded-full bg-purple-400 animate-pulse"></span>
            <span>Sensor Grid: <strong>{parkingHubs.length} Multi-Deck Garages</strong></span>
          </div>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="glass-panel p-4 rounded-2xl border border-slate-800">
          <span className="text-xs text-slate-400 font-semibold uppercase">Total City Capacity</span>
          <p className="text-2xl font-black font-mono text-white mt-1">{totalSpots} Bays</p>
          <span className="text-[10px] text-slate-500">Across 5 Smart Hubs</span>
        </div>

        <div className="glass-panel p-4 rounded-2xl border border-slate-800">
          <span className="text-xs text-slate-400 font-semibold uppercase">Available Open Spots</span>
          <p className="text-2xl font-black font-mono text-emerald-400 mt-1">{totalAvailable}</p>
          <span className="text-[10px] text-emerald-300">Ready for instant entry</span>
        </div>

        <div className="glass-panel p-4 rounded-2xl border border-slate-800">
          <span className="text-xs text-slate-400 font-semibold uppercase">Occupied Spots</span>
          <p className="text-2xl font-black font-mono text-amber-400 mt-1">{totalOccupied}</p>
          <span className="text-[10px] text-slate-500">{Math.round((totalOccupied / totalSpots) * 100)}% City Occupancy</span>
        </div>

        <div className="glass-panel p-4 rounded-2xl border border-slate-800">
          <span className="text-xs text-slate-400 font-semibold uppercase">Open EV Chargers</span>
          <p className="text-2xl font-black font-mono text-cyan-400 mt-1">{totalEVAvailable}</p>
          <span className="text-[10px] text-cyan-300">⚡ 50kW+ Fast DC Charging</span>
        </div>
      </div>

      {/* Main Parking Hub Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left 7 cols: Garage List */}
        <div className="lg:col-span-7 space-y-3">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <span>City Parking Hubs</span>
            <span className="text-xs text-slate-400">Click a hub to inspect or reserve</span>
          </h2>

          <div className="space-y-3">
            {parkingHubs.map((hub) => {
              const isSelected = selectedHub === hub.id;
              const occupancyPct = Math.round((hub.occupiedSpaces / hub.totalSpaces) * 100);
              return (
                <div
                  key={hub.id}
                  onClick={() => setSelectedHub(hub.id)}
                  className={`cursor-pointer p-4 rounded-2xl border transition-all ${
                    isSelected
                      ? 'bg-slate-900 border-purple-500/60 shadow-xl shadow-purple-500/10'
                      : 'glass-panel border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="p-1.5 rounded-lg bg-purple-500/10 text-purple-400 font-black text-xs">
                          🅿️
                        </span>
                        <h3 className="text-sm font-bold text-white">{hub.name}</h3>
                      </div>
                      <p className="text-xs text-slate-400 mt-1 flex items-center gap-2">
                        <span>Tariff: <strong className="text-white font-mono">₹{hub.hourlyRateINR}/hr</strong></span>
                        <span>•</span>
                        <span>EV Bays: <strong className="text-cyan-400 font-mono">{hub.evChargersAvailable} open</strong></span>
                      </p>
                    </div>

                    <div className="text-right">
                      <span className="text-lg font-black font-mono text-emerald-400">
                        {hub.availableSpaces}
                      </span>
                      <span className="text-xs text-slate-400 block">spots free</span>
                    </div>
                  </div>

                  {/* Occupancy bar */}
                  <div className="mt-3 space-y-1">
                    <div className="flex justify-between text-[11px] text-slate-400">
                      <span>Occupancy: {occupancyPct}%</span>
                      <span>{hub.occupiedSpaces} / {hub.totalSpaces} occupied</span>
                    </div>
                    <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
                      <div
                        className={`h-2 rounded-full transition-all ${
                          occupancyPct > 85 ? 'bg-red-500' : occupancyPct > 60 ? 'bg-amber-500' : 'bg-emerald-500'
                        }`}
                        style={{ width: `${occupancyPct}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right 5 cols: Selected Garage Detail & Reservation Engine */}
        <div className="lg:col-span-5 space-y-4">
          {activeHub && (
            <div className="glass-panel p-5 rounded-2xl border border-purple-500/40 space-y-4 shadow-xl">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-purple-400">Selected Parking Hub</span>
                  <h3 className="text-base font-bold text-white">{activeHub.name}</h3>
                </div>
                <span className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-xs font-mono text-emerald-400 font-bold">
                  {activeHub.status}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="bg-slate-900 p-3 rounded-xl border border-slate-800">
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Available Normal Bays</span>
                  <span className="text-2xl font-black font-mono text-emerald-400 mt-1 block">
                    {activeHub.availableSpaces}
                  </span>
                </div>
                <div className="bg-slate-900 p-3 rounded-xl border border-slate-800">
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Available EV Bays</span>
                  <span className="text-2xl font-black font-mono text-cyan-400 mt-1 block">
                    {activeHub.evChargersAvailable}
                  </span>
                </div>
              </div>

              <div className="space-y-2 text-xs text-slate-300 bg-slate-900/60 p-3.5 rounded-xl border border-slate-800">
                <div className="flex justify-between">
                  <span className="text-slate-400">Hourly Tariff:</span>
                  <span className="font-bold text-white font-mono">₹{activeHub.hourlyRateINR} / hour</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Security / Access:</span>
                  <span className="text-slate-200">{activeHub.securityLevel}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Entry Guarantee:</span>
                  <span className="text-emerald-400 font-semibold">15-Min Spot Hold Guarantee</span>
                </div>
              </div>

              <button
                onClick={() => handleReserve(activeHub.id)}
                disabled={reserving || activeHub.availableSpaces <= 0}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-xs shadow-lg shadow-purple-500/20 transition-all flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-[0.98]"
              >
                <QrCode className="w-4 h-4" />
                {reserving ? 'Generating Spot Pass...' : 'Reserve Spot Now (Simulation Pass)'}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Digital Parking Pass Modal */}
      {reservationPass && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="glass-panel max-w-md w-full p-6 rounded-3xl border-2 border-purple-500/60 shadow-2xl space-y-4 text-center">
            <div className="flex items-center justify-center w-12 h-12 rounded-full bg-emerald-500/20 text-emerald-400 mx-auto border border-emerald-500/40">
              <CheckCircle2 className="w-6 h-6" />
            </div>

            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-purple-400">Smart City Mobility Pass</span>
              <h3 className="text-xl font-black text-white mt-1">Parking Slot Reserved!</h3>
              <p className="text-xs text-slate-400 mt-1">
                {reservationPass.parkingHub?.name}
              </p>
            </div>

            {/* Pass QR Box */}
            <div className="bg-white p-4 rounded-2xl max-w-[200px] mx-auto shadow-xl">
              <div className="aspect-square bg-slate-950 rounded-xl flex flex-col items-center justify-center text-white p-2">
                <QrCode className="w-24 h-24 text-cyan-400" />
                <span className="font-mono text-[9px] text-slate-400 mt-1">SCAN AT BOOM BARRIER</span>
              </div>
            </div>

            <div className="bg-slate-900 p-3 rounded-xl border border-slate-800 text-xs font-mono text-slate-300 space-y-1">
              <div className="flex justify-between">
                <span className="text-slate-500">Booking Ref:</span>
                <span className="text-cyan-400 font-bold">{reservationPass.reservationCode}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Bay Hold Window:</span>
                <span className="text-emerald-400 font-bold">15 Mins Active</span>
              </div>
            </div>

            <button
              onClick={() => setReservationPass(null)}
              className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs"
            >
              Done & Close Pass
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
