import React from 'react';
import { 
  HotelStats 
} from '../types';
import { 
  Bed, 
  CheckCircle2, 
  Clock, 
  DollarSign, 
  Sparkles, 
  Users,
  TrendingUp,
  AlertCircle
} from 'lucide-react';

interface StatsBarProps {
  stats: HotelStats | null;
  onFilterByStatus?: (status: string) => void;
}

export const StatsBar: React.FC<StatsBarProps> = ({ stats, onFilterByStatus }) => {
  if (!stats) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mb-6 animate-pulse">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="bg-white rounded-2xl h-24 border border-slate-200 p-4" />
        ))}
      </div>
    );
  }

  return (
    <section className="mb-6">
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {/* 1. Available Rooms */}
        <div 
          onClick={() => onFilterByStatus?.('available')}
          className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs hover:border-emerald-300 hover:shadow-sm cursor-pointer transition-all group"
        >
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-[10px] uppercase tracking-widest font-semibold text-slate-400">Available</span>
            <div className="w-7 h-7 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center group-hover:scale-105 transition-transform">
              <Bed className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-bold font-sans text-slate-950">{stats.availableRooms}</span>
            <span className="text-xs font-medium text-slate-400">/ {stats.totalRooms} rooms</span>
          </div>
          <div className="mt-2 w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
            <div 
              className="bg-emerald-500 h-full rounded-full transition-all duration-500"
              style={{ width: `${(stats.availableRooms / stats.totalRooms) * 100}%` }}
            />
          </div>
        </div>

        {/* 2. Occupancy Rate */}
        <div 
          onClick={() => onFilterByStatus?.('occupied')}
          className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs hover:border-indigo-300 hover:shadow-sm cursor-pointer transition-all group"
        >
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-[10px] uppercase tracking-widest font-semibold text-slate-400">Occupancy</span>
            <div className="w-7 h-7 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center group-hover:scale-105 transition-transform">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-bold font-sans text-slate-950">{stats.occupancyRate}%</span>
            <span className="text-xs font-medium text-slate-400">
              ({stats.occupiedRooms + stats.reservedRooms} booked)
            </span>
          </div>
          <div className="mt-2 w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
            <div 
              className="bg-indigo-600 h-full rounded-full transition-all duration-500"
              style={{ width: `${Math.min(100, stats.occupancyRate)}%` }}
            />
          </div>
        </div>

        {/* 3. Today's Arrivals */}
        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs hover:border-slate-300 hover:shadow-sm transition-all group">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-[10px] uppercase tracking-widest font-semibold text-slate-400">Check-ins</span>
            <div className="w-7 h-7 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center group-hover:scale-105 transition-transform">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-bold font-sans text-slate-950">{stats.todayArrivals}</span>
            <span className="text-xs font-medium text-slate-700 bg-slate-100 px-1.5 py-0.5 rounded-md">
              Today
            </span>
          </div>
          <p className="mt-2 text-[11px] text-slate-400 truncate">
            Front desk arrivals queue
          </p>
        </div>

        {/* 4. Today's Departures */}
        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs hover:border-slate-300 hover:shadow-sm transition-all group">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-[10px] uppercase tracking-widest font-semibold text-slate-400">Check-outs</span>
            <div className="w-7 h-7 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center group-hover:scale-105 transition-transform">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-bold font-sans text-slate-950">{stats.todayDepartures}</span>
            <span className="text-xs font-medium text-slate-700 bg-slate-100 px-1.5 py-0.5 rounded-md">
              Pending
            </span>
          </div>
          <p className="mt-2 text-[11px] text-slate-400 truncate">
            Scheduled room release
          </p>
        </div>

        {/* 5. Housekeeping & Maintenance */}
        <div 
          onClick={() => onFilterByStatus?.('cleaning')}
          className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs hover:border-amber-300 hover:shadow-sm cursor-pointer transition-all group"
        >
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-[10px] uppercase tracking-widest font-semibold text-slate-400">Housekeeping</span>
            <div className="w-7 h-7 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center group-hover:scale-105 transition-transform">
              <Sparkles className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-bold font-sans text-slate-950">{stats.cleaningRooms}</span>
            <span className="text-xs font-medium text-amber-800 bg-amber-50 px-1.5 py-0.5 rounded-md">
              Cleaning
            </span>
            {stats.maintenanceRooms > 0 && (
              <span className="text-[10px] text-rose-600 font-semibold bg-rose-50 px-1 rounded">
                +{stats.maintenanceRooms}
              </span>
            )}
          </div>
          <p className="mt-2 text-[11px] text-slate-400 truncate">
            Turnover queue
          </p>
        </div>

        {/* 6. In-House Guests & Revenue */}
        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs hover:border-indigo-300 hover:shadow-sm transition-all group">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-[10px] uppercase tracking-widest font-semibold text-slate-400">In-House Guests</span>
            <div className="w-7 h-7 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center group-hover:scale-105 transition-transform">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-bold font-sans text-slate-950">{stats.activeGuestsCount}</span>
            <span className="text-xs font-medium text-slate-400">guests</span>
          </div>
          <div className="mt-2 text-[11px] text-slate-500 flex items-center gap-1 font-mono">
            <span className="text-emerald-700 font-semibold">R{stats.projectedRevenue.toLocaleString()}</span>
            <span className="text-slate-400">active revenue</span>
          </div>
        </div>
      </div>
    </section>
  );
};
