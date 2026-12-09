import React, { useState, useMemo } from 'react';
import { Booking, BookingStatus } from '../types';
import { 
  Search, 
  Calendar, 
  User, 
  CreditCard, 
  LogIn, 
  LogOut, 
  XCircle, 
  FileText, 
  CheckCircle,
  Clock,
  Phone,
  Mail,
  Key,
  DollarSign
} from 'lucide-react';

interface ReservationListProps {
  bookings: Booking[];
  onCheckIn: (booking: Booking) => void;
  onCheckOut: (booking: Booking) => void;
  onCancel: (bookingId: string) => void;
  onViewFolio: (booking: Booking) => void;
}

export const ReservationList: React.FC<ReservationListProps> = ({
  bookings,
  onCheckIn,
  onCheckOut,
  onCancel,
  onViewFolio,
}) => {
  const [filterTab, setFilterTab] = useState<'all' | BookingStatus>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredBookings = useMemo(() => {
    return bookings.filter(b => {
      // Tab filter
      if (filterTab !== 'all' && b.status !== filterTab) return false;

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = b.guestName.toLowerCase().includes(q);
        const matchesId = b.id.toLowerCase().includes(q);
        const matchesRoom = b.roomNumber.toLowerCase().includes(q);
        const matchesEmail = b.guestEmail.toLowerCase().includes(q);
        if (!matchesName && !matchesId && !matchesRoom && !matchesEmail) return false;
      }

      return true;
    });
  }, [bookings, filterTab, searchQuery]);

  const tabs = [
    { id: 'all', label: 'All Bookings', count: bookings.length },
    { id: 'confirmed', label: 'Expected Arrivals', count: bookings.filter(b => b.status === 'confirmed').length },
    { id: 'checked_in', label: 'In-House (Active)', count: bookings.filter(b => b.status === 'checked_in').length },
    { id: 'checked_out', label: 'Checked Out', count: bookings.filter(b => b.status === 'checked_out').length },
    { id: 'cancelled', label: 'Cancelled', count: bookings.filter(b => b.status === 'cancelled').length },
  ];

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 mb-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
            <span>Reservations & Front Desk Folio</span>
            <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
              {filteredBookings.length} records
            </span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Manage guest arrivals, assign digital keycards, generate invoices, and handle check-outs
          </p>
        </div>

        {/* Search Input */}
        <div className="relative min-w-[240px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search confirmation #, guest, room..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs bg-slate-100 hover:bg-slate-200/60 focus:bg-white border border-transparent focus:border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all text-slate-900 placeholder:text-slate-400"
          />
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto py-3 border-b border-slate-100">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setFilterTab(tab.id as any)}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
              filterTab === tab.id
                ? 'bg-slate-950 text-white shadow-xs'
                : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <span>{tab.label}</span>
            <span
              className={`text-[11px] px-1.5 py-0.2 rounded-full ${
                filterTab === tab.id ? 'bg-slate-800 text-slate-200' : 'bg-slate-200/80 text-slate-700'
              }`}
            >
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* Table */}
      {filteredBookings.length === 0 ? (
        <div className="py-14 text-center text-slate-400">
          <FileText className="w-10 h-10 mx-auto text-slate-300 mb-2" />
          <p className="text-sm font-medium text-slate-700">No reservations found in this view</p>
          <p className="text-xs text-slate-400 mt-1">Try switching tabs or clearing your search term</p>
        </div>
      ) : (
        <div className="overflow-x-auto mt-2">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-slate-50 text-slate-500 font-semibold uppercase tracking-wider text-[10px] border-b border-slate-200">
              <tr>
                <th className="py-3 px-3">Conf ID</th>
                <th className="py-3 px-3">Guest Details</th>
                <th className="py-3 px-3">Room</th>
                <th className="py-3 px-3">Dates & Nights</th>
                <th className="py-3 px-3">Total & Billing</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredBookings.map(booking => {
                const statusTheme = {
                  confirmed: {
                    bg: 'bg-indigo-50 text-indigo-700 border-indigo-200',
                    label: 'Confirmed',
                    icon: Clock,
                  },
                  checked_in: {
                    bg: 'bg-emerald-50 text-emerald-700 border-emerald-200',
                    label: 'In-House',
                    icon: CheckCircle,
                  },
                  checked_out: {
                    bg: 'bg-slate-100 text-slate-600 border-slate-200',
                    label: 'Departed',
                    icon: LogOut,
                  },
                  cancelled: {
                    bg: 'bg-rose-50 text-rose-700 border-rose-200',
                    label: 'Cancelled',
                    icon: XCircle,
                  },
                }[booking.status];

                const StatusIcon = statusTheme.icon;

                return (
                  <tr key={booking.id} className="hover:bg-slate-50/70 transition-colors">
                    {/* Confirmation ID */}
                    <td className="py-3 px-3 font-mono font-bold text-slate-900 whitespace-nowrap">
                      {booking.id}
                      <div className="text-[10px] font-sans font-normal text-slate-400">
                        {new Date(booking.bookedAt).toLocaleDateString()}
                      </div>
                    </td>

                    {/* Guest Details */}
                    <td className="py-3 px-3">
                      <div className="font-semibold text-slate-900 flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5 text-slate-400" />
                        <span>{booking.guestName}</span>
                      </div>
                      <div className="text-[11px] text-slate-500 flex flex-col gap-0.5 mt-0.5">
                        <span className="flex items-center gap-1 truncate max-w-[180px]">
                          <Mail className="w-3 h-3 text-slate-400" />
                          <span>{booking.guestEmail}</span>
                        </span>
                        <span className="flex items-center gap-1">
                          <Phone className="w-3 h-3 text-slate-400" />
                          <span>{booking.guestPhone}</span>
                        </span>
                      </div>
                    </td>

                    {/* Room */}
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono font-bold text-xs bg-slate-100 px-2 py-0.5 rounded-lg text-slate-900 border border-slate-200">
                          #{booking.roomNumber}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 truncate max-w-[150px] mt-0.5" title={booking.roomType}>
                        {booking.roomType}
                      </p>
                      {booking.keyCardCode && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-mono text-emerald-700 font-semibold bg-emerald-50 px-1.5 py-0.2 rounded mt-0.5">
                          <Key className="w-2.5 h-2.5" />
                          {booking.keyCardCode}
                        </span>
                      )}
                    </td>

                    {/* Dates & Nights */}
                    <td className="py-3 px-3 whitespace-nowrap">
                      <div className="font-medium text-slate-900">
                        {booking.checkIn} <span className="text-slate-400">→</span> {booking.checkOut}
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5">
                        {booking.nights} night{booking.nights > 1 ? 's' : ''} • {booking.adults} Adults
                        {booking.children > 0 && `, ${booking.children} Kids`}
                      </div>
                    </td>

                    {/* Billing */}
                    <td className="py-3 px-3 whitespace-nowrap">
                      <div className="font-mono font-bold text-slate-900 text-sm">
                        R{booking.totalPrice.toLocaleString()}
                      </div>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <span
                          className={`text-[10px] font-semibold px-1.5 py-0.2 rounded-md border ${
                            booking.paid
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : 'bg-amber-50 text-amber-700 border-amber-200'
                          }`}
                        >
                          {booking.paid ? 'Paid in Full' : 'Pay on Arrival'}
                        </span>
                      </div>
                    </td>

                    {/* Status */}
                    <td className="py-3 px-3 whitespace-nowrap">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${statusTheme.bg}`}>
                        <StatusIcon className="w-3 h-3" />
                        <span>{statusTheme.label}</span>
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="py-3 px-3 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => onViewFolio(booking)}
                          className="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
                          title="View Guest Folio and Receipt"
                        >
                          Folio
                        </button>

                        {booking.status === 'confirmed' && (
                          <button
                            onClick={() => onCheckIn(booking)}
                            className="px-3.5 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-xs transition-colors flex items-center gap-1"
                          >
                            <LogIn className="w-3 h-3" />
                            <span>Check-In</span>
                          </button>
                        )}

                        {booking.status === 'checked_in' && (
                          <button
                            onClick={() => onCheckOut(booking)}
                            className="px-3.5 py-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-xl shadow-xs transition-colors flex items-center gap-1"
                          >
                            <LogOut className="w-3 h-3" />
                            <span>Check-Out</span>
                          </button>
                        )}

                        {booking.status === 'confirmed' && (
                          <button
                            onClick={() => onCancel(booking.id)}
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors"
                            title="Cancel Reservation"
                          >
                            <XCircle className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
