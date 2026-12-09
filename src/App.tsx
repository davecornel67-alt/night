import React, { useState } from 'react';
import { 
  useRealTimeHotel, 
  checkOutGuest, 
  cancelBooking, 
  updateHousekeeping, 
  resetDemoData 
} from './services/api';
import { Room, Booking, HousekeepingStatus } from './types';
import { Navbar } from './components/Navbar';
import { StatsBar } from './components/StatsBar';
import { RoomGrid } from './components/RoomGrid';
import { AvailabilityTimeline } from './components/AvailabilityTimeline';
import { ReservationList } from './components/ReservationList';
import { HousekeepingBoard } from './components/HousekeepingBoard';
import { GuestBookingPortal } from './components/GuestBookingPortal';
import { BookingModal } from './components/BookingModal';
import { CheckInModal } from './components/CheckInModal';
import { FolioModal } from './components/FolioModal';
import { RoomDetailModal } from './components/RoomDetailModal';
import { LodgeAdminModal } from './components/LodgeAdminModal';
import { ActivityFeed } from './components/ActivityFeed';
import { INITIAL_LODGE_INFO } from './firebase';
import { 
  LayoutGrid, 
  Calendar, 
  ClipboardList, 
  Sparkles, 
  Bell,
  X,
  Radio,
  CheckCircle,
  AlertCircle
} from 'lucide-react';

export default function App() {
  const {
    rooms,
    bookings,
    lodgeInfo,
    stats,
    activities,
    isLoading,
    connectionStatus,
    recentNotification,
    setRecentNotification,
    showToast,
    refreshState,
    currentUser,
    signInWithGoogle,
    logOut,
  } = useRealTimeHotel();

  // Primary Mode: 'operations' (Front desk & hotel staff) vs 'guest' (Customer booking portal)
  const [appMode, setAppMode] = useState<'operations' | 'guest'>('operations');

  // Operations Sub-view: 'rooms' | 'timeline' | 'reservations' | 'housekeeping'
  const [activeOpsTab, setActiveOpsTab] = useState<'rooms' | 'timeline' | 'reservations' | 'housekeeping'>('rooms');

  // Filter state passed from KPI click
  const [statusFilter, setStatusFilter] = useState<string>('all');

  // Modals state
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [bookingPreselectedRoom, setBookingPreselectedRoom] = useState<Room | null>(null);
  const [bookingDefaultDate, setBookingDefaultDate] = useState<string | undefined>(undefined);

  const [checkInBooking, setCheckInBooking] = useState<Booking | null>(null);
  const [folioBooking, setFolioBooking] = useState<Booking | null>(null);
  const [inspectedRoom, setInspectedRoom] = useState<Room | null>(null);
  const [isLodgeAdminOpen, setIsLodgeAdminOpen] = useState(false);
  const [adminSelectedRoomId, setAdminSelectedRoomId] = useState<string | null>(null);

  const [isResetting, setIsResetting] = useState(false);

  // Handlers
  const handleOpenNewBooking = (room?: Room, date?: string) => {
    setBookingPreselectedRoom(room || null);
    setBookingDefaultDate(date);
    setIsBookingModalOpen(true);
  };

  const handleOpenLodgeAdmin = (roomId?: string) => {
    setAdminSelectedRoomId(roomId || null);
    setIsLodgeAdminOpen(true);
  };

  const handleCheckInGuest = (booking: Booking) => {
    setCheckInBooking(booking);
  };

  const handleCheckOutGuest = async (booking: Booking) => {
    if (confirm(`Check out guest ${booking.guestName} from Room #${booking.roomNumber}? Room will be automatically set to Cleaning Required.`)) {
      try {
        await checkOutGuest(booking.id);
        refreshState();
      } catch (err: any) {
        alert(err.message || 'Failed to check out guest');
      }
    }
  };

  const handleCancelReservation = async (bookingId: string) => {
    if (confirm(`Are you sure you want to cancel reservation ${bookingId}? The room will be immediately released.`)) {
      try {
        await cancelBooking(bookingId);
        refreshState();
      } catch (err: any) {
        alert(err.message || 'Failed to cancel reservation');
      }
    }
  };

  const handleUpdateHousekeeping = async (roomId: string, status: string, housekeeper?: string) => {
    try {
      await updateHousekeeping(roomId, status, housekeeper);
      refreshState();
    } catch (err: any) {
      alert(err.message || 'Failed to update housekeeping');
    }
  };

  const handleResetDemo = async () => {
    if (confirm('Restore all rooms, bookings, and operations to initial demo state?')) {
      setIsResetting(true);
      try {
        await resetDemoData();
        await refreshState();
      } catch (err: any) {
        alert(err.message || 'Failed to reset demo');
      } finally {
        setIsResetting(false);
      }
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col selection:bg-indigo-100 selection:text-indigo-900 font-sans">
      {/* Top Navbar */}
      <Navbar
        mode={appMode}
        onSelectMode={setAppMode}
        connectionStatus={connectionStatus}
        onOpenNewBooking={() => handleOpenNewBooking()}
        onOpenAdminModal={() => handleOpenLodgeAdmin()}
        onResetDemo={handleResetDemo}
        isResetting={isResetting}
        currentUser={currentUser}
        onSignIn={signInWithGoogle}
        onSignOut={logOut}
      />

      {/* Real-Time Toast Notification Banner */}
      {recentNotification && (
        <div className="fixed bottom-5 right-5 z-50 animate-in slide-in-from-bottom-5 fade-in duration-300">
          <div className="bg-slate-950 text-white rounded-2xl p-4 shadow-xl border border-slate-800 flex items-start gap-3 max-w-sm">
            <div className="p-2 rounded-xl bg-indigo-500/20 text-indigo-400 shrink-0">
              <Radio className="w-4 h-4 animate-pulse" />
            </div>
            <div className="flex-1 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-indigo-300">{recentNotification.title}</span>
                <button
                  onClick={() => setRecentNotification(null)}
                  className="text-slate-400 hover:text-white"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <p className="text-slate-300 mt-1 leading-relaxed">
                {recentNotification.desc}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Loading Spinner */}
        {isLoading && rooms.length === 0 ? (
          <div className="py-24 text-center">
            <div className="w-10 h-10 border-3 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-sm font-semibold text-slate-800">Connecting to Hotel Real-Time Engine...</p>
            <p className="text-xs text-slate-400 mt-1">Initializing room matrix and live sync channel</p>
          </div>
        ) : appMode === 'guest' ? (
          /* Mode 2: Guest Direct Booking Experience */
          <GuestBookingPortal
            onBookingSuccess={refreshState}
            onSwitchToFrontDesk={() => setAppMode('operations')}
            lodgeInfo={lodgeInfo}
            onOpenAdminModal={() => handleOpenLodgeAdmin()}
          />
        ) : (
          /* Mode 1: Front Desk & Hotel Operations Management */
          <div>
            {/* Real-time KPI Bar */}
            <StatsBar
              stats={stats}
              onFilterByStatus={status => {
                setStatusFilter(status);
                setActiveOpsTab('rooms');
              }}
            />

            {/* Operations View Tabs Switcher */}
            <div className="flex flex-wrap items-center justify-between gap-3 mb-6 bg-slate-100/90 p-1.5 rounded-2xl border border-slate-200 shadow-xs">
              <div className="flex items-center gap-1">
                <button
                  id="tab-rooms-btn"
                  onClick={() => setActiveOpsTab('rooms')}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                    activeOpsTab === 'rooms'
                      ? 'bg-white text-slate-950 shadow-xs border border-slate-200/80'
                      : 'text-slate-500 hover:text-slate-900 hover:bg-slate-200/50'
                  }`}
                >
                  <LayoutGrid className={`w-4 h-4 ${activeOpsTab === 'rooms' ? 'text-indigo-600' : 'text-slate-400'}`} />
                  <span>Room Availability Matrix</span>
                </button>

                <button
                  id="tab-timeline-btn"
                  onClick={() => setActiveOpsTab('timeline')}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                    activeOpsTab === 'timeline'
                      ? 'bg-white text-slate-950 shadow-xs border border-slate-200/80'
                      : 'text-slate-500 hover:text-slate-900 hover:bg-slate-200/50'
                  }`}
                >
                  <Calendar className={`w-4 h-4 ${activeOpsTab === 'timeline' ? 'text-indigo-600' : 'text-slate-400'}`} />
                  <span>Calendar View</span>
                </button>

                <button
                  id="tab-reservations-btn"
                  onClick={() => setActiveOpsTab('reservations')}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                    activeOpsTab === 'reservations'
                      ? 'bg-white text-slate-950 shadow-xs border border-slate-200/80'
                      : 'text-slate-500 hover:text-slate-900 hover:bg-slate-200/50'
                  }`}
                >
                  <ClipboardList className={`w-4 h-4 ${activeOpsTab === 'reservations' ? 'text-indigo-600' : 'text-slate-400'}`} />
                  <span>Reservations & Folio</span>
                  <span className="text-[10px] bg-slate-200 text-slate-700 font-mono px-1.5 py-0.2 rounded-full font-medium">
                    {bookings.length}
                  </span>
                </button>

                <button
                  id="tab-housekeeping-btn"
                  onClick={() => setActiveOpsTab('housekeeping')}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                    activeOpsTab === 'housekeeping'
                      ? 'bg-white text-slate-950 shadow-xs border border-slate-200/80'
                      : 'text-slate-500 hover:text-slate-900 hover:bg-slate-200/50'
                  }`}
                >
                  <Sparkles className={`w-4 h-4 ${activeOpsTab === 'housekeeping' ? 'text-indigo-600' : 'text-slate-400'}`} />
                  <span>Housekeeping Turnover</span>
                  {stats && stats.cleaningRooms > 0 && (
                    <span className="text-[10px] bg-amber-100 text-amber-800 font-mono px-1.5 py-0.2 rounded-full font-semibold">
                      {stats.cleaningRooms}
                    </span>
                  )}
                </button>
              </div>

              {/* Quick Guest Portal Callout */}
              <div className="hidden sm:flex items-center gap-2 pr-2">
                <span className="text-[11px] text-slate-500 font-medium">Guest View:</span>
                <button
                  onClick={() => setAppMode('guest')}
                  className="px-3 py-1.5 text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-100 rounded-xl transition-colors shadow-2xs"
                >
                  Open Booking Engine →
                </button>
              </div>
            </div>

            {/* Active Operations View */}
            {activeOpsTab === 'rooms' && (
              <RoomGrid
                rooms={rooms}
                bookings={bookings}
                onSelectRoom={room => setInspectedRoom(room)}
                onBookRoom={room => handleOpenNewBooking(room)}
                onCheckInBooking={booking => handleCheckInGuest(booking)}
                onCheckOutBooking={booking => handleCheckOutGuest(booking)}
                onUpdateHousekeeping={handleUpdateHousekeeping}
                onEditChalet={room => handleOpenLodgeAdmin(room.id)}
                selectedStatusFilter={statusFilter}
                onClearStatusFilter={() => setStatusFilter('all')}
              />
            )}

            {activeOpsTab === 'timeline' && (
              <AvailabilityTimeline
                rooms={rooms}
                bookings={bookings}
                onSelectBooking={booking => setFolioBooking(booking)}
                onBookRoomDate={(room, date) => handleOpenNewBooking(room, date)}
              />
            )}

            {activeOpsTab === 'reservations' && (
              <ReservationList
                bookings={bookings}
                onCheckIn={handleCheckInGuest}
                onCheckOut={handleCheckOutGuest}
                onCancel={handleCancelReservation}
                onViewFolio={booking => setFolioBooking(booking)}
              />
            )}

            {activeOpsTab === 'housekeeping' && (
              <HousekeepingBoard
                rooms={rooms}
                onUpdateHousekeeping={handleUpdateHousekeeping}
              />
            )}

            {/* Live Activity Ticker */}
            <ActivityFeed activities={activities} />
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="mt-auto border-t border-slate-200 bg-white py-4 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-900 tracking-tight uppercase">NIGHTINGALE<span className="text-indigo-600 font-light">LODGE</span></span>
            <span className="text-slate-400">• Luxury Boutique Safari Accommodation</span>
          </div>
          <div className="flex items-center gap-3 text-slate-400">
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block" />
              Real-time Event Stream Active
            </span>
            <span>•</span>
            <span>Local Time: {new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
          </div>
        </div>
      </footer>

      {/* Modals */}
      <BookingModal
        isOpen={isBookingModalOpen}
        onClose={() => setIsBookingModalOpen(false)}
        rooms={rooms}
        selectedRoom={bookingPreselectedRoom}
        defaultDate={bookingDefaultDate}
        onBookingCreated={() => {
          refreshState();
        }}
      />

      <CheckInModal
        isOpen={!!checkInBooking}
        onClose={() => setCheckInBooking(null)}
        booking={checkInBooking}
        onSuccess={() => {
          refreshState();
        }}
      />

      <FolioModal
        isOpen={!!folioBooking}
        onClose={() => setFolioBooking(null)}
        booking={folioBooking}
        onCheckOut={handleCheckOutGuest}
      />

      <RoomDetailModal
        isOpen={!!inspectedRoom}
        onClose={() => setInspectedRoom(null)}
        room={inspectedRoom}
        currentBooking={
          inspectedRoom?.currentBookingId
            ? bookings.find(b => b.id === inspectedRoom.currentBookingId)
            : null
        }
        onBookRoom={room => handleOpenNewBooking(room)}
        onEditChalet={room => handleOpenLodgeAdmin(room.id)}
        onStatusUpdated={() => {
          refreshState();
        }}
      />

      {/* Lodge Details & Chalet Photo Admin Modal */}
      <LodgeAdminModal
        isOpen={isLodgeAdminOpen}
        onClose={() => setIsLodgeAdminOpen(false)}
        rooms={rooms}
        lodgeInfo={lodgeInfo || INITIAL_LODGE_INFO}
        currentUser={currentUser}
        initialSelectedRoomId={adminSelectedRoomId}
        onSuccessToast={(title, desc) => {
          showToast(title, desc);
        }}
      />
    </div>
  );
}
