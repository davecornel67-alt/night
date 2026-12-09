import React, { useState, useMemo } from 'react';
import { Room, Booking, RoomStatus, RoomType } from '../types';
import { 
  Search, 
  Filter, 
  Bed, 
  Key, 
  User, 
  Sparkles, 
  AlertTriangle, 
  CheckCircle2, 
  ChevronRight,
  Layers,
  ArrowRight,
  LogIn,
  LogOut,
  SlidersHorizontal,
  Info,
  Camera,
  Sliders
} from 'lucide-react';

interface RoomGridProps {
  rooms: Room[];
  bookings: Booking[];
  onSelectRoom: (room: Room) => void;
  onBookRoom: (room: Room) => void;
  onCheckInBooking: (booking: Booking) => void;
  onCheckOutBooking: (booking: Booking) => void;
  onUpdateHousekeeping: (roomId: string, status: string) => void;
  onEditChalet?: (room: Room) => void;
  selectedStatusFilter?: string;
  onClearStatusFilter?: () => void;
}

export const RoomGrid: React.FC<RoomGridProps> = ({
  rooms,
  bookings,
  onSelectRoom,
  onBookRoom,
  onCheckInBooking,
  onCheckOutBooking,
  onUpdateHousekeeping,
  onEditChalet,
  selectedStatusFilter,
  onClearStatusFilter,
}) => {
  const [selectedFloor, setSelectedFloor] = useState<number | 'all'>('all');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>(selectedStatusFilter || 'all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  React.useEffect(() => {
    if (selectedStatusFilter) {
      setStatusFilter(selectedStatusFilter);
    }
  }, [selectedStatusFilter]);

  // Booking map for quick lookup
  const bookingMap = useMemo(() => {
    const map = new Map<string, Booking>();
    bookings.forEach(b => {
      if (b.status === 'checked_in' || b.status === 'confirmed') {
        map.set(b.id, b);
      }
    });
    return map;
  }, [bookings]);

  // Filtered rooms
  const filteredRooms = useMemo(() => {
    return rooms.filter(room => {
      // Floor filter
      if (selectedFloor !== 'all' && room.floor !== selectedFloor) return false;

      // Status filter
      if (statusFilter !== 'all' && room.status !== statusFilter) return false;

      // Type filter
      if (selectedType !== 'all' && room.type !== selectedType) return false;

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const currentBooking = room.currentBookingId ? bookingMap.get(room.currentBookingId) : null;
        const matchesNumber = room.number.toLowerCase().includes(q);
        const matchesType = room.typeName.toLowerCase().includes(q);
        const matchesGuest = currentBooking?.guestName.toLowerCase().includes(q);
        if (!matchesNumber && !matchesType && !matchesGuest) return false;
      }

      return true;
    });
  }, [rooms, selectedFloor, statusFilter, selectedType, searchQuery, bookingMap]);

  const floors = [
    { id: 'all', label: 'All Floors' },
    { id: 1, label: 'Floor 1 • Garden' },
    { id: 2, label: 'Floor 2 • Balcony' },
    { id: 3, label: 'Floor 3 • Executive' },
    { id: 4, label: 'Floor 4 • Penthouse' },
  ];

  const statuses = [
    { id: 'all', label: 'All Status' },
    { id: 'available', label: 'Available', dotColor: 'bg-emerald-500' },
    { id: 'occupied', label: 'Occupied', dotColor: 'bg-indigo-600' },
    { id: 'reserved', label: 'Reserved', dotColor: 'bg-purple-500' },
    { id: 'cleaning', label: 'Cleaning', dotColor: 'bg-amber-500' },
    { id: 'maintenance', label: 'Maintenance', dotColor: 'bg-rose-500' },
  ];

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 mb-8">
      {/* Top Filter & Search Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
            <span>Room Availability Matrix</span>
            <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
              {filteredRooms.length} of {rooms.length} rooms
            </span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Real-time interactive inventory, instant booking, and digital keycard allocation
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Search Input */}
          <div className="relative min-w-[220px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search room #, guest, type..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs bg-slate-100 hover:bg-slate-200/60 focus:bg-white border border-transparent focus:border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all text-slate-900 placeholder:text-slate-400"
            />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs"
              >
                ✕
              </button>
            )}
          </div>

          {/* Floor Selector Pills */}
          <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs">
            {floors.map(floor => (
              <button
                key={floor.id}
                onClick={() => setSelectedFloor(floor.id as any)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                  selectedFloor === floor.id
                    ? 'bg-white text-slate-950 shadow-xs font-semibold'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {floor.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Status Bar Filter Pills */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-4 pb-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mr-1 flex items-center gap-1">
            <SlidersHorizontal className="w-3.5 h-3.5" /> Status:
          </span>
          {statuses.map(st => (
            <button
              key={st.id}
              onClick={() => {
                setStatusFilter(st.id);
                if (st.id === 'all' && onClearStatusFilter) onClearStatusFilter();
              }}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-medium border transition-all ${
                statusFilter === st.id
                  ? 'bg-slate-950 text-white border-slate-950 shadow-xs font-semibold'
                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {st.dotColor && <span className={`w-2 h-2 rounded-full ${st.dotColor}`} />}
              <span>{st.label}</span>
              <span className="text-[10px] opacity-70 ml-0.5">
                ({st.id === 'all' ? rooms.length : rooms.filter(r => r.status === st.id).length})
              </span>
            </button>
          ))}
        </div>

        {/* Room Type Filter */}
        <select
          value={selectedType}
          onChange={e => setSelectedType(e.target.value)}
          className="text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
        >
          <option value="all">All Room Types</option>
          <option value="standard">Standard King & Twin</option>
          <option value="deluxe">Deluxe Rooms</option>
          <option value="suite">Suites</option>
          <option value="executive">Executive Club</option>
          <option value="presidential">Presidential & Sky Villa</option>
        </select>
      </div>

      {/* Rooms Grid */}
      {filteredRooms.length === 0 ? (
        <div className="py-16 text-center text-slate-400">
          <Bed className="w-12 h-12 mx-auto text-slate-300 mb-3" />
          <p className="text-base font-medium text-slate-800">No rooms match your filter criteria</p>
          <p className="text-xs text-slate-400 mt-1">Try selecting "All Floors" or resetting status filter</p>
          <button
            onClick={() => {
              setSelectedFloor('all');
              setStatusFilter('all');
              setSelectedType('all');
              setSearchQuery('');
              if (onClearStatusFilter) onClearStatusFilter();
            }}
            className="mt-4 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition-colors"
          >
            Reset All Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mt-4">
          {filteredRooms.map(room => {
            const currentBooking = room.currentBookingId ? bookingMap.get(room.currentBookingId) : null;

            // Status theme configs
            const statusConfig = {
              available: {
                badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
                border: 'border-slate-200 hover:border-emerald-300',
                indicator: 'bg-emerald-500',
                label: 'Available',
              },
              occupied: {
                badge: 'bg-indigo-50 text-indigo-700 border-indigo-200',
                border: 'border-indigo-100 hover:border-indigo-300',
                indicator: 'bg-indigo-600',
                label: 'Occupied',
              },
              reserved: {
                badge: 'bg-indigo-50 text-indigo-700 border-indigo-200',
                border: 'border-slate-200 hover:border-indigo-300',
                indicator: 'bg-indigo-500',
                label: 'Reserved',
              },
              cleaning: {
                badge: 'bg-amber-50 text-amber-700 border-amber-200',
                border: 'border-amber-100 hover:border-amber-300',
                indicator: 'bg-amber-500',
                label: `Cleaning (${room.housekeeping})`,
              },
              maintenance: {
                badge: 'bg-rose-50 text-rose-700 border-rose-200',
                border: 'border-rose-100 hover:border-rose-300',
                indicator: 'bg-rose-500',
                label: 'Out of Order',
              },
            }[room.status];

            return (
              <div
                key={room.id}
                className={`bg-white rounded-2xl border ${statusConfig.border} shadow-xs hover:shadow-md transition-all flex flex-col overflow-hidden group`}
              >
                {/* Room Image & Header Banner */}
                <div className="relative h-36 w-full overflow-hidden bg-slate-100">
                  <img
                    src={room.imageUrl}
                    alt={room.typeName}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent" />

                  {/* Room Number & Floor */}
                  <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                    <span className="px-2.5 py-1 bg-slate-950/90 backdrop-blur-xs text-white text-xs font-bold rounded-lg border border-slate-800 shadow-xs font-mono">
                      #{room.number}
                    </span>
                    <span className="px-2 py-1 bg-slate-950/70 backdrop-blur-xs text-slate-300 text-[10px] font-medium rounded-lg border border-slate-800/60">
                      Floor {room.floor}
                    </span>
                  </div>

                  {/* Status Badge */}
                  <div className="absolute top-2.5 right-2.5">
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold border backdrop-blur-xs bg-white/95 ${statusConfig.badge} shadow-xs`}>
                      <span className={`w-2 h-2 rounded-full ${statusConfig.indicator} ${room.status === 'available' ? 'animate-pulse' : ''}`} />
                      <span>{statusConfig.label}</span>
                    </span>
                  </div>

                  {/* Room Price in Banner Bottom */}
                  <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-end justify-between text-white">
                    <div>
                      <p className="text-xs font-semibold leading-snug drop-shadow-xs line-clamp-1">
                        {room.typeName}
                      </p>
                      <p className="text-[10px] text-slate-300 drop-shadow-xs">
                        {room.bedType} • {room.sizeSqFt} sq ft
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="text-sm font-bold font-mono drop-shadow-xs text-indigo-300">
                        R{room.basePrice.toLocaleString()}
                      </span>
                      <span className="text-[10px] text-slate-300">/night</span>
                    </div>
                  </div>
                </div>

                {/* Card Body Information */}
                <div className="p-3.5 flex-1 flex flex-col justify-between">
                  {/* Current Booking / Occupancy Banner */}
                  <div className="mb-3">
                    {room.status === 'occupied' && currentBooking && (
                      <div className="bg-indigo-50/70 border border-indigo-100 rounded-xl p-2.5 text-xs">
                        <div className="flex items-center justify-between font-semibold text-indigo-950">
                          <span className="flex items-center gap-1 truncate">
                            <User className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                            <span className="truncate">{currentBooking.guestName}</span>
                          </span>
                          <span className="font-mono text-[11px] text-indigo-600 bg-white px-1.5 py-0.5 rounded border border-indigo-200">
                            {room.keyCardAssigned || 'Key OK'}
                          </span>
                        </div>
                        <div className="text-[11px] text-indigo-700/80 mt-1 flex items-center justify-between">
                          <span>Dep: {currentBooking.checkOut}</span>
                          <span>{currentBooking.adults} Adults</span>
                        </div>
                      </div>
                    )}

                    {room.status === 'reserved' && currentBooking && (
                      <div className="bg-indigo-50/70 border border-indigo-100 rounded-xl p-2.5 text-xs">
                        <div className="flex items-center justify-between font-semibold text-indigo-950">
                          <span className="flex items-center gap-1 truncate">
                            <User className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                            <span className="truncate">{currentBooking.guestName}</span>
                          </span>
                          <span className="text-[10px] bg-indigo-200/80 text-indigo-900 px-1.5 py-0.2 rounded font-semibold">
                            Today Arrival
                          </span>
                        </div>
                        <div className="text-[11px] text-indigo-700/80 mt-1">
                          Booking ID: {currentBooking.id}
                        </div>
                      </div>
                    )}

                    {room.status === 'cleaning' && (
                      <div className="bg-amber-50/70 border border-amber-100 rounded-xl p-2.5 text-xs">
                        <div className="flex items-center justify-between text-amber-900 font-medium">
                          <span className="flex items-center gap-1">
                            <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                            <span>Status: {room.housekeeping.replace('_', ' ').toUpperCase()}</span>
                          </span>
                        </div>
                        <p className="text-[11px] text-amber-700/80 mt-0.5">
                          {room.assignedHousekeeper ? `Staff: ${room.assignedHousekeeper}` : 'Unassigned - Needs Attendant'}
                        </p>
                      </div>
                    )}

                    {room.status === 'available' && (
                      <div className="bg-emerald-50/50 border border-emerald-100/60 rounded-xl p-2.5 text-xs">
                        <div className="flex items-center gap-1.5 text-emerald-800 font-medium">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Inspected & Ready for Guests</span>
                        </div>
                        <p className="text-[11px] text-emerald-600/80 mt-0.5">
                          Max capacity: {room.capacity.adults} Adults, {room.capacity.children} Kids
                        </p>
                      </div>
                    )}

                    {room.status === 'maintenance' && (
                      <div className="bg-rose-50/70 border border-rose-100 rounded-xl p-2.5 text-xs">
                        <div className="flex items-center gap-1.5 text-rose-800 font-medium">
                          <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
                          <span>HVAC Servicing Scheduled</span>
                        </div>
                        <p className="text-[11px] text-rose-600/80 mt-0.5">
                          Blocked from reservations
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Amenities Chips */}
                  <div className="flex flex-wrap gap-1 mb-3">
                    {room.amenities.slice(0, 3).map((amenity, idx) => (
                      <span
                        key={idx}
                        className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md font-medium truncate max-w-[130px]"
                      >
                        {amenity}
                      </span>
                    ))}
                    {room.amenities.length > 3 && (
                      <span className="text-[10px] text-slate-400 self-center">
                        +{room.amenities.length - 3}
                      </span>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div className="pt-2 border-t border-slate-100 flex items-center gap-2">
                    <button
                      onClick={() => onSelectRoom(room)}
                      className="flex-1 py-2 px-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold flex items-center justify-center gap-1 transition-colors"
                      title="Inspect Room Details"
                    >
                      <Info className="w-3.5 h-3.5" />
                      <span>Details</span>
                    </button>

                    {onEditChalet && (
                      <button
                        onClick={() => onEditChalet(room)}
                        className="py-2 px-2.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold flex items-center justify-center gap-1 transition-colors border border-indigo-200/60"
                        title="Admin: Edit Chalet Details & Photos"
                      >
                        <Camera className="w-3.5 h-3.5 text-indigo-600" />
                        <span className="hidden sm:inline">Edit</span>
                      </button>
                    )}

                    {room.status === 'available' && (
                      <button
                        onClick={() => onBookRoom(room)}
                        className="flex-1 py-2 px-2 rounded-xl bg-slate-950 hover:bg-slate-800 text-white text-xs font-semibold flex items-center justify-center gap-1 transition-all shadow-xs"
                      >
                        <span>Book</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    )}

                    {room.status === 'reserved' && currentBooking && (
                      <button
                        onClick={() => onCheckInBooking(currentBooking)}
                        className="flex-1 py-2 px-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center justify-center gap-1 transition-all shadow-xs"
                      >
                        <LogIn className="w-3.5 h-3.5" />
                        <span>Check-In</span>
                      </button>
                    )}

                    {room.status === 'occupied' && currentBooking && (
                      <button
                        onClick={() => onCheckOutBooking(currentBooking)}
                        className="flex-1 py-2 px-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center justify-center gap-1 transition-all shadow-xs"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Checkout</span>
                      </button>
                    )}

                    {room.status === 'cleaning' && (
                      <button
                        onClick={() => onUpdateHousekeeping(room.id, 'clean')}
                        className="flex-1 py-2 px-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold flex items-center justify-center gap-1 transition-all shadow-xs"
                        title="Mark Clean & Ready"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Mark Ready</span>
                      </button>
                    )}

                    {room.status === 'maintenance' && (
                      <button
                        onClick={() => onUpdateHousekeeping(room.id, 'clean')}
                        className="flex-1 py-2 px-2 rounded-xl bg-slate-700 hover:bg-slate-600 text-white text-xs font-semibold flex items-center justify-center gap-1 transition-all shadow-xs"
                      >
                        <span>Restore</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
