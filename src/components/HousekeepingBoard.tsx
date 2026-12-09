import React, { useState } from 'react';
import { Room, HousekeepingStatus } from '../types';
import { 
  Sparkles, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  UserCheck, 
  ArrowRight,
  ShieldCheck,
  Bed,
  RefreshCw
} from 'lucide-react';

interface HousekeepingBoardProps {
  rooms: Room[];
  onUpdateHousekeeping: (roomId: string, status: HousekeepingStatus, housekeeper?: string) => void;
}

export const HousekeepingBoard: React.FC<HousekeepingBoardProps> = ({
  rooms,
  onUpdateHousekeeping,
}) => {
  const [selectedStaff, setSelectedStaff] = useState<Record<string, string>>({});

  const staffList = [
    'Maria Santos',
    'Elena Rostova',
    'David Miller',
    'Amina Diallo',
    'Carlos Mendoza',
  ];

  const columns: {
    id: HousekeepingStatus;
    title: string;
    subtitle: string;
    badgeBg: string;
    badgeText: string;
    borderColor: string;
  }[] = [
    {
      id: 'dirty',
      title: 'Turnover / Dirty',
      subtitle: 'Awaiting room attendant assignment',
      badgeBg: 'bg-rose-100',
      badgeText: 'text-rose-800',
      borderColor: 'border-slate-200',
    },
    {
      id: 'in_progress',
      title: 'In Progress',
      subtitle: 'Linens stripped, deep sanitation active',
      badgeBg: 'bg-amber-100',
      badgeText: 'text-amber-800',
      borderColor: 'border-amber-200',
    },
    {
      id: 'clean',
      title: 'Cleaned / Verification',
      subtitle: 'Finished cleaning, awaiting supervisor',
      badgeBg: 'bg-indigo-100',
      badgeText: 'text-indigo-800',
      borderColor: 'border-indigo-100',
    },
    {
      id: 'inspected',
      title: 'Inspected & Ready',
      subtitle: 'White-glove certified, open for check-in',
      badgeBg: 'bg-emerald-100',
      badgeText: 'text-emerald-800',
      borderColor: 'border-emerald-200',
    },
  ];

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 mb-8">
      <div className="pb-4 border-b border-slate-200">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-indigo-600" />
          <h2 className="text-xl font-bold tracking-tight text-slate-900">
            Housekeeping & Room Turnover Board
          </h2>
        </div>
        <p className="text-xs text-slate-400 mt-0.5">
          Live coordination between floor attendants, supervisor inspection, and front desk ready status
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-5">
        {columns.map(col => {
          const colRooms = rooms.filter(r => r.housekeeping === col.id);

          return (
            <div
              key={col.id}
              className={`bg-slate-50/70 rounded-2xl border ${col.borderColor} p-3.5 flex flex-col min-h-[380px]`}
            >
              {/* Column Header */}
              <div className="flex items-center justify-between pb-2.5 border-b border-slate-200/80 mb-3">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">{col.title}</h3>
                  <p className="text-[10px] text-slate-400">{col.subtitle}</p>
                </div>
                <span className={`text-xs font-mono font-bold px-2 py-0.5 rounded-full ${col.badgeBg} ${col.badgeText}`}>
                  {colRooms.length}
                </span>
              </div>

              {/* Cards List */}
              <div className="space-y-3 flex-1 overflow-y-auto max-h-[500px] pr-0.5">
                {colRooms.length === 0 ? (
                  <div className="h-32 flex flex-col items-center justify-center text-center text-slate-400 text-xs border border-dashed border-slate-200 rounded-xl">
                    <span>No rooms in this state</span>
                  </div>
                ) : (
                  colRooms.map(room => (
                    <div
                      key={room.id}
                      className="bg-white rounded-xl border border-slate-200 p-3.5 shadow-2xs hover:shadow-xs transition-shadow"
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono font-bold text-sm text-slate-900">
                            #{room.number}
                          </span>
                          <span className="text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.2 rounded-md">
                            Fl {room.floor}
                          </span>
                        </div>
                        <span className="text-[11px] font-semibold text-slate-400">
                          {room.bedType}
                        </span>
                      </div>

                      <p className="text-xs text-slate-700 font-medium truncate" title={room.typeName}>
                        {room.typeName}
                      </p>

                      {/* Staff Assigned */}
                      <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                        <div className="flex items-center gap-1 text-slate-500 text-[11px]">
                          <UserCheck className="w-3.5 h-3.5 text-slate-400" />
                          <span>{room.assignedHousekeeper || 'Unassigned'}</span>
                        </div>

                        {/* Staff picker if dirty or in progress */}
                        {(col.id === 'dirty' || col.id === 'in_progress') && (
                          <select
                            value={selectedStaff[room.id] || room.assignedHousekeeper || ''}
                            onChange={e => {
                              const val = e.target.value;
                              setSelectedStaff(prev => ({ ...prev, [room.id]: val }));
                              onUpdateHousekeeping(room.id, room.housekeeping, val);
                            }}
                            className="text-[10px] bg-slate-50 border border-slate-200 rounded-lg px-1.5 py-0.5 text-slate-700 focus:outline-none"
                          >
                            <option value="">Assign Staff</option>
                            {staffList.map(name => (
                              <option key={name} value={name}>
                                {name}
                              </option>
                            ))}
                          </select>
                        )}
                      </div>

                      {/* Advance Stage Button */}
                      <div className="mt-2.5 pt-2 border-t border-slate-100 flex gap-1">
                        {col.id === 'dirty' && (
                          <button
                            onClick={() =>
                              onUpdateHousekeeping(
                                room.id,
                                'in_progress',
                                selectedStaff[room.id] || room.assignedHousekeeper || 'Maria Santos'
                              )
                            }
                            className="w-full py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-[11px] font-semibold flex items-center justify-center gap-1 transition-colors"
                          >
                            <span>Start Cleaning</span>
                            <ArrowRight className="w-3 h-3" />
                          </button>
                        )}

                        {col.id === 'in_progress' && (
                          <button
                            onClick={() => onUpdateHousekeeping(room.id, 'clean', room.assignedHousekeeper)}
                            className="w-full py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-[11px] font-semibold flex items-center justify-center gap-1 transition-colors"
                          >
                            <span>Mark Cleaned</span>
                            <ArrowRight className="w-3 h-3" />
                          </button>
                        )}

                        {col.id === 'clean' && (
                          <button
                            onClick={() => onUpdateHousekeeping(room.id, 'inspected', room.assignedHousekeeper)}
                            className="w-full py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[11px] font-semibold flex items-center justify-center gap-1 transition-colors"
                          >
                            <ShieldCheck className="w-3.5 h-3.5" />
                            <span>Certify & Inspect</span>
                          </button>
                        )}

                        {col.id === 'inspected' && (
                          <div className="w-full py-1.5 text-center text-[11px] font-medium text-emerald-700 bg-emerald-50 rounded-lg flex items-center justify-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Ready for Check-In</span>
                          </div>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
