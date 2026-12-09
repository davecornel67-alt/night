import React, { useState } from 'react';
import { Booking } from '../types';
import { checkInGuest } from '../services/api';
import { X, Key, User, ShieldCheck, CheckCircle2, CreditCard } from 'lucide-react';

interface CheckInModalProps {
  isOpen: boolean;
  onClose: () => void;
  booking: Booking | null;
  onSuccess: () => void;
}

export const CheckInModal: React.FC<CheckInModalProps> = ({
  isOpen,
  onClose,
  booking,
  onSuccess,
}) => {
  if (!isOpen || !booking) return null;

  const [keyCardCode, setKeyCardCode] = useState(
    `KC-${booking.roomNumber}-${Math.random().toString(36).substring(2, 5).toUpperCase()}`
  );
  const [guestIdDoc, setGuestIdDoc] = useState(booking.guestIdDoc || '');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleCheckIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');

    try {
      await checkInGuest(booking.id, {
        keyCardCode,
        guestIdDoc,
      });
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to check in guest');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/40 backdrop-blur-xs">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-md w-full overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        <div className="px-5 py-4 border-b border-slate-800 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Key className="w-5 h-5 text-indigo-400" />
            <div>
              <h3 className="font-bold text-base text-white tracking-tight">Front Desk Guest Check-In</h3>
              <p className="text-[11px] text-slate-400">Room #{booking.roomNumber} • {booking.roomType}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleCheckIn} className="p-5 space-y-4 text-xs">
          {error && (
            <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700">
              {error}
            </div>
          )}

          <div className="bg-slate-50 rounded-2xl p-3 border border-slate-200 space-y-1.5">
            <div className="flex justify-between font-bold text-slate-900">
              <span>Guest Name:</span>
              <span>{booking.guestName}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Confirmation #:</span>
              <span className="font-mono text-slate-900">{booking.id}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Duration:</span>
              <span>{booking.checkIn} to {booking.checkOut} ({booking.nights} nights)</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Folio Balance:</span>
              <span className="font-mono font-bold text-slate-900">R{booking.totalPrice.toLocaleString()}</span>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-700 mb-1">
              Issued RFID Keycard Code *
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                required
                value={keyCardCode}
                onChange={e => setKeyCardCode(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-mono font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
              <button
                type="button"
                onClick={() =>
                  setKeyCardCode(`KC-${booking.roomNumber}-${Math.random().toString(36).substring(2, 5).toUpperCase()}`)
                }
                className="px-3 py-2 bg-slate-100 hover:bg-slate-200 rounded-xl text-slate-700 font-medium text-xs whitespace-nowrap transition-colors"
              >
                Regenerate
              </button>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-700 mb-1">
              Guest Identity Document / Passport #
            </label>
            <input
              type="text"
              placeholder="e.g. PASSPORT-US-98214"
              value={guestIdDoc}
              onChange={e => setGuestIdDoc(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-mono text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-xl font-medium transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white rounded-xl font-semibold shadow-xs transition-all flex items-center gap-1.5"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{isSubmitting ? 'Checking In...' : 'Issue Keycard & Complete Check-In'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
