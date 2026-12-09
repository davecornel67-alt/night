import React from 'react';
import { ActivityLog } from '../types';
import { 
  Activity, 
  LogIn, 
  LogOut, 
  CalendarCheck, 
  Sparkles, 
  Wrench, 
  Clock,
  Radio
} from 'lucide-react';

interface ActivityFeedProps {
  activities: ActivityLog[];
}

export const ActivityFeed: React.FC<ActivityFeedProps> = ({ activities }) => {
  const getIcon = (type: ActivityLog['type']) => {
    switch (type) {
      case 'booking_created':
        return <CalendarCheck className="w-3.5 h-3.5 text-emerald-600" />;
      case 'check_in':
        return <LogIn className="w-3.5 h-3.5 text-purple-600" />;
      case 'check_out':
        return <LogOut className="w-3.5 h-3.5 text-indigo-600" />;
      case 'housekeeping_updated':
        return <Sparkles className="w-3.5 h-3.5 text-amber-600" />;
      case 'room_status_changed':
        return <Activity className="w-3.5 h-3.5 text-sky-600" />;
      default:
        return <Clock className="w-3.5 h-3.5 text-stone-500" />;
    }
  };

  const formatRelativeTime = (isoString: string) => {
    const diffMs = Date.now() - new Date(isoString).getTime();
    const diffSec = Math.floor(diffMs / 1000);
    if (diffSec < 15) return 'Just now';
    if (diffSec < 60) return `${diffSec}s ago`;
    const diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) return `${diffMin}m ago`;
    const diffHr = Math.floor(diffMin / 60);
    if (diffHr < 24) return `${diffHr}h ago`;
    return new Date(isoString).toLocaleDateString();
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 mb-8">
      <div className="flex items-center justify-between pb-3 border-b border-slate-200">
        <div className="flex items-center gap-2">
          <Radio className="w-4 h-4 text-emerald-600 animate-pulse" />
          <h3 className="text-sm font-bold text-slate-900 tracking-tight">
            Live Real-Time Activity Ticker
          </h3>
        </div>
        <span className="text-[11px] text-slate-400 font-mono">
          Auto-synchronized across sessions
        </span>
      </div>

      <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto mt-2 pr-1">
        {activities.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-400">
            No recent activity recorded
          </div>
        ) : (
          activities.map(act => (
            <div key={act.id} className="py-2.5 flex items-start justify-between gap-3 text-xs">
              <div className="flex items-start gap-2.5">
                <div className="p-1.5 rounded-xl bg-slate-100 shrink-0 mt-0.5">
                  {getIcon(act.type)}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900">{act.title}</span>
                    <span className="text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.2 rounded-md font-medium">
                      {act.actor}
                    </span>
                    {act.roomNumber && (
                      <span className="text-[10px] font-mono font-semibold text-indigo-800 bg-indigo-50 px-1.5 py-0.2 rounded-md">
                        Room #{act.roomNumber}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-600 mt-0.5 leading-snug">
                    {act.description}
                  </p>
                </div>
              </div>

              <span className="text-[10px] text-slate-400 font-mono shrink-0">
                {formatRelativeTime(act.timestamp)}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
