import React, { useState } from 'react';
import {
  Wind,
  ShieldAlert,
  Activity,
  HeartPulse,
  Leaf,
  Calculator,
  Info,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  Car,
  Bus,
  Bike,
  Train,
  Footprints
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

export default function AirQualityView({ cityState }) {
  const aqiData = cityState?.aqi || {};
  const stations = aqiData.stations || [];
  const cityAQI = aqiData.cityAverageAQI || 142;

  // Journey CO2 Emission Calculator state
  const [calcDistance, setCalcDistance] = useState(15);
  const [calcMode, setCalcMode] = useState('car');

  // Emission intensity factors in grams CO2 per km
  const emissionFactors = {
    car: { name: 'Solo Petrol/Diesel Car', factor: 195, icon: Car, color: 'text-red-400' },
    bike_motor: { name: 'Motorcycle / Scooter', factor: 85, icon: Bike, color: 'text-amber-400' },
    bus: { name: 'Electric Public Bus (Shared)', factor: 35, icon: Bus, color: 'text-blue-400' },
    metro: { name: 'Metro Electric Rail (Shared)', factor: 20, icon: Train, color: 'text-indigo-400' },
    ebike: { name: 'Personal E-Bike / Micro-EV', factor: 6, icon: Bike, color: 'text-cyan-400' },
    walking: { name: 'Walking / Active Cycling', factor: 0, icon: Footprints, color: 'text-emerald-400' }
  };

  const calculatedCO2Grams = Math.round(calcDistance * emissionFactors[calcMode].factor);
  const calculatedCO2Kg = (calculatedCO2Grams / 1000).toFixed(2);
  const carComparisonCO2Kg = ((calcDistance * emissionFactors.car.factor) / 1000).toFixed(2);
  const co2SavedVsCarKg = Math.max(0, parseFloat(carComparisonCO2Kg) - parseFloat(calculatedCO2Kg)).toFixed(2);

  // AQI Category resolver
  const getAQICategory = (val) => {
    if (val <= 50) return { label: 'Good', color: '#10b981', desc: 'Air quality is satisfactory with little to no risk.' };
    if (val <= 100) return { label: 'Moderate', color: '#eab308', desc: 'Acceptable air quality; some sensitive individuals may experience mild irritation.' };
    if (val <= 150) return { label: 'Unhealthy for Sensitive Groups', color: '#f97316', desc: 'Children and individuals with respiratory illness should reduce outdoor exertion.' };
    if (val <= 200) return { label: 'Unhealthy', color: '#ef4444', desc: 'Everyone may begin to experience health effects; wear masks and prefer filtered transit.' };
    return { label: 'Hazardous', color: '#7f1d1d', desc: 'Health warning of emergency conditions. Entire population is affected.' };
  };

  const currentCategory = getAQICategory(cityAQI);

  // Chart configuration for 24-hour AQI trend
  const chartData = {
    labels: aqiData.historical?.map(h => h.hour) || ['06:00', '08:00', '10:00', '12:00', '14:00', '16:00', '18:00', '20:00'],
    datasets: [
      {
        label: 'City Average AQI',
        data: aqiData.historical?.map(h => h.aqi) || [75, 155, 172, 128, 125, 162, 205, 165],
        borderColor: currentCategory.color,
        backgroundColor: `${currentCategory.color}20`,
        fill: true,
        tension: 0.4,
        pointBackgroundColor: currentCategory.color,
        pointBorderColor: '#090d16',
        pointRadius: 4
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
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
        ticks: { color: '#64748b', font: { size: 10 } }
      },
      y: {
        grid: { color: 'rgba(51, 65, 85, 0.3)' },
        ticks: { color: '#64748b', font: { size: 10 } },
        title: { display: true, text: 'Air Quality Index (AQI)', color: '#94a3b8', font: { size: 10 } }
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="glass-panel p-5 rounded-2xl border border-slate-800 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2">
              <Wind className="w-6 h-6 text-emerald-400" />
              Air Quality & Environmental Pollution Telemetry Matrix
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Real-time monitoring of particulate matter, nitrogen dioxide, and commuter journey carbon impact.
            </p>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-300">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
            <span>Sensor Network: <strong>5 Spatial Stations Online</strong></span>
          </div>
        </div>
      </div>

      {/* Main AQI Meter and Pollutant Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left 4 cols: Main City AQI Gauge Card */}
        <div className="lg:col-span-4 glass-panel p-6 rounded-2xl border border-slate-800 flex flex-col justify-between text-center relative overflow-hidden">
          <div className="space-y-2">
            <span className="text-xs font-bold uppercase tracking-widest text-slate-400">
              City-Wide Composite AQI
            </span>
            <div className="my-4 flex flex-col items-center justify-center">
              <div
                className="w-36 h-36 rounded-full flex flex-col items-center justify-center border-4 shadow-2xl relative"
                style={{
                  borderColor: currentCategory.color,
                  boxShadow: `0 0 30px ${currentCategory.color}30`
                }}
              >
                <span className="text-5xl font-black font-mono text-white">
                  {cityAQI}
                </span>
                <span className="text-[10px] uppercase font-bold text-slate-400 mt-0.5">AQI Score</span>
              </div>
            </div>

            <div
              className="inline-block px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider"
              style={{ backgroundColor: `${currentCategory.color}25`, color: currentCategory.color, border: `1px solid ${currentCategory.color}50` }}
            >
              {currentCategory.label}
            </div>

            <p className="text-xs text-slate-300 px-2 mt-2 leading-relaxed">
              {currentCategory.desc}
            </p>
          </div>

          <div className="mt-4 pt-4 border-t border-slate-800 text-xs text-slate-400 space-y-1">
            <div className="flex justify-between">
              <span>Primary Driver:</span>
              <strong className="text-slate-200">{aqiData.primaryPollutant || 'PM2.5'}</strong>
            </div>
            <div className="flex justify-between">
              <span>Sensor Health:</span>
              <strong className="text-emerald-400">100% Calibrated</strong>
            </div>
          </div>
        </div>

        {/* Right 8 cols: 6 Key Pollutant Breakdown Cards */}
        <div className="lg:col-span-8 space-y-4">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
            <Activity className="w-4 h-4 text-cyan-400" />
            Atmospheric Pollutant Concentration Levels
          </h3>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {/* PM2.5 */}
            <div className="bg-slate-900/90 p-4 rounded-xl border border-slate-800">
              <span className="text-xs text-slate-400 font-medium">Fine Particles (PM2.5)</span>
              <p className="text-2xl font-black font-mono text-white mt-1">68.4 <span className="text-xs font-normal text-slate-400">µg/m³</span></p>
              <div className="mt-2 text-[10px] text-amber-400 flex items-center justify-between">
                <span>WHO Limit: 15 µg/m³</span>
                <span className="font-bold">4.5x Limit</span>
              </div>
            </div>

            {/* PM10 */}
            <div className="bg-slate-900/90 p-4 rounded-xl border border-slate-800">
              <span className="text-xs text-slate-400 font-medium">Coarse Dust (PM10)</span>
              <p className="text-2xl font-black font-mono text-white mt-1">118.0 <span className="text-xs font-normal text-slate-400">µg/m³</span></p>
              <div className="mt-2 text-[10px] text-amber-400 flex items-center justify-between">
                <span>WHO Limit: 45 µg/m³</span>
                <span className="font-bold">2.6x Limit</span>
              </div>
            </div>

            {/* NO2 */}
            <div className="bg-slate-900/90 p-4 rounded-xl border border-slate-800">
              <span className="text-xs text-slate-400 font-medium">Nitrogen Dioxide (NO₂)</span>
              <p className="text-2xl font-black font-mono text-white mt-1">54.2 <span className="text-xs font-normal text-slate-400">ppb</span></p>
              <div className="mt-2 text-[10px] text-emerald-400 flex items-center justify-between">
                <span>Vehicle Exhaust Indicator</span>
                <span className="font-bold">Moderate</span>
              </div>
            </div>

            {/* CO2 */}
            <div className="bg-slate-900/90 p-4 rounded-xl border border-slate-800">
              <span className="text-xs text-slate-400 font-medium">Carbon Dioxide (CO₂)</span>
              <p className="text-2xl font-black font-mono text-white mt-1">458 <span className="text-xs font-normal text-slate-400">ppm</span></p>
              <div className="mt-2 text-[10px] text-slate-400 flex items-center justify-between">
                <span>Urban Ambient Level</span>
                <span className="text-cyan-400 font-bold">Stable</span>
              </div>
            </div>

            {/* SO2 */}
            <div className="bg-slate-900/90 p-4 rounded-xl border border-slate-800">
              <span className="text-xs text-slate-400 font-medium">Sulfur Dioxide (SO₂)</span>
              <p className="text-2xl font-black font-mono text-white mt-1">14.8 <span className="text-xs font-normal text-slate-400">ppb</span></p>
              <div className="mt-2 text-[10px] text-emerald-400 flex items-center justify-between">
                <span>Industrial Trace</span>
                <span className="font-bold">Good</span>
              </div>
            </div>

            {/* Ozone */}
            <div className="bg-slate-900/90 p-4 rounded-xl border border-slate-800">
              <span className="text-xs text-slate-400 font-medium">Ground Ozone (O₃)</span>
              <p className="text-2xl font-black font-mono text-white mt-1">36.5 <span className="text-xs font-normal text-slate-400">ppb</span></p>
              <div className="mt-2 text-[10px] text-emerald-400 flex items-center justify-between">
                <span>Photochemical Smog</span>
                <span className="font-bold">Low Risk</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 24-Hour Historical AQI Trend Chart */}
      <div className="glass-panel p-5 rounded-2xl border border-slate-800">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Activity className="w-4 h-4 text-cyan-400" />
              24-Hour Diurnal Air Quality Progression Curve
            </h3>
            <p className="text-xs text-slate-400">
              Correlates vehicular rush-hour surges with local PM2.5 and NO₂ concentration spikes.
            </p>
          </div>
        </div>
        <div className="h-60 w-full">
          <Line data={chartData} options={chartOptions} />
        </div>
      </div>

      {/* Station-Wise Breakdown Grid */}
      <div className="glass-panel p-5 rounded-2xl border border-slate-800">
        <h3 className="text-base font-bold text-white mb-4 flex items-center gap-2">
          <Wind className="w-4 h-4 text-cyan-400" />
          Live Monitoring Sensor Stations
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-3">
          {stations.map((st) => (
            <div key={st.id} className="bg-slate-900 p-3.5 rounded-xl border border-slate-800 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-100 truncate">{st.name}</span>
                <span
                  className="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold text-slate-950"
                  style={{ backgroundColor: st.categoryColor }}
                >
                  {st.aqi}
                </span>
              </div>
              <p className="text-[11px] font-semibold" style={{ color: st.categoryColor }}>{st.status}</p>
              <div className="text-[10px] text-slate-400 space-y-0.5 border-t border-slate-800 pt-1.5">
                <div className="flex justify-between"><span>PM2.5:</span><span className="text-white font-mono">{st.pm25} µg/m³</span></div>
                <div className="flex justify-between"><span>NO₂:</span><span className="text-white font-mono">{st.no2} ppb</span></div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Interactive Commuter Journey CO2 Calculator */}
      <div className="glass-panel p-6 rounded-2xl border border-cyan-500/30 bg-gradient-to-r from-slate-900 via-slate-900/90 to-cyan-950/40">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          {/* Controls */}
          <div className="space-y-4 max-w-xl">
            <div className="flex items-center gap-2">
              <Calculator className="w-5 h-5 text-cyan-400" />
              <h3 className="text-base font-bold text-white">Journey Carbon Footprint & Savings Calculator</h3>
            </div>
            <p className="text-xs text-slate-400">
              Estimate your trip's carbon footprint and discover CO₂ savings by choosing greener public or multi-modal transit options.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">
                  Trip Distance: <strong className="text-white font-mono">{calcDistance} km</strong>
                </label>
                <input
                  type="range"
                  min="2"
                  max="60"
                  value={calcDistance}
                  onChange={(e) => setCalcDistance(Number(e.target.value))}
                  className="w-full accent-cyan-400 bg-slate-800 h-2 rounded-lg cursor-pointer"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">
                  Transportation Mode:
                </label>
                <select
                  value={calcMode}
                  onChange={(e) => setCalcMode(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 text-slate-100 rounded-xl px-3 py-2 text-xs font-medium focus:outline-none focus:border-cyan-500"
                >
                  {Object.entries(emissionFactors).map(([key, value]) => (
                    <option key={key} value={key}>
                      {value.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Results Pill */}
          <div className="flex flex-col sm:flex-row items-center gap-4 bg-slate-900/90 p-5 rounded-2xl border border-cyan-500/40 shadow-xl min-w-[280px]">
            <div className="text-center">
              <span className="text-[10px] font-bold uppercase text-slate-400 block">Trip CO₂ Footprint</span>
              <span className="text-3xl font-black font-mono text-cyan-400">{calculatedCO2Kg} kg</span>
              <span className="text-[10px] text-slate-400 block">({calculatedCO2Grams} grams)</span>
            </div>

            {calcMode !== 'car' && (
              <div className="text-center border-t sm:border-t-0 sm:border-l border-slate-800 pt-3 sm:pt-0 sm:pl-4">
                <span className="text-[10px] font-bold uppercase text-emerald-400 block">CO₂ Slashed vs Car</span>
                <span className="text-2xl font-black font-mono text-emerald-400">-{co2SavedVsCarKg} kg</span>
                <span className="text-[10px] text-emerald-300 block">🌱 Green Commuter Benefit</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
