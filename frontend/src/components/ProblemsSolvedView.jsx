import React, { useState, useEffect } from 'react';
import {
  HelpCircle,
  Car,
  Clock,
  Wind,
  SquareParking,
  Bus,
  TrendingUp,
  Layers,
  AlertTriangle,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
  Zap,
  Cpu,
  Compass,
  FileText,
  Workflow,
  Info
} from 'lucide-react';

export default function ProblemsSolvedView() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState(null);

  useEffect(() => {
    fetch('/api/problems-solved')
      .then(res => res.json())
      .then(resData => {
        if (resData.success) {
          setData(resData);
        }
      })
      .catch(err => console.error('Error fetching problems', err))
      .finally(() => setLoading(false));
  }, []);

  const iconMap = {
    Car: Car,
    Wind: Wind,
    Clock: Clock,
    Bus: Bus,
    SquareParking: SquareParking,
    AlertTriangle: AlertTriangle,
    TrendingUp: TrendingUp,
    Layers: Layers
  };

  const categories = data?.problemCategories || [];
  const flow = data?.decisionSupportFlow || [];

  return (
    <div className="space-y-6">
      {/* 1. Header Banner & Refined Problem Statement */}
      <div className="bg-gradient-to-r from-slate-900 via-blue-950/70 to-slate-900 p-6 rounded-3xl border border-cyan-500/30 shadow-2xl space-y-4">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded text-[10px] font-black uppercase tracking-wider bg-cyan-500/20 text-cyan-400 border border-cyan-500/40">
                CORE SYSTEM MISSION & PROBLEM STATEMENT
              </span>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-purple-500/20 text-purple-300 border border-purple-500/40">
                Decision-Support Ecosystem
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-white mt-1 flex items-center gap-2">
              <HelpCircle className="w-6 h-6 text-cyan-400" />
              Problems We Solve
            </h1>
          </div>

          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-800/90 border border-slate-700 text-xs font-bold text-emerald-400 shrink-0">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>8 Problem Pillars • 12 Pain Points Targeted</span>
          </div>
        </div>

        {/* Highlighted Refined Problem Statement Block */}
        <div className="bg-slate-950/80 p-4 rounded-2xl border border-cyan-500/20">
          <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-400 block mb-1 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            Refined Problem Statement:
          </span>
          <p className="text-sm sm:text-base text-slate-100 font-medium italic leading-relaxed">
            "Address rising traffic congestion and transportation-related pollution through smarter, integrated transportation ecosystems that improve route efficiency, public transit reliability, parking accessibility, and real-time commuter decision-making across public and private transport."
          </p>
        </div>
      </div>

      {/* 2. Core Decision-Support Concept & Flow Pipeline */}
      <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-3">
        <div className="flex items-center justify-between border-b border-slate-800 pb-2">
          <div className="flex items-center gap-2">
            <Workflow className="w-5 h-5 text-purple-400" />
            <h2 className="text-sm sm:text-base font-bold text-white">
              Core Concept: Decision-Support Pipeline
            </h2>
          </div>
          <span className="text-xs text-slate-400 hidden sm:inline">
            From raw city data to sustainable, multi-modal commuter journeys
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-2 pt-2">
          {flow.map((step, idx) => (
            <div
              key={idx}
              className="bg-slate-900/90 p-3 rounded-xl border border-slate-800 hover:border-cyan-500/40 transition-all flex flex-col justify-between text-xs space-y-1.5 relative group"
            >
              <div className="flex items-center justify-between">
                <span className="w-5 h-5 rounded-full bg-cyan-500/20 text-cyan-400 font-mono font-black text-[10px] flex items-center justify-center border border-cyan-500/40">
                  {step.step}
                </span>
                {idx < flow.length - 1 && (
                  <span className="text-slate-600 hidden lg:inline font-black text-sm">&rarr;</span>
                )}
              </div>
              <div>
                <strong className="text-slate-100 font-bold block text-[11px] group-hover:text-cyan-300 transition-colors">
                  {step.name}
                </strong>
                <p className="text-slate-400 text-[10px] leading-snug mt-0.5">
                  {step.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 3. The 8 Core Problem Categories & 12 Targeted Commuter Pain Points */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <span>8 Key Problem Categories Addressed</span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 font-mono">
              Full Spectrum Coverage
            </span>
          </h2>
          <span className="text-xs text-slate-400">
            Hover or inspect any category below
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {categories.map((cat) => {
            const Icon = iconMap[cat.icon] || HelpCircle;
            return (
              <div
                key={cat.id}
                className="glass-panel p-5 rounded-2xl border border-slate-800 hover:border-slate-700 transition-all space-y-4 flex flex-col justify-between shadow-lg"
              >
                <div>
                  {/* Card Header */}
                  <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-3">
                    <div className="flex items-center gap-2.5">
                      <div
                        className="p-2 rounded-xl border flex items-center justify-center"
                        style={{
                          backgroundColor: `${cat.color}15`,
                          borderColor: `${cat.color}35`,
                          color: cat.color
                        }}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="text-base font-bold text-white">{cat.name}</h3>
                        <span className="text-[10px] text-slate-400 uppercase font-mono">
                          Category ID: #{cat.id}
                        </span>
                      </div>
                    </div>

                    <span className="text-[11px] font-black font-mono px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shrink-0">
                      {cat.impactMetric}
                    </span>
                  </div>

                  {/* Targeted Problems Badge List */}
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {cat.targetedProblems?.map((prob, pIdx) => (
                      <span
                        key={pIdx}
                        className="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-900 text-cyan-300 border border-slate-800"
                      >
                        {prob}
                      </span>
                    ))}
                  </div>

                  {/* Traditional Pain vs NEXUS Smart Solution */}
                  <div className="space-y-2.5 mt-3 text-xs">
                    {/* Pain */}
                    <div className="bg-red-950/20 p-3 rounded-xl border border-red-500/20 space-y-1">
                      <span className="text-[10px] font-bold uppercase text-red-400 tracking-wider flex items-center gap-1">
                        ❌ Traditional Urban Commute Bottleneck:
                      </span>
                      <p className="text-slate-300 text-[11px] leading-relaxed">
                        {cat.traditionalPain}
                      </p>
                    </div>

                    {/* Solution */}
                    <div className="bg-emerald-950/20 p-3 rounded-xl border border-emerald-500/20 space-y-1">
                      <span className="text-[10px] font-bold uppercase text-emerald-400 tracking-wider flex items-center gap-1">
                        ✅ TrafficLens Smart Solution:
                      </span>
                      <p className="text-emerald-200/95 text-[11px] leading-relaxed font-medium">
                        {cat.ecosystemSolution}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="pt-2 text-[10px] text-slate-500 flex justify-between items-center border-t border-slate-800/80">
                  <span className="text-cyan-400 font-semibold flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                    Targeted & Solved in Core Grid
                  </span>
                  <span className="font-mono text-slate-400">Pillar {cat.name}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 4. Complete 12 Real-World Problems Check Matrix */}
      <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-3">
        <h3 className="text-sm font-bold text-white flex items-center gap-2">
          <FileText className="w-4 h-4 text-cyan-400" />
          The 12 Explicitly Targeted Real-World Commuter Problems
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
          {[
            '1. Traffic congestion and unpredictable travel times',
            '2. Increasing vehicle emissions and transportation-related pollution',
            '3. Difficulty choosing the most efficient route',
            '4. Lack of coordination between public and private transportation',
            '5. Public transit delays and overcrowding',
            '6. Lack of convenient transit information',
            '7. Parking availability and parking-search inefficiency',
            '8. Sudden traffic disruptions caused by accidents, roadblocks, weather, or other incidents',
            '9. Lack of predictive information about upcoming congestion',
            '10. Difficulty comparing transportation options based on time, cost, traffic and environmental impact',
            '11. Lack of convenient multi-modal journey planning',
            '12. Limited ability for commuters to make proactive and sustainable travel decisions'
          ].map((item, idx) => (
            <div key={idx} className="bg-slate-900/80 p-2.5 rounded-xl border border-slate-800 flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span className="text-slate-200 font-medium text-[11px]">{item}</span>
            </div>
          ))}
        </div>
      </div>

      {/* 5. Important Scope Boundary & System Role Disclosure */}
      <div className="bg-slate-950 p-5 rounded-2xl border border-amber-500/30 text-xs space-y-2">
        <div className="flex items-center gap-2 text-amber-300 font-bold">
          <Info className="w-4 h-4 text-amber-400 shrink-0" />
          <span>Important Scope Boundary & System Role:</span>
        </div>
        <p className="text-slate-300 leading-relaxed text-[11px]">
          TrafficLens is designed and presented as an <strong>intelligent decision-support ecosystem</strong> for commuters and urban planners. The current system provides multi-criteria route optimization, predictive congestion forecasting, environmental carbon scoring, and official GTFS public transit schedules to help users make faster, cleaner, and more economical choices.
        </p>
        <p className="text-slate-400 leading-relaxed text-[11px]">
          <strong>Scope Disclosure:</strong> The current prototype does <em>not</em> claim to directly control physical traffic signals, road infrastructure, physical public transit fleets, or city-wide dispatch actuators. Real-world deployment can later integrate IoT roadside sensor mesh, live GPS feeds, municipal traffic signal control protocols, and smart-city grid actuators.
        </p>
      </div>
    </div>
  );
}
