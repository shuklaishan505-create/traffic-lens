import React, { useState, useEffect } from 'react';
import { Database, ExternalLink, ShieldCheck, CheckCircle2, AlertTriangle, X, FileText, Info } from 'lucide-react';
import { fetchDataSources } from '../services/api';

export default function DataSourcesModal({ isOpen, onClose }) {
  const [sources, setSources] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isOpen) {
      fetchDataSources()
        .then(res => {
          if (res.success) setSources(res.sources);
        })
        .catch(err => console.error('Error fetching data sources', err))
        .finally(() => setLoading(false));
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
      <div className="glass-panel max-w-2xl w-full p-6 rounded-3xl border border-cyan-500/40 shadow-2xl space-y-5 max-h-[85vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-cyan-500/10 text-cyan-400">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-black text-white">
                Official Data Sources & Transparency Policy
              </h3>
              <p className="text-xs text-slate-400">
                Delhi Open Transit Data (OTD) Integration & Prototype Demarcation
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Data Policy Summary Card */}
        <div className="bg-slate-900/90 p-4 rounded-2xl border border-slate-800 space-y-2 text-xs text-slate-300 leading-relaxed">
          <div className="flex items-center gap-2 text-cyan-300 font-bold">
            <Info className="w-4 h-4" />
            <span>Strict Truth in Transit Data Policy:</span>
          </div>
          <p>
            Public transit routes, stops, coordinates, trip identifiers, and timetables are loaded directly from the official <strong>Delhi Open Transit Data (OTD) GTFS static repository</strong> (<a href="https://otd.delhi.gov.in/" target="_blank" rel="noreferrer" className="text-cyan-400 underline inline-flex items-center gap-0.5">otd.delhi.gov.in <ExternalLink className="w-3 h-3" /></a>).
          </p>
          <p className="text-slate-400 text-[11px]">
            Per official OTD guidelines, stop_times are approximate schedule estimates generated assuming standard transit velocity. Live vehicle GPS positions require an authorized private API key (set in <code>.env</code> as <code>OTD_REALTIME_API_KEY</code>). In its absence, simulated crowd occupancy and delay telemetry are clearly labeled.
          </p>
        </div>

        {/* Sources Matrix Grid */}
        <div className="space-y-3">
          {sources.map((src, idx) => (
            <div
              key={idx}
              className={`p-4 rounded-2xl border text-xs space-y-2 ${
                src.isReal
                  ? 'bg-slate-900 border-emerald-500/40 shadow-sm shadow-emerald-500/10'
                  : 'bg-slate-900 border-slate-800'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-white text-sm">{src.category}</span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                      src.isReal ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                    }`}>
                      {src.type}
                    </span>
                  </div>
                  <p className="text-slate-300 font-medium mt-0.5">Provider: {src.provider}</p>
                </div>

                <span className="text-[11px] text-slate-400 font-mono">
                  {src.status}
                </span>
              </div>

              {src.filesUsed && (
                <div className="flex items-center gap-1.5 flex-wrap text-[10px]">
                  <span className="text-slate-400 font-bold">GTFS Files:</span>
                  {src.filesUsed.map((f, i) => (
                    <span key={i} className="px-1.5 py-0.2 rounded bg-slate-800 text-cyan-300 font-mono">
                      {f}
                    </span>
                  ))}
                </div>
              )}

              <p className="text-[11px] text-slate-400 italic bg-slate-950/60 p-2 rounded-lg">
                💡 {src.disclaimer}
              </p>
            </div>
          ))}
        </div>

        <div className="pt-2">
          <button
            onClick={onClose}
            className="w-full py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs shadow-lg shadow-cyan-500/20"
          >
            Understood & Close
          </button>
        </div>
      </div>
    </div>
  );
}
