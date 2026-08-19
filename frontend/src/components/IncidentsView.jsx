import React, { useState } from 'react';
import {
  AlertTriangle,
  ShieldAlert,
  Flame,
  Clock,
  MapPin,
  CheckCircle2,
  PlusCircle,
  Car,
  Wind,
  Layers,
  Sparkles
} from 'lucide-react';
import { submitIncident } from '../services/api';

export default function IncidentsView({ cityState, onTriggerSimulation }) {
  const incidents = cityState?.incidents || [];
  const [showReportModal, setShowReportModal] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    location: '',
    severity: 'Medium',
    expectedDelayMins: 15,
    advisory: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [reportSuccess, setReportSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.location) return;

    setSubmitting(true);
    try {
      await submitIncident(formData);
      setReportSuccess(true);
      setTimeout(() => {
        setReportSuccess(false);
        setShowReportModal(false);
        setFormData({ title: '', location: '', severity: 'Medium', expectedDelayMins: 15, advisory: '' });
      }, 1500);
    } catch (err) {
      console.error('Error reporting incident', err);
    } finally {
      setSubmitting(false);
    }
  };

  const getSeverityBadge = (severity) => {
    if (severity === 'Critical') return 'bg-red-500/20 text-red-400 border-red-500/40';
    if (severity === 'High') return 'bg-amber-500/20 text-amber-400 border-amber-500/40';
    if (severity === 'Medium') return 'bg-yellow-500/20 text-yellow-300 border-yellow-500/40';
    return 'bg-blue-500/20 text-blue-300 border-blue-500/40';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="glass-panel p-5 rounded-2xl border border-slate-800 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2">
              <AlertTriangle className="w-6 h-6 text-red-400" />
              Emergency Dispatch & Real-Time Incident Warning Network
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Live broadcast of collisions, weather blockages, signal faults, and automatic detour triggers.
            </p>
          </div>

          <button
            onClick={() => setShowReportModal(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs shadow-lg shadow-red-600/25 transition-all self-start md:self-auto"
          >
            <PlusCircle className="w-4 h-4" />
            Report Road Hazard
          </button>
        </div>
      </div>

      {/* Incidents Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <span>Active Incident Broadcasts</span>
            <span className="px-2 py-0.5 rounded-full bg-red-500/20 text-red-400 font-mono text-xs font-bold">
              {incidents.length} Active Events
            </span>
          </h2>
          <span className="text-xs text-slate-400">Auto-Refreshed via Emergency Telemetry</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {incidents.map((inc) => (
            <div
              key={inc.id}
              className="glass-panel p-5 rounded-2xl border border-slate-800 hover:border-slate-700 transition-all space-y-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="p-2.5 rounded-xl bg-red-500/10 text-red-400 mt-0.5">
                    <AlertTriangle className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-white">{inc.title}</h3>
                    <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3.5 h-3.5 text-slate-500" />
                      {inc.location}
                    </p>
                  </div>
                </div>

                <span className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold border ${getSeverityBadge(inc.severity)}`}>
                  {inc.severity}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 bg-slate-900/80 p-3 rounded-xl border border-slate-800 text-xs">
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-semibold block">Expected Delay</span>
                  <strong className="text-amber-400 font-mono text-sm block mt-0.5">
                    +{inc.expectedDelayMins} mins
                  </strong>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-semibold block">Status</span>
                  <strong className="text-slate-200 block mt-0.5">{inc.status}</strong>
                </div>
              </div>

              <div className="bg-slate-900/50 p-3 rounded-xl border border-slate-800/80 text-xs space-y-1">
                <span className="text-[10px] font-bold text-cyan-400 uppercase tracking-wider block">
                  💡 Automated Detour Advisory
                </span>
                <p className="text-slate-300 leading-relaxed">{inc.advisory}</p>
              </div>

              <div className="flex justify-between text-[10px] text-slate-500 pt-2 border-t border-slate-800/80">
                <span>Reported: {inc.reportedAgo}</span>
                <span className="text-emerald-400">Dispatched to Route Engine</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Report Incident Modal */}
      {showReportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="glass-panel max-w-lg w-full p-6 rounded-3xl border border-red-500/40 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-lg font-black text-white flex items-center gap-2">
                <PlusCircle className="w-5 h-5 text-red-400" />
                Report New Hazard to Smart City Dispatch
              </h3>
              <button onClick={() => setShowReportModal(false)} className="text-slate-400 hover:text-white font-bold">
                ✕
              </button>
            </div>

            {reportSuccess ? (
              <div className="py-8 text-center space-y-2">
                <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto animate-bounce" />
                <h4 className="text-base font-bold text-white">Hazard Dispatched!</h4>
                <p className="text-xs text-slate-400">Rerouting algorithms and incident maps have been updated.</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4 text-xs">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Incident Headline:</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Waterlogging on Expressway Exit 4"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-700 text-white rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-red-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Location / Landmark:</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Ring Road near Tech Hub Interchange"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-700 text-white rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-red-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-400 font-semibold mb-1">Severity Level:</label>
                    <select
                      value={formData.severity}
                      onChange={(e) => setFormData({ ...formData, severity: e.target.value })}
                      className="w-full bg-slate-900 border border-slate-700 text-white rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-red-500"
                    >
                      <option value="Low">Low</option>
                      <option value="Medium">Medium</option>
                      <option value="High">High</option>
                      <option value="Critical">Critical</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-400 font-semibold mb-1">Expected Delay (mins):</label>
                    <input
                      type="number"
                      min="2"
                      max="120"
                      value={formData.expectedDelayMins}
                      onChange={(e) => setFormData({ ...formData, expectedDelayMins: Number(e.target.value) })}
                      className="w-full bg-slate-900 border border-slate-700 text-white rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-red-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Detour Advisory:</label>
                  <textarea
                    rows={2}
                    placeholder="e.g., One lane closed. Divert via Outer Bypass."
                    value={formData.advisory}
                    onChange={(e) => setFormData({ ...formData, advisory: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-700 text-white rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-red-500"
                  />
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowReportModal(false)}
                    className="w-1/3 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-2/3 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold shadow-lg shadow-red-600/20"
                  >
                    {submitting ? 'Registering...' : 'Dispatch Alert'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
