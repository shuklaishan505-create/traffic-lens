import React, { useState } from 'react';
import {
  Layers,
  Car,
  Bike,
  Train,
  Footprints,
  Leaf,
  Coins,
  Clock,
  ArrowRight,
  ShieldCheck,
  TrendingDown,
  Flame,
  TreeDeciduous,
  Fuel,
  Sparkles
} from 'lucide-react';
import CityMap from './CityMap';

export default function MultiModalView({ cityState, cityHubs }) {
  const [activeTab, setActiveTab] = useState('techpark_commute');

  const journeyOptions = {
    techpark_commute: {
      title: 'Green Enclave Suburbs ➔ Cyber Tech Park',
      origin: 'Green Enclave Suburbs',
      destination: 'Cyber Tech Park',
      distanceKm: 14.5,
      car: {
        timeMins: 46,
        costINR: 155,
        co2Kg: '5.20',
        trafficLevel: 'Heavy (Highway Bottleneck)',
        congestionPenalty: 78,
        smartScore: 58,
        fuelLitres: '1.4 L',
        parkingHassle: 'High (Circling for spot)',
        stressIndex: 'High'
      },
      multiModal: {
        timeMins: 38,
        costINR: 65,
        co2Kg: '1.40',
        trafficLevel: 'Zero Road Jam (Metro Line 1)',
        congestionPenalty: 12,
        smartScore: 89,
        caloriesBurned: 165,
        treeEquivDays: '2.8 days',
        fuelSavedLitres: '1.4 L',
        segments: [
          {
            step: 1,
            mode: 'bike',
            icon: Bike,
            label: 'Shared E-Bike Dock',
            action: 'Unlock dock e-bike at Green Enclave Gate',
            durationMins: 7,
            distanceKm: 1.8,
            costINR: 15,
            co2Grams: 0
          },
          {
            step: 2,
            mode: 'metro',
            icon: Train,
            label: 'Blue Metro Line (M1) Express',
            action: 'Board express train from Suburb Interchange to Cyber Station',
            durationMins: 25,
            distanceKm: 11.5,
            costINR: 50,
            co2Grams: 1400
          },
          {
            step: 3,
            mode: 'walking',
            icon: Footprints,
            label: 'Eco Pedestrian Skywalk',
            action: 'Walk via air-filtered covered skywalk directly into Tech Park Tower',
            durationMins: 6,
            distanceKm: 1.2,
            costINR: 0,
            co2Grams: 0
          }
        ]
      }
    },
    airport_commute: {
      title: 'Central Station ➔ International Airport',
      origin: 'Central Station',
      destination: 'International Airport',
      distanceKm: 16.0,
      car: {
        timeMins: 52,
        costINR: 240,
        co2Kg: '6.40',
        trafficLevel: 'Severe (Airport Expressway Jam)',
        congestionPenalty: 88,
        smartScore: 52,
        fuelLitres: '1.8 L',
        parkingHassle: 'Severe (₹80/hr parking)',
        stressIndex: 'Extreme'
      },
      multiModal: {
        timeMins: 29,
        costINR: 70,
        co2Kg: '1.10',
        trafficLevel: 'Smooth Dedicated Track',
        congestionPenalty: 8,
        smartScore: 92,
        caloriesBurned: 95,
        treeEquivDays: '3.6 days',
        fuelSavedLitres: '1.8 L',
        segments: [
          {
            step: 1,
            mode: 'walking',
            icon: Footprints,
            label: 'Underground Concourse',
            action: 'Walk from Central Platform 1 to Metro Red Express Gate',
            durationMins: 4,
            distanceKm: 0.3,
            costINR: 0,
            co2Grams: 0
          },
          {
            step: 2,
            mode: 'metro',
            icon: Train,
            label: 'Red Metro Airport Superfast (M2)',
            action: 'Non-stop airport express train bypassing all city flyovers',
            durationMins: 22,
            distanceKm: 15.2,
            costINR: 70,
            co2Grams: 1100
          },
          {
            step: 3,
            mode: 'walking',
            icon: Footprints,
            label: 'Terminal 3 Direct Link',
            action: 'Step straight off platform into Airport Departures level',
            durationMins: 3,
            distanceKm: 0.5,
            costINR: 0,
            co2Grams: 0
          }
        ]
      }
    }
  };

  const currentJourney = journeyOptions[activeTab];
  const { car, multiModal } = currentJourney;

  const timeDiff = car.timeMins - multiModal.timeMins;
  const costDiff = car.costINR - multiModal.costINR;
  const co2Diff = (parseFloat(car.co2Kg) - parseFloat(multiModal.co2Kg)).toFixed(2);
  const co2ReductionPct = Math.round(((parseFloat(car.co2Kg) - parseFloat(multiModal.co2Kg)) / parseFloat(car.co2Kg)) * 100);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="glass-panel p-5 rounded-2xl border border-slate-800 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2">
                <Layers className="w-6 h-6 text-cyan-400" />
                Multi-Modal Transportation Synchronizer
              </h1>
            </div>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Seamlessly orchestrates First-Mile micro-mobility, Rapid Rail Transit, and Pedestrian skyways into a synchronized low-carbon journey.
            </p>
          </div>

          {/* Journey Case Selector */}
          <div className="flex items-center gap-2 bg-slate-900 p-1.5 rounded-xl border border-slate-800">
            <button
              onClick={() => setActiveTab('techpark_commute')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'techpark_commute'
                  ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              🏢 Tech Park Daily Commute
            </button>
            <button
              onClick={() => setActiveTab('airport_commute')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'airport_commute'
                  ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              ✈️ Airport Express Journey
            </button>
          </div>
        </div>
      </div>

      {/* Head-to-Head Comparison Card */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Solo Car Option */}
        <div className="glass-panel p-5 rounded-2xl border border-red-500/30 relative overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-red-500/10 text-red-400">
                <Car className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Traditional Solo Car Driving</h3>
                <p className="text-xs text-slate-400">Single Occupant ICE Vehicle</p>
              </div>
            </div>
            <span className="text-xl font-mono font-black text-red-400 px-3 py-1 bg-red-500/10 rounded-xl border border-red-500/30">
              Score: {car.smartScore}/100
            </span>
          </div>

          <div className="grid grid-cols-3 gap-3 my-4">
            <div className="bg-slate-900 p-3 rounded-xl border border-slate-800 text-center">
              <span className="text-[10px] text-slate-400 uppercase font-bold block">Travel Time</span>
              <span className="text-lg font-black font-mono text-white">{car.timeMins} mins</span>
              <span className="text-[10px] text-red-400 block mt-0.5">High delay risk</span>
            </div>
            <div className="bg-slate-900 p-3 rounded-xl border border-slate-800 text-center">
              <span className="text-[10px] text-slate-400 uppercase font-bold block">Daily Cost</span>
              <span className="text-lg font-black font-mono text-white">₹{car.costINR}</span>
              <span className="text-[10px] text-slate-400 block mt-0.5">Fuel + Toll</span>
            </div>
            <div className="bg-slate-900 p-3 rounded-xl border border-slate-800 text-center">
              <span className="text-[10px] text-slate-400 uppercase font-bold block">CO₂ Emission</span>
              <span className="text-lg font-black font-mono text-red-400">{car.co2Kg} kg</span>
              <span className="text-[10px] text-red-400/80 block mt-0.5">Heavy Carbon</span>
            </div>
          </div>

          <div className="space-y-1.5 text-xs text-slate-400 bg-slate-900/60 p-3 rounded-xl border border-slate-800/80">
            <div className="flex justify-between">
              <span>Traffic Condition:</span>
              <span className="text-red-400 font-medium">{car.trafficLevel}</span>
            </div>
            <div className="flex justify-between">
              <span>Fuel Consumed:</span>
              <span className="text-slate-300 font-mono">{car.fuelLitres}</span>
            </div>
            <div className="flex justify-between">
              <span>Parking Experience:</span>
              <span className="text-slate-300">{car.parkingHassle}</span>
            </div>
          </div>
        </div>

        {/* Multi-Modal Eco Hybrid */}
        <div className="relative glass-panel p-5 rounded-2xl border-2 border-emerald-500/60 shadow-2xl overflow-hidden">
          <div className="absolute top-0 right-0 bg-emerald-500 text-slate-950 font-extrabold text-[10px] uppercase tracking-widest px-3 py-0.5 rounded-bl-xl flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5" />
            Recommended Ecosystem Choice
          </div>

          <div className="flex items-center justify-between border-b border-slate-800 pb-3 mt-1">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400">
                <Layers className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Synchronized Multi-Modal Journey</h3>
                <p className="text-xs text-emerald-300">E-Bike ➔ Metro Express ➔ Skywalk</p>
              </div>
            </div>
            <span className="text-xl font-mono font-black text-emerald-400 px-3 py-1 bg-emerald-500/10 rounded-xl border border-emerald-500/30 glow-text-green">
              Score: {multiModal.smartScore}/100
            </span>
          </div>

          <div className="grid grid-cols-3 gap-3 my-4">
            <div className="bg-slate-900 p-3 rounded-xl border border-slate-800 text-center">
              <span className="text-[10px] text-slate-400 uppercase font-bold block">Travel Time</span>
              <span className="text-lg font-black font-mono text-emerald-400">{multiModal.timeMins} mins</span>
              <span className="text-[10px] text-emerald-400 block mt-0.5">⏱️ {timeDiff > 0 ? `${timeDiff} min faster` : 'Consistent'}</span>
            </div>
            <div className="bg-slate-900 p-3 rounded-xl border border-slate-800 text-center">
              <span className="text-[10px] text-slate-400 uppercase font-bold block">Daily Cost</span>
              <span className="text-lg font-black font-mono text-emerald-400">₹{multiModal.costINR}</span>
              <span className="text-[10px] text-emerald-400 block mt-0.5">💰 Save ₹{costDiff}</span>
            </div>
            <div className="bg-slate-900 p-3 rounded-xl border border-slate-800 text-center">
              <span className="text-[10px] text-slate-400 uppercase font-bold block">CO₂ Emission</span>
              <span className="text-lg font-black font-mono text-emerald-400">{multiModal.co2Kg} kg</span>
              <span className="text-[10px] text-emerald-400 block mt-0.5">🌿 {co2ReductionPct}% Less CO₂</span>
            </div>
          </div>

          <div className="space-y-1.5 text-xs text-slate-400 bg-slate-900/60 p-3 rounded-xl border border-slate-800/80">
            <div className="flex justify-between">
              <span>Traffic Impact:</span>
              <span className="text-emerald-400 font-medium">{multiModal.trafficLevel}</span>
            </div>
            <div className="flex justify-between">
              <span>Active Calories Burned:</span>
              <span className="text-emerald-300 font-mono font-semibold">+{multiModal.caloriesBurned} kcal (Health Boost)</span>
            </div>
            <div className="flex justify-between">
              <span>Tree Offset Equivalency:</span>
              <span className="text-cyan-300 font-mono">{multiModal.treeEquivDays} absorption</span>
            </div>
          </div>
        </div>
      </div>

      {/* Environmental & Financial Impact Banner */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="glass-panel p-4 rounded-2xl border border-slate-800 flex items-center gap-3">
          <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-400">
            <TreeDeciduous className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-400 uppercase font-semibold">Carbon Slashed</span>
            <p className="text-lg font-black font-mono text-emerald-400">-{co2Diff} kg CO₂ / trip</p>
            <p className="text-[11px] text-slate-400">Equivalent to planting 1 tree every 2 weeks</p>
          </div>
        </div>

        <div className="glass-panel p-4 rounded-2xl border border-slate-800 flex items-center gap-3">
          <div className="p-3 rounded-xl bg-purple-500/10 text-purple-400">
            <Coins className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-400 uppercase font-semibold">Monthly Commute Savings</span>
            <p className="text-lg font-black font-mono text-purple-400">₹{costDiff * 22} / month</p>
            <p className="text-[11px] text-slate-400">Based on 22 working day round trips</p>
          </div>
        </div>

        <div className="glass-panel p-4 rounded-2xl border border-slate-800 flex items-center gap-3">
          <div className="p-3 rounded-xl bg-amber-500/10 text-amber-400">
            <Fuel className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-400 uppercase font-semibold">Fuel Conserved</span>
            <p className="text-lg font-black font-mono text-amber-400">{multiModal.fuelSavedLitres} Petrol / trip</p>
            <p className="text-[11px] text-slate-400">Direct reduction in urban fossil fuel consumption</p>
          </div>
        </div>
      </div>

      {/* Synchronized Journey Segment Stepper */}
      <div className="glass-panel p-6 rounded-2xl border border-slate-800">
        <h3 className="text-base font-bold text-white flex items-center gap-2 mb-4">
          <Sparkles className="w-4 h-4 text-cyan-400" />
          Seamless Multi-Modal Journey Itinerary
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {multiModal.segments.map((seg) => {
            const Icon = seg.icon;
            return (
              <div key={seg.step} className="bg-slate-900/90 p-4 rounded-xl border border-slate-800 space-y-3 relative">
                <div className="flex items-center justify-between">
                  <span className="w-6 h-6 rounded-full bg-cyan-500/20 text-cyan-400 font-bold font-mono text-xs flex items-center justify-center border border-cyan-500/30">
                    {seg.step}
                  </span>
                  <div className="p-2 rounded-xl bg-slate-800 text-cyan-400">
                    <Icon className="w-5 h-5" />
                  </div>
                </div>

                <div>
                  <h4 className="text-sm font-bold text-white">{seg.label}</h4>
                  <p className="text-xs text-slate-400 mt-1 leading-relaxed">{seg.action}</p>
                </div>

                <div className="pt-2 border-t border-slate-800/80 flex justify-between text-xs text-slate-300 font-mono">
                  <span>⏱️ {seg.durationMins} mins</span>
                  <span>📍 {seg.distanceKm} km</span>
                  <span>₹{seg.costINR}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
