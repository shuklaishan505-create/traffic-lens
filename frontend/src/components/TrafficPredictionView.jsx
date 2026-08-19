import React, { useState, useEffect } from 'react';
import {
  TrendingUp,
  Clock,
  AlertTriangle,
  Cpu,
  ShieldAlert,
  Sparkles,
  ArrowRight,
  Zap,
  Gauge
} from 'lucide-react';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export default function TrafficPredictionView({ cityState }) {
  const [predictions, setPredictions] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchPredictions = async () => {
      setLoading(true);
      try {
        const res = await fetch('/api/prediction');
        const data = await res.json();
        if (data.success) {
          setPredictions(data.predictions);
        }
      } catch (err) {
        console.error('Failed to fetch predictions', err);
      } finally {
        setLoading(false);
      }
    };
    fetchPredictions();
  }, [cityState?.activeScenario, cityState?.simulationTick]);

  const timeline = predictions?.timeline;

  // Chart dataset for 15m, 30m, 60m trajectory
  const chartData = {
    labels: ['Now (Current)', '+15 Minutes', '+30 Minutes', '+60 Minutes (+1 Hr)'],
    datasets: [
      {
        label: 'Predicted Traffic Congestion Index (%)',
        data: [
          timeline?.current?.congestionIndex || 62,
          timeline?.plus15?.congestionIndex || 68,
          timeline?.plus30?.congestionIndex || 74,
          timeline?.plus60?.congestionIndex || 65
        ],
        borderColor: '#f59e0b',
        backgroundColor: 'rgba(245, 158, 11, 0.15)',
        fill: true,
        tension: 0.4,
        pointBackgroundColor: '#f59e0b',
        pointRadius: 6
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: { color: '#94a3b8', font: { family: 'Inter', size: 11 } }
      },
      tooltip: {
        backgroundColor: '#111827',
        titleColor: '#f8fafc',
        bodyColor: '#cbd5e1',
        borderColor: '#374151',
        borderWidth: 1
      }
    },
    scales: {
      x: {
        grid: { color: 'rgba(51, 65, 85, 0.3)' },
        ticks: { color: '#94a3b8', font: { size: 11, weight: 'bold' } }
      },
      y: {
        min: 0,
        max: 100,
        grid: { color: 'rgba(51, 65, 85, 0.3)' },
        ticks: { color: '#f59e0b', font: { size: 10 } },
        title: { display: true, text: 'Congestion Index %', color: '#f59e0b', font: { size: 10 } }
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="glass-panel p-5 rounded-2xl border border-slate-800 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2">
                <Clock className="w-6 h-6 text-amber-400" />
                Temporal Congestion Horizon Forecasting
              </h1>
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40">
                Mathematical Projection
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-2xl">
              Time-series diurnal flow vectors and scenario impedance modeling forecasting upcoming congestion windows (Current, +15m, +30m, +60m).
            </p>
          </div>

          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-amber-300">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>Horizon Projection: <strong>+15m / +30m / +60m</strong></span>
          </div>
        </div>
      </div>

      {/* 4 Horizon Timeline Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Current */}
        <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Current Baseline</span>
            <span className="px-2 py-0.5 rounded bg-slate-800 text-[10px] text-slate-300 font-mono font-bold">Now</span>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-3xl font-black font-mono text-white">
              {timeline?.current?.congestionIndex || 62}%
            </span>
            <span className="text-xs font-bold text-slate-300">
              {timeline?.current?.status || 'Moderate Flow'}
            </span>
          </div>
          <div className="pt-2 border-t border-slate-800 text-xs text-slate-400 flex justify-between">
            <span>Est. Speed: <strong className="text-cyan-400 font-mono">{timeline?.current?.avgCitySpeed || 34} km/h</strong></span>
            <span>Delay: <strong className="text-amber-400 font-mono">{timeline?.current?.delayMultiplier || '1.6x'}</strong></span>
          </div>
        </div>

        {/* +15 Minutes */}
        <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">In 15 Minutes</span>
            <span className="px-2 py-0.5 rounded bg-cyan-500/20 text-[10px] text-cyan-300 font-mono font-bold">+15 Min</span>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-3xl font-black font-mono text-cyan-400">
              {timeline?.plus15?.congestionIndex || 68}%
            </span>
            <span className={`text-xs font-bold ${
              (timeline?.plus15?.changeFromNow || 0) > 0 ? 'text-red-400' : 'text-emerald-400'
            }`}>
              {(timeline?.plus15?.changeFromNow || 0) >= 0 ? `+${timeline?.plus15?.changeFromNow || 0}%` : `${timeline?.plus15?.changeFromNow || 0}%`}
            </span>
          </div>
          <div className="pt-2 border-t border-slate-800 text-xs text-slate-400 flex justify-between">
            <span>Est. Speed: <strong className="text-white font-mono">{timeline?.plus15?.avgCitySpeed || 30} km/h</strong></span>
            <span>Status: <strong className="text-slate-300">{timeline?.plus15?.status || 'Building'}</strong></span>
          </div>
        </div>

        {/* +30 Minutes */}
        <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">In 30 Minutes</span>
            <span className="px-2 py-0.5 rounded bg-amber-500/20 text-[10px] text-amber-300 font-mono font-bold">+30 Min</span>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-3xl font-black font-mono text-amber-400">
              {timeline?.plus30?.congestionIndex || 74}%
            </span>
            <span className={`text-xs font-bold ${
              (timeline?.plus30?.changeFromNow || 0) > 0 ? 'text-red-400' : 'text-emerald-400'
            }`}>
              {(timeline?.plus30?.changeFromNow || 0) >= 0 ? `+${timeline?.plus30?.changeFromNow || 0}%` : `${timeline?.plus30?.changeFromNow || 0}%`}
            </span>
          </div>
          <div className="pt-2 border-t border-slate-800 text-xs text-slate-400 flex justify-between">
            <span>Est. Speed: <strong className="text-white font-mono">{timeline?.plus30?.avgCitySpeed || 26} km/h</strong></span>
            <span>Peak Point</span>
          </div>
        </div>

        {/* +60 Minutes */}
        <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">In 1 Hour</span>
            <span className="px-2 py-0.5 rounded bg-purple-500/20 text-[10px] text-purple-300 font-mono font-bold">+60 Min</span>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-3xl font-black font-mono text-purple-400">
              {timeline?.plus60?.congestionIndex || 65}%
            </span>
            <span className={`text-xs font-bold ${
              (timeline?.plus60?.changeFromNow || 0) > 0 ? 'text-red-400' : 'text-emerald-400'
            }`}>
              {(timeline?.plus60?.changeFromNow || 0) >= 0 ? `+${timeline?.plus60?.changeFromNow || 0}%` : `${timeline?.plus60?.changeFromNow || 0}%`}
            </span>
          </div>
          <div className="pt-2 border-t border-slate-800 text-xs text-slate-400 flex justify-between">
            <span>Est. Speed: <strong className="text-white font-mono">{timeline?.plus60?.avgCitySpeed || 32} km/h</strong></span>
            <span>Forecast: <strong className="text-slate-300">Relaxing</strong></span>
          </div>
        </div>
      </div>

      {/* Prediction Curve Chart */}
      <div className="glass-panel p-5 rounded-2xl border border-slate-800">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-amber-400" />
              Forecast Congestion Progression Curve
            </h3>
            <p className="text-xs text-slate-400">
              Visualizes how traffic builds and eases across the upcoming hour.
            </p>
          </div>
        </div>
        <div className="h-60 w-full">
          <Line data={chartData} options={chartOptions} />
        </div>
      </div>

      {/* Proactive Optimal Departure Window Advisory */}
      {predictions?.optimalDepartureWindow && (
        <div className="p-5 rounded-2xl bg-gradient-to-r from-amber-950/40 via-slate-900 to-slate-950 border border-amber-500/40 flex items-start gap-4">
          <div className="p-3 rounded-xl bg-amber-500/10 text-amber-400 shrink-0">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400">
              Optimal Departure Timing Recommendation
            </span>
            <h4 className="text-base font-bold text-white mt-0.5">
              {predictions.optimalDepartureWindow.recommendation}
            </h4>
            <p className="text-xs text-slate-400 mt-1">
              The AI engine recalculates trajectory models every 4 seconds to maintain accuracy against unexpected incidents.
            </p>
          </div>
        </div>
      )}

      {/* Road Segment Bottleneck Risk Table */}
      <div className="glass-panel p-5 rounded-2xl border border-slate-800">
        <h3 className="text-base font-bold text-white mb-3">
          Road Corridor Bottleneck Risk Projections
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="text-slate-400 border-b border-slate-800">
              <tr>
                <th className="pb-2">Road Corridor</th>
                <th className="pb-2 font-mono">Current</th>
                <th className="pb-2 font-mono">+15 Min</th>
                <th className="pb-2 font-mono">+30 Min</th>
                <th className="pb-2 font-mono">+60 Min</th>
                <th className="pb-2">Bottleneck Risk</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300">
              {predictions?.segmentPredictions?.map((seg) => (
                <tr key={seg.id} className="hover:bg-slate-900/50">
                  <td className="py-2.5 font-medium text-white">{seg.name}</td>
                  <td className="py-2.5 font-mono">{seg.currentCongestion}%</td>
                  <td className="py-2.5 font-mono text-cyan-400">{seg.predicted15}%</td>
                  <td className="py-2.5 font-mono text-amber-400">{seg.predicted30}%</td>
                  <td className="py-2.5 font-mono text-purple-400">{seg.predicted60}%</td>
                  <td className="py-2.5">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      seg.bottleneckRisk === 'High' ? 'bg-red-500/20 text-red-400 border border-red-500/30' :
                      seg.bottleneckRisk === 'Medium' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' :
                      'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                    }`}>
                      {seg.bottleneckRisk} Risk
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
