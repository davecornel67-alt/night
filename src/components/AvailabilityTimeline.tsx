import React, { useState, useMemo } from 'react';
import { Room, Booking } from '../types';
import { formatLocalDate } from '../utils/dateUtils';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, Filter, User, Bed, Plus, CheckCircle2, Clock, AlertCircle } from 'lucide-react';

interface AvailabilityTimelineProps {
  rooms: Room[];
  bookings: Booking[];
  onSelectBooking: (booking: Booking) => void;
  onBookRoomDate: (room: Room, date: string) => void;
}

export const AvailabilityTimeline: React.FC<AvailabilityTimelineProps> = ({
  rooms,
  bookings,
  onSelectBooking,
  onBookRoomDate,
}) => {
  // Current view date (year and month)
  const [currentDate, setCurrentDate] = useState(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });

  const [selectedRoomId, setSelectedRoomId] = useState<string>('all');
  const [calendarMode, setCalendarMode] = useState<'grid' | 'timeline'>('grid');

  // Month navigation helpers
  const handlePrevMonth = () => {
    setCurrentDate(prev => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(prev => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
  };

  const handleToday = () => {
    const d = new Date();
    setCurrentDate(new Date(d.getFullYear(), d.getMonth(), 1));
  };

  const monthYearLabel = useMemo(() => {
    return currentDate.toLocaleDateString('en-ZA', { month: 'long', year: 'numeric' });
  }, [currentDate]);

  // Generate all calendar cells for the current month view (including padding days from prev/next months)
  const calendarDays = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    // First day of month
    const firstDayOfMonth = new Date(year, month, 1);
    // 0 = Sunday, 1 = Monday, ... 6 = Saturday
    // Convert to Monday-start (0 = Monday, 6 = Sunday)
    const startDayOfWeek = (firstDayOfMonth.getDay() + 6) % 7;

    // Last day of month
    const lastDayOfMonth = new Date(year, month + 1, 0);
    const totalDaysInMonth = lastDayOfMonth.getDate();

    const days = [];

    // Previous month padding
    const prevMonthLastDay = new Date(year, month, 0).getDate();
    for (let i = startDayOfWeek - 1; i >= 0; i--) {
      const d = new Date(year, month - 1, prevMonthLastDay - i);
      const iso = formatLocalDate(d);
      days.push({
        date: d,
        iso,
        dayNum: d.getDate(),
        isCurrentMonth: false,
        isToday: d.toDateString() === new Date().toDateString(),
        isWeekend: d.getDay() === 0 || d.getDay() === 6,
      });
    }

    // Current month days
    for (let i = 1; i <= totalDaysInMonth; i++) {
      const d = new Date(year, month, i);
      const iso = formatLocalDate(d);
      days.push({
        date: d,
        iso,
        dayNum: i,
        isCurrentMonth: true,
        isToday: d.toDateString() === new Date().toDateString(),
        isWeekend: d.getDay() === 0 || d.getDay() === 6,
      });
    }

    // Next month padding to fill complete weeks (multiples of 7)
    const remainingDays = (7 - (days.length % 7)) % 7;
    for (let i = 1; i <= remainingDays; i++) {
      const d = new Date(year, month + 1, i);
      const iso = formatLocalDate(d);
      days.push({
        date: d,
        iso,
        dayNum: i,
        isCurrentMonth: false,
        isToday: d.toDateString() === new Date().toDateString(),
        isWeekend: d.getDay() === 0 || d.getDay() === 6,
      });
    }

    return days;
  }, [currentDate]);

  // Days of the month for the timeline matrix view
  const daysInMonth = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const lastDay = new Date(year, month + 1, 0).getDate();
    const list = [];
    for (let i = 1; i <= lastDay; i++) {
      const d = new Date(year, month, i);
      list.push({
        date: d,
        iso: formatLocalDate(d),
        dayNum: i,
        dayName: d.toLocaleDateString('en-ZA', { weekday: 'narrow' }),
        isToday: d.toDateString() === new Date().toDateString(),
        isWeekend: d.getDay() === 0 || d.getDay() === 6,
      });
    }
    return list;
  }, [currentDate]);

  // Helper to get bookings for a specific room and date
  const getBookingForRoomAndDate = (roomId: string, dateIso: string) => {
    return bookings.find(b => {
      if (b.roomId !== roomId || b.status === 'cancelled') return false;
      return dateIso >= b.checkIn && dateIso < b.checkOut;
    });
  };

  // Helper to get all bookings active on a specific date
  const getBookingsOnDate = (dateIso: string) => {
    return bookings.filter(b => {
      if (b.status === 'cancelled') return false;
      if (selectedRoomId !== 'all' && b.roomId !== selectedRoomId) return false;
      return dateIso >= b.checkIn && dateIso < b.checkOut;
    });
  };

  // Filtered rooms list
  const displayedRooms = useMemo(() => {
    if (selectedRoomId === 'all') return rooms;
    return rooms.filter(r => r.id === selectedRoomId);
  }, [rooms, selectedRoomId]);

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 mb-8">
      {/* Header with Navigation and Filter Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <CalendarIcon className="w-5 h-5 text-indigo-600" />
            <h2 className="text-xl font-bold tracking-tight text-slate-900">
              Chalet & Room Calendar View
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Real-time monthly calendar view for Nightingale Lodge’s 6 luxury chalets and private suites
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Room Filter Dropdown */}
          <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs text-slate-700">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={selectedRoomId}
              onChange={e => setSelectedRoomId(e.target.value)}
              className="bg-transparent border-none text-xs font-semibold text-slate-800 focus:outline-hidden cursor-pointer"
            >
              <option value="all">All 6 Lodge Chalets</option>
              {rooms.map(r => (
                <option key={r.id} value={r.id}>
                  Room {r.number} • {r.typeName} (R{r.basePrice.toLocaleString()})
                </option>
              ))}
            </select>
          </div>

          {/* View Mode Toggle: Calendar Grid vs Matrix */}
          <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs">
            <button
              onClick={() => setCalendarMode('grid')}
              className={`px-3 py-1 rounded-lg font-medium transition-all ${
                calendarMode === 'grid'
                  ? 'bg-white text-slate-900 shadow-xs font-semibold'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              Month Calendar
            </button>
            <button
              onClick={() => setCalendarMode('timeline')}
              className={`px-3 py-1 rounded-lg font-medium transition-all ${
                calendarMode === 'timeline'
                  ? 'bg-white text-slate-900 shadow-xs font-semibold'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              Timeline Matrix
            </button>
          </div>

          {/* Month Stepper Buttons */}
          <div className="flex items-center gap-1">
            <button
              onClick={handlePrevMonth}
              className="p-2 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-600 transition-colors"
              title="Previous month"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="min-w-[130px] text-center font-bold text-xs text-slate-900 capitalize">
              {monthYearLabel}
            </span>
            <button
              onClick={handleNextMonth}
              className="p-2 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-600 transition-colors"
              title="Next month"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              onClick={handleToday}
              className="ml-1 px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 transition-colors"
            >
              Today
            </button>
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-4 py-3 text-xs text-slate-600 border-b border-slate-100">
        <span className="font-bold text-slate-400 uppercase tracking-widest text-[10px]">Status:</span>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-md bg-emerald-100 border border-emerald-300 text-emerald-700 text-[9px] flex items-center justify-center font-bold">✓</span>
          <span>Available to Book</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-md bg-slate-900 text-white text-[9px] flex items-center justify-center font-bold">●</span>
          <span>In-House Occupied</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-md bg-indigo-600 text-white text-[9px] flex items-center justify-center font-bold">★</span>
          <span>Confirmed Reservation</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-md bg-amber-400" />
          <span>Cleaning / In Progress</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-md bg-rose-400" />
          <span>Maintenance</span>
        </div>
      </div>

      {/* Mode 1: Full Month Calendar View */}
      {calendarMode === 'grid' ? (
        <div className="mt-4">
          {/* Day of Week Headers */}
          <div className="grid grid-cols-7 gap-1.5 mb-1.5 text-center text-xs font-semibold text-slate-600">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((dayName, idx) => (
              <div
                key={dayName}
                className={`py-2 rounded-xl bg-slate-100 border border-slate-200/60 ${
                  idx >= 5 ? 'text-slate-400 bg-slate-50' : ''
                }`}
              >
                {dayName}
              </div>
            ))}
          </div>

          {/* Calendar Day Tiles Grid */}
          <div className="grid grid-cols-7 gap-1.5">
            {calendarDays.map((day, idx) => {
              const activeBookings = getBookingsOnDate(day.iso);
              const bookedRoomIds = new Set(activeBookings.map(b => b.roomId));
              const availableRoomsCount = rooms.length - bookedRoomIds.size;
              const hasBookings = activeBookings.length > 0;

              // Find first available room for this day
              const firstAvailable = rooms.find(r => !bookedRoomIds.has(r.id) && r.status !== 'maintenance');

              return (
                <div
                  key={idx}
                  className={`min-h-[115px] p-2 rounded-xl border transition-all flex flex-col justify-between ${
                    day.isToday
                      ? 'bg-indigo-50/40 border-indigo-300 ring-1 ring-indigo-200'
                      : day.isCurrentMonth
                      ? 'bg-white border-slate-200 hover:border-slate-300'
                      : 'bg-slate-50/60 border-slate-200/50 opacity-60'
                  }`}
                >
                  {/* Tile Header: Date number & Availability Badge */}
                  <div className="flex items-center justify-between mb-1.5">
                    <span
                      className={`text-xs font-bold ${
                        day.isToday
                          ? 'w-6 h-6 rounded-full bg-indigo-600 text-white flex items-center justify-center'
                          : day.isCurrentMonth
                          ? 'text-slate-900'
                          : 'text-slate-400'
                      }`}
                    >
                      {day.dayNum}
                    </span>

                    {/* Daily Availability Pill */}
                    {day.isCurrentMonth && (
                      <span
                        className={`text-[10px] px-1.5 py-0.5 rounded-md font-medium ${
                          availableRoomsCount === 0
                            ? 'bg-rose-100 text-rose-800'
                            : availableRoomsCount === rooms.length
                            ? 'bg-emerald-50 text-emerald-700 font-semibold'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                        title={`${availableRoomsCount} of 6 rooms available on this date`}
                      >
                        {availableRoomsCount === 0 ? 'Full' : `${availableRoomsCount}/6 Free`}
                      </span>
                    )}
                  </div>

                  {/* Bookings inside this day */}
                  <div className="space-y-1 flex-1 overflow-y-auto max-h-[70px] pr-0.5">
                    {activeBookings.slice(0, 3).map(booking => {
                      const isCheckInDay = booking.checkIn === day.iso;
                      const isOccupied = booking.status === 'checked_in';

                      return (
                        <div
                          key={booking.id}
                          onClick={() => onSelectBooking(booking)}
                          className={`px-1.5 py-1 rounded-md text-[10px] font-semibold cursor-pointer truncate transition-all shadow-xs flex items-center justify-between gap-1 ${
                            isOccupied
                              ? 'bg-slate-900 text-white hover:bg-slate-800'
                              : 'bg-indigo-600 text-white hover:bg-indigo-700'
                          }`}
                          title={`${booking.guestName} (#${booking.roomNumber} - ${booking.roomType})\n${booking.checkIn} → ${booking.checkOut}\nStatus: ${booking.status}\nClick to view guest folio & details`}
                        >
                          <span className="truncate">
                            <span className="opacity-75 font-mono mr-1">#{booking.roomNumber}</span>
                            {isCheckInDay ? `▶ ${booking.guestName.split(' ')[0]}` : booking.guestName.split(' ')[0]}
                          </span>
                        </div>
                      );
                    })}

                    {activeBookings.length > 3 && (
                      <div className="text-[9px] font-semibold text-slate-500 text-center">
                        +{activeBookings.length - 3} more bookings
                      </div>
                    )}
                  </div>

                  {/* Bottom Day Action: Click to Book if slots available */}
                  {day.isCurrentMonth && firstAvailable && (
                    <button
                      onClick={() => onBookRoomDate(firstAvailable, day.iso)}
                      className="mt-1 w-full py-0.5 px-1 rounded-md text-[10px] text-slate-400 hover:text-indigo-700 hover:bg-indigo-50 border border-transparent hover:border-indigo-200 font-medium text-center transition-all flex items-center justify-center gap-1"
                      title={`Book an available chalet on ${day.iso} (from R${firstAvailable.basePrice.toLocaleString()})`}
                    >
                      <Plus className="w-2.5 h-2.5" />
                      <span>Book (R{firstAvailable.basePrice.toLocaleString()})</span>
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        /* Mode 2: Timeline Matrix View (All 6 Rooms along Y-axis, Days along X-axis) */
        <div className="overflow-x-auto mt-4">
          <div className="min-w-[960px]">
            {/* Calendar Days Header */}
            <div className="grid grid-cols-[200px_repeat(31,1fr)] bg-slate-100 rounded-t-xl border-y border-slate-200 text-xs font-semibold text-slate-700">
              <div className="p-2.5 border-r border-slate-200 flex items-center">
                Lodge Chalet / Suite
              </div>
              {daysInMonth.map((day, idx) => (
                <div
                  key={idx}
                  className={`p-1 text-center border-r border-slate-200 last:border-r-0 ${
                    day.isToday ? 'bg-indigo-100 text-indigo-950 font-bold' : ''
                  } ${day.isWeekend ? 'bg-slate-200/50' : ''}`}
                >
                  <div className="text-[9px] uppercase text-slate-400 font-medium">
                    {day.dayName}
                  </div>
                  <div className="text-xs font-bold text-slate-800">
                    {day.dayNum}
                  </div>
                </div>
              ))}
            </div>

            {/* Room Rows (6 Chalets) */}
            <div className="divide-y divide-slate-100 border-b border-x border-slate-200 rounded-b-xl overflow-hidden">
              {displayedRooms.map(room => (
                <div
                  key={room.id}
                  className="grid grid-cols-[200px_repeat(31,1fr)] hover:bg-slate-50/60 transition-colors text-xs"
                >
                  {/* Chalet Info Cell */}
                  <div className="p-2.5 border-r border-slate-200 flex flex-col justify-center bg-slate-50/40">
                    <div className="flex items-center justify-between">
                      <span className="font-bold font-mono text-slate-900">
                        Room {room.number}
                      </span>
                      <span className="text-[10px] font-bold text-indigo-700">
                        R{room.basePrice.toLocaleString()}
                      </span>
                    </div>
                    <span className="text-[11px] text-slate-600 truncate font-medium" title={room.typeName}>
                      {room.typeName}
                    </span>
                    <span className="text-[10px] text-slate-400">
                      {room.bedType}
                    </span>
                  </div>

                  {/* Month Day Cells */}
                  {daysInMonth.map((day, dIdx) => {
                    const booking = getBookingForRoomAndDate(room.id, day.iso);

                    if (booking) {
                      const isCheckInDay = booking.checkIn === day.iso;
                      const isOccupied = booking.status === 'checked_in';

                      return (
                        <div
                          key={dIdx}
                          onClick={() => onSelectBooking(booking)}
                          className={`p-0.5 border-r border-slate-100 flex items-center justify-center cursor-pointer transition-all ${
                            day.isWeekend ? 'bg-slate-50/40' : ''
                          }`}
                          title={`${booking.guestName} (${booking.status.toUpperCase()})\n${booking.checkIn} → ${booking.checkOut}\nClick to inspect folio`}
                        >
                          <div
                            className={`w-full h-8 rounded-md flex items-center justify-center text-[9px] font-semibold text-white truncate shadow-xs ${
                              isOccupied ? 'bg-slate-900 hover:bg-slate-800' : 'bg-indigo-600 hover:bg-indigo-700'
                            }`}
                          >
                            <span className="truncate px-0.5">
                              {isCheckInDay ? `▶ ${booking.guestName.split(' ')[0]}` : booking.guestName.split(' ')[0]}
                            </span>
                          </div>
                        </div>
                      );
                    }

                    // Available cell
                    return (
                      <div
                        key={dIdx}
                        onClick={() => onBookRoomDate(room, day.iso)}
                        className={`p-0.5 border-r border-slate-100 flex items-center justify-center group cursor-pointer hover:bg-indigo-50/40 transition-colors ${
                          day.isWeekend ? 'bg-slate-50/40' : ''
                        }`}
                        title={`Available • Click to book Room ${room.number} (${room.typeName}) on ${day.iso}`}
                      >
                        <div className="w-full h-8 rounded-md border border-dashed border-slate-200 group-hover:border-indigo-300 group-hover:bg-indigo-50/70 flex items-center justify-center text-[9px] text-slate-300 group-hover:text-indigo-700 font-medium transition-all">
                          <span className="opacity-0 group-hover:opacity-100 font-bold">+</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
