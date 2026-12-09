import React, { useState } from 'react';
import { Room, Booking, RoomStatus } from '../types';
import { updateRoomStatus } from '../services/api';
import { 
  X, 
  Bed, 
  Maximize2, 
  Users, 
  DollarSign, 
  Sparkles, 
  Wrench, 
  CheckCircle2, 
  AlertTriangle,
  User,
  Key,
  ShieldCheck,
  CalendarPlus,
  Sliders,
  Camera
} from 'lucide-react';

interface RoomDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  room: Room | null;
  currentBooking?: Booking | null;
  onBookRoom: (room: Room) => void;
  onStatusUpdated: () => void;
  onEditChalet?: (room: Room) => void;
}

export const RoomDetailModal: React.FC<RoomDetailModalProps> = ({
  isOpen,
  onClose,
  room,
  currentBooking,
  onBookRoom,
  onStatusUpdated,
  onEditChalet,
}) => {
  if (!isOpen || !room) return null;

  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  const handleStatusChange = async (newStatus: RoomStatus) => {
    setIsUpdatingStatus(true);
    try {
      await updateRoomStatus(room.id, newStatus);
      onStatusUpdated();
    } catch (err: any) {
      alert(err.message || 'Failed to update room status');
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/40 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-2xl w-full overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Room Banner */}
        <div className="relative h-64 w-full bg-slate-900">
          <img
            src={room.imageUrl}
            alt={room.typeName}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/30 to-transparent" />

          {/* Top Banner Actions */}
          <div className="absolute top-4 right-4 flex items-center gap-2">
            {onEditChalet && (
              <button
                onClick={() => {
                  onClose();
                  onEditChalet(room);
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-900/80 hover:bg-slate-900 text-indigo-300 hover:text-white backdrop-blur-xs text-xs font-semibold border border-white/20 transition-all shadow-xs"
                title="Edit Chalet Details & Photos"
              >
                <Camera className="w-3.5 h-3.5" />
                <span>Edit Chalet & Photos</span>
              </button>
            )}
            <button
              onClick={onClose}
              className="p-2 rounded-full bg-slate-900/70 hover:bg-slate-900 text-white backdrop-blur-xs transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Room Title on Banner */}
          <div className="absolute bottom-4 left-6 right-6 flex items-end justify-between text-white">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="font-mono text-sm font-semibold bg-indigo-600 text-white px-2.5 py-0.5 rounded-lg">
                  Room #{room.number}
                </span>
                <span className="text-xs bg-white/20 backdrop-blur-xs text-white px-2 py-0.5 rounded-lg font-medium">
                  Floor {room.floor}
                </span>
              </div>
              <h2 className="text-2xl font-bold tracking-tight text-white">
                {room.typeName}
              </h2>
            </div>
            <div className="text-right">
              <span className="text-2xl font-bold font-mono text-indigo-300">
                R{room.basePrice.toLocaleString()}
              </span>
              <span className="text-xs text-slate-300 font-medium"> / night</span>
            </div>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-6 text-xs text-slate-700 max-h-[60vh] overflow-y-auto">
          {/* Key Specs Row */}
          <div className="grid grid-cols-3 gap-3 bg-slate-50 p-3.5 rounded-2xl border border-slate-200 text-center">
            <div>
              <span className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold block mb-0.5">
                Bed Layout
              </span>
              <span className="font-semibold text-slate-900 text-xs flex items-center justify-center gap-1">
                <Bed className="w-3.5 h-3.5 text-indigo-600" />
                {room.bedType}
              </span>
            </div>

            <div>
              <span className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold block mb-0.5">
                Dimensions
              </span>
              <span className="font-semibold text-slate-900 text-xs flex items-center justify-center gap-1">
                <Maximize2 className="w-3.5 h-3.5 text-indigo-600" />
                {room.sizeSqFt} sq ft
              </span>
            </div>

            <div>
              <span className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold block mb-0.5">
                Max Capacity
              </span>
              <span className="font-semibold text-slate-900 text-xs flex items-center justify-center gap-1">
                <Users className="w-3.5 h-3.5 text-indigo-600" />
                {room.capacity.adults} Adults, {room.capacity.children} Kids
              </span>
            </div>
          </div>

          {/* Description */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
              Description & Ambience
            </h3>
            <p className="text-slate-600 leading-relaxed text-xs">
              {room.description}
            </p>
          </div>

          {/* Amenities */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
              Room Amenities & Features
            </h3>
            <div className="flex flex-wrap gap-2">
              {room.amenities.map((amenity, i) => (
                <span
                  key={i}
                  className="px-2.5 py-1 bg-slate-100 text-slate-700 rounded-xl text-xs font-medium border border-slate-200"
                >
                  ✓ {amenity}
                </span>
              ))}
            </div>
          </div>

          {/* Current Occupancy Information */}
          {currentBooking && (
            <div className="p-4 rounded-2xl bg-indigo-50/60 border border-indigo-200">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-indigo-950 flex items-center gap-1.5">
                  <User className="w-4 h-4 text-indigo-600" />
                  <span>Current Reservation Details</span>
                </span>
                <span className="font-mono text-xs font-semibold text-indigo-800 bg-white px-2 py-0.5 rounded-lg border border-indigo-200">
                  {currentBooking.id}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs text-indigo-950">
                <div>
                  <span className="text-indigo-600/80 text-[10px] block font-medium">Guest Name</span>
                  <span className="font-semibold">{currentBooking.guestName}</span>
                </div>
                <div>
                  <span className="text-indigo-600/80 text-[10px] block font-medium">Dates</span>
                  <span className="font-semibold">{currentBooking.checkIn} → {currentBooking.checkOut}</span>
                </div>
                <div>
                  <span className="text-indigo-600/80 text-[10px] block font-medium">Contact</span>
                  <span>{currentBooking.guestEmail}</span>
                </div>
                <div>
                  <span className="text-indigo-600/80 text-[10px] block font-medium">Keycard Code</span>
                  <span className="font-mono font-bold text-emerald-700">
                    {room.keyCardAssigned || currentBooking.keyCardCode || 'Not Issued'}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Staff Status Override Controls */}
          <div className="pt-4 border-t border-slate-200">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
              Front Desk Operational Status Override
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <button
                onClick={() => handleStatusChange('available')}
                disabled={isUpdatingStatus || room.status === 'available'}
                className={`p-2 rounded-xl border text-xs font-medium flex items-center justify-center gap-1.5 transition-all ${
                  room.status === 'available'
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                    : 'bg-slate-50 border-slate-200 hover:bg-slate-100 text-slate-700'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>Available</span>
              </button>

              <button
                onClick={() => handleStatusChange('occupied')}
                disabled={isUpdatingStatus || room.status === 'occupied'}
                className={`p-2 rounded-xl border text-xs font-medium flex items-center justify-center gap-1.5 transition-all ${
                  room.status === 'occupied'
                    ? 'bg-indigo-50 border-indigo-300 text-indigo-800'
                    : 'bg-slate-50 border-slate-200 hover:bg-slate-100 text-slate-700'
                }`}
              >
                <Users className="w-3.5 h-3.5 text-indigo-600" />
                <span>Occupied</span>
              </button>

              <button
                onClick={() => handleStatusChange('cleaning')}
                disabled={isUpdatingStatus || room.status === 'cleaning'}
                className={`p-2 rounded-xl border text-xs font-medium flex items-center justify-center gap-1.5 transition-all ${
                  room.status === 'cleaning'
                    ? 'bg-amber-50 border-amber-300 text-amber-800'
                    : 'bg-slate-50 border-slate-200 hover:bg-slate-100 text-slate-700'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                <span>Cleaning</span>
              </button>

              <button
                onClick={() => handleStatusChange('maintenance')}
                disabled={isUpdatingStatus || room.status === 'maintenance'}
                className={`p-2 rounded-xl border text-xs font-medium flex items-center justify-center gap-1.5 transition-all ${
                  room.status === 'maintenance'
                    ? 'bg-rose-50 border-rose-300 text-rose-800'
                    : 'bg-slate-50 border-slate-200 hover:bg-slate-100 text-slate-700'
                }`}
              >
                <Wrench className="w-3.5 h-3.5 text-rose-600" />
                <span>Maintenance</span>
              </button>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-200 rounded-xl transition-colors"
            >
              Close
            </button>
            {onEditChalet && (
              <button
                onClick={() => {
                  onClose();
                  onEditChalet(room);
                }}
                className="px-3.5 py-2 text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-xl border border-indigo-200 transition-colors flex items-center gap-1.5"
              >
                <Sliders className="w-3.5 h-3.5 text-indigo-600" />
                <span>Edit Chalet & Photos</span>
              </button>
            )}
          </div>

          {room.status === 'available' && (
            <button
              onClick={() => {
                onClose();
                onBookRoom(room);
              }}
              className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white rounded-xl text-xs font-semibold shadow-xs flex items-center gap-1.5 transition-all"
            >
              <CalendarPlus className="w-4 h-4" />
              <span>Book This Room Now</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
