import React from 'react';
import { CheckCircle2, AlertTriangle, Info, Sparkles, X } from 'lucide-react';

export default function ToastNotification({ toast, onClose }) {
  if (!toast) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 max-w-sm w-full animate-bounce duration-500">
      <div className={`p-4 rounded-2xl border shadow-2xl backdrop-blur-md flex items-start gap-3 ${
        toast.type === 'error' ? 'bg-red-950/90 border-red-500/50 text-red-200 shadow-red-500/20' :
        toast.type === 'warning' ? 'bg-amber-950/90 border-amber-500/50 text-amber-200 shadow-amber-500/20' :
        toast.type === 'info' ? 'bg-blue-950/90 border-cyan-500/50 text-cyan-200 shadow-cyan-500/20' :
        'bg-slate-900/95 border-emerald-500/50 text-emerald-200 shadow-emerald-500/20'
      }`}>
        <div className="p-1 rounded-lg bg-white/10 shrink-0 mt-0.5">
          {toast.type === 'error' ? <AlertTriangle className="w-4 h-4 text-red-400" /> :
           toast.type === 'warning' ? <AlertTriangle className="w-4 h-4 text-amber-400" /> :
           <Sparkles className="w-4 h-4 text-cyan-400" />}
        </div>

        <div className="flex-1 text-xs">
          <h4 className="font-bold text-white text-sm">{toast.title || 'System Notification'}</h4>
          <p className="mt-0.5 opacity-90 leading-relaxed">{toast.message}</p>
        </div>

        <button onClick={onClose} className="text-slate-400 hover:text-white text-xs font-bold p-1">
          ✕
        </button>
      </div>
    </div>
  );
}
