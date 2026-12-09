import React from 'react';
import { 
  Building2, 
  CalendarPlus, 
  RotateCcw, 
  Database,
  Compass, 
  LayoutDashboard,
  ShieldCheck,
  BedDouble,
  Clock,
  LogIn,
  LogOut,
  User as UserIcon,
  Sliders
} from 'lucide-react';
import { User } from 'firebase/auth';

interface NavbarProps {
  mode: 'operations' | 'guest';
  onSelectMode: (mode: 'operations' | 'guest') => void;
  connectionStatus: 'connected' | 'connecting' | 'disconnected';
  onOpenNewBooking: () => void;
  onOpenAdminModal: () => void;
  onResetDemo: () => void;
  isResetting?: boolean;
  currentUser?: User | null;
  onSignIn?: () => void;
  onSignOut?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  mode,
  onSelectMode,
  connectionStatus,
  onOpenNewBooking,
  onOpenAdminModal,
  onResetDemo,
  isResetting,
  currentUser,
  onSignIn,
  onSignOut,
}) => {
  const [time, setTime] = React.useState<string>('');

  React.useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200 text-slate-900 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-18">
          {/* Left: Brand & Menu Navigation Items */}
          <div className="flex items-center gap-6 lg:gap-8">
            {/* Logo & Hotel Brand */}
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-slate-950 text-white flex items-center justify-center font-bold text-sm tracking-wider shadow-xs">
                NL
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-lg tracking-tight text-slate-950 uppercase">
                    NIGHTINGALE<span className="text-indigo-600 font-light">LODGE</span>
                  </span>
                  <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wider bg-indigo-50 text-indigo-700 border border-indigo-100">
                    6 Luxury Chalets
                  </span>
                </div>
                <p className="text-[10px] text-slate-400 font-medium tracking-wider uppercase">
                  Boutique Lodge & Real-Time Booking Engine
                </p>
              </div>
            </div>

            {/* Menu Items (Moved to the left, grouped with brand) */}
            <nav aria-label="Main Navigation" className="hidden md:flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200 shadow-xs">
              <button
                id="mode-operations-btn"
                onClick={() => onSelectMode('operations')}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  mode === 'operations'
                    ? 'bg-white text-slate-900 shadow-xs border border-slate-200/80'
                    : 'text-slate-500 hover:text-slate-900 hover:bg-slate-200/50'
                }`}
              >
                <LayoutDashboard className={`w-4 h-4 ${mode === 'operations' ? 'text-indigo-600' : 'text-slate-400'}`} />
                <span>Front Desk & Operations</span>
              </button>
              <button
                id="mode-guest-btn"
                onClick={() => onSelectMode('guest')}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  mode === 'guest'
                    ? 'bg-white text-slate-900 shadow-xs border border-slate-200/80'
                    : 'text-slate-500 hover:text-slate-900 hover:bg-slate-200/50'
                }`}
              >
                <Compass className={`w-4 h-4 ${mode === 'guest' ? 'text-indigo-600' : 'text-slate-400'}`} />
                <span>Guest Booking Portal</span>
              </button>
            </nav>
          </div>

          {/* Right Action Controls */}
          <div className="flex items-center gap-2.5">
            {/* Live Firestore Database Indicator */}
            <div 
              title={connectionStatus === 'connected' ? 'Linked to live Firebase Firestore database' : 'Connecting to Firestore...'}
              className="hidden lg:flex items-center gap-2 px-2.5 py-1 rounded-xl bg-slate-100 border border-slate-200 text-xs"
            >
              <Database className="w-3.5 h-3.5 text-amber-600" />
              <span className="relative flex h-2 w-2">
                {connectionStatus === 'connected' ? (
                  <>
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                  </>
                ) : (
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500 animate-pulse"></span>
                )}
              </span>
              <span className="text-[11px] font-mono font-medium text-slate-700">
                {connectionStatus === 'connected' ? 'FIRESTORE' : 'SYNCING...'}
              </span>
            </div>

            {/* Google Authentication for Staff */}
            {currentUser ? (
              <div className="flex items-center gap-2 pl-1 pr-2 py-1 bg-slate-100 border border-slate-200 rounded-xl text-xs">
                {currentUser.photoURL ? (
                  <img 
                    src={currentUser.photoURL} 
                    alt={currentUser.displayName || 'User'} 
                    className="w-5 h-5 rounded-full object-cover" 
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="w-5 h-5 rounded-full bg-indigo-600 text-white flex items-center justify-center text-[10px] font-bold">
                    {(currentUser.displayName || currentUser.email || 'A')[0].toUpperCase()}
                  </div>
                )}
                <span className="text-[11px] font-medium text-slate-700 max-w-[90px] truncate hidden sm:inline">
                  {currentUser.displayName || currentUser.email?.split('@')[0]}
                </span>
                <button
                  onClick={onSignOut}
                  title="Sign out of staff account"
                  className="p-1 text-slate-400 hover:text-slate-800 transition-colors"
                >
                  <LogOut className="w-3 h-3" />
                </button>
              </div>
            ) : onSignIn ? (
              <button
                onClick={onSignIn}
                title="Staff login with Google for verified admin access"
                className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200/70 rounded-xl border border-slate-200 transition-colors"
              >
                <LogIn className="w-3.5 h-3.5 text-indigo-600" />
                <span>Staff Login</span>
              </button>
            ) : null}

            {/* Live Clock */}
            <div className="hidden xl:flex items-center gap-1.5 text-xs text-slate-500 font-mono px-2 py-1">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              <span>{time}</span>
            </div>

            {/* Reset Demo Data Button */}
            <button
              id="reset-demo-btn"
              onClick={onResetDemo}
              disabled={isResetting}
              title="Reset rooms and reservations in Firestore"
              className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl border border-slate-200 transition-colors disabled:opacity-50"
            >
              <RotateCcw className={`w-3.5 h-3.5 ${isResetting ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Reset Demo</span>
            </button>

            {/* Admin: Edit Lodge Details & Upload Images Button */}
            <button
              id="admin-lodge-btn"
              onClick={onOpenAdminModal}
              title="Admin: Edit lodge details, pricing, and upload images per chalet"
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 hover:text-indigo-900 rounded-xl border border-indigo-200/80 transition-all shadow-xs"
            >
              <Sliders className="w-3.5 h-3.5 text-indigo-600" />
              <span>Lodge Admin</span>
            </button>

            {/* New Reservation Action */}
            <button
              id="quick-reservation-btn"
              onClick={onOpenNewBooking}
              className="flex items-center gap-1.5 bg-slate-950 hover:bg-slate-800 active:bg-black text-white font-medium px-3.5 py-2 rounded-xl text-xs shadow-xs transition-all hover:shadow-sm"
            >
              <CalendarPlus className="w-4 h-4 text-indigo-400" />
              <span className="hidden sm:inline">+ New Reservation</span>
              <span className="sm:hidden">+ Book</span>
            </button>
          </div>
        </div>

        {/* Mobile Mode Switcher Bar */}
        <div className="flex md:hidden items-center justify-around py-2 border-t border-slate-200 text-xs">
          <button
            onClick={() => onSelectMode('operations')}
            className={`flex items-center gap-1.5 py-1.5 px-3 rounded-lg ${
              mode === 'operations' ? 'bg-indigo-50 text-indigo-700 font-semibold' : 'text-slate-500'
            }`}
          >
            <LayoutDashboard className="w-3.5 h-3.5" />
            <span>Front Desk</span>
          </button>
          <button
            onClick={() => onSelectMode('guest')}
            className={`flex items-center gap-1.5 py-1.5 px-3 rounded-lg ${
              mode === 'guest' ? 'bg-indigo-50 text-indigo-700 font-semibold' : 'text-slate-500'
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            <span>Guest Portal</span>
          </button>
          <button
            onClick={onOpenAdminModal}
            className="flex items-center gap-1.5 py-1.5 px-3 rounded-lg text-indigo-600 bg-indigo-50/70 font-semibold"
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>Lodge Admin</span>
          </button>
        </div>
      </div>
    </header>
  );
};
