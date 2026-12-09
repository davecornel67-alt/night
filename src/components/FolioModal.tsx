import React from 'react';
import { Booking } from '../types';
import { X, Printer, CheckCircle, CreditCard, LogOut, FileText, Bed } from 'lucide-react';

interface FolioModalProps {
  isOpen: boolean;
  onClose: () => void;
  booking: Booking | null;
  onCheckOut?: (booking: Booking) => void;
}

export const FolioModal: React.FC<FolioModalProps> = ({
  isOpen,
  onClose,
  booking,
  onCheckOut,
}) => {
  if (!isOpen || !booking) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/40 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-xl w-full overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Top Control Bar */}
        <div className="px-6 py-3.5 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-indigo-400" />
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-200">Guest Folio & Statement</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-medium flex items-center gap-1.5 transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Folio</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Folio Card */}
        <div className="p-6 md:p-8 space-y-6 text-xs text-slate-800">
          {/* Hotel Header */}
          <div className="flex justify-between items-start pb-6 border-b border-slate-200">
            <div>
              <h1 className="text-xl font-bold text-slate-950 tracking-tight uppercase">NIGHTINGALE LODGE</h1>
              <p className="text-[11px] text-slate-500 font-medium">Luxury Wilderness Lodge & Boutique Chalets</p>
              <p className="text-[10px] text-slate-400 mt-1">
                Nightingale Reserve • Greater Kruger Area, South Africa • info@nightingalelodge.co.za
              </p>
            </div>
            <div className="text-right">
              <span className="font-mono text-xs font-bold text-slate-900 block">
                FOLIO #{booking.id}
              </span>
              <span className="text-[10px] text-slate-400">
                Issued: {new Date(booking.bookedAt).toLocaleDateString()}
              </span>
              <div className="mt-1">
                <span className="inline-block px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wider bg-slate-100 text-slate-700">
                  Status: {booking.status.replace('_', ' ')}
                </span>
              </div>
            </div>
          </div>

          {/* Guest & Stay Details Grid */}
          <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-200 text-xs">
            <div>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 block mb-0.5">
                Guest Information
              </span>
              <p className="font-bold text-slate-900 text-sm">{booking.guestName}</p>
              <p className="text-slate-500">{booking.guestEmail}</p>
              <p className="text-slate-500">{booking.guestPhone}</p>
              {booking.guestIdDoc && (
                <p className="text-[11px] font-mono text-slate-600 mt-1">ID: {booking.guestIdDoc}</p>
              )}
            </div>

            <div>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 block mb-0.5">
                Room & Stay Dates
              </span>
              <p className="font-bold text-slate-900 text-sm">
                Room #{booking.roomNumber} ({booking.roomType})
              </p>
              <p className="text-slate-600">
                Check-in: {booking.checkIn} {booking.checkedInAt ? `(${new Date(booking.checkedInAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })})` : ''}
              </p>
              <p className="text-slate-600">
                Check-out: {booking.checkOut} {booking.checkedOutAt ? `(${new Date(booking.checkedOutAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })})` : ''}
              </p>
              <p className="text-slate-500">
                {booking.nights} night{booking.nights > 1 ? 's' : ''} • {booking.adults} Adults
                {booking.children > 0 ? `, ${booking.children} Kids` : ''}
              </p>
            </div>
          </div>

          {/* Itemized Charges Table */}
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 block mb-2">
              Itemized Charges & Services
            </span>
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-[10px] uppercase text-slate-400 font-semibold">
                  <th className="py-2">Description</th>
                  <th className="py-2 text-center">Qty</th>
                  <th className="py-2 text-right">Rate</th>
                  <th className="py-2 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                <tr>
                  <td className="py-2.5 font-medium text-slate-800">
                    Room Accommodation: {booking.roomType}
                  </td>
                  <td className="py-2.5 text-center text-slate-600">{booking.nights} nights</td>
                  <td className="py-2.5 text-right font-mono text-slate-600">R{booking.roomRate.toLocaleString()}</td>
                  <td className="py-2.5 text-right font-mono font-semibold text-slate-900">
                    R{(booking.roomRate * booking.nights).toLocaleString()}
                  </td>
                </tr>

                {booking.addOns && booking.addOns.map((item, i) => (
                  <tr key={i}>
                    <td className="py-2 text-slate-700">{item.name}</td>
                    <td className="py-2 text-center text-slate-600">1</td>
                    <td className="py-2 text-right font-mono text-slate-600">R{item.price.toLocaleString()}</td>
                    <td className="py-2 text-right font-mono font-semibold text-slate-900">R{item.price.toLocaleString()}</td>
                  </tr>
                ))}

                <tr>
                  <td className="py-2 text-slate-600">Tourism Levy & Conservation Fee (10%)</td>
                  <td className="py-2 text-center text-slate-600">-</td>
                  <td className="py-2 text-right font-mono text-slate-600">-</td>
                  <td className="py-2 text-right font-mono font-semibold text-slate-900">R{booking.taxes.toLocaleString()}</td>
                </tr>
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-slate-200 font-bold text-sm">
                  <td colSpan={3} className="py-3 text-slate-900">
                    Total Folio Charges
                  </td>
                  <td className="py-3 text-right font-mono text-slate-900">
                    R{booking.totalPrice.toLocaleString()}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>

          {/* Payment Status Banner */}
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-emerald-600" />
              <div>
                <p className="font-semibold text-slate-900 text-xs">
                  {booking.paid ? 'Paid in Full' : 'Balance Due on Departure'}
                </p>
                <p className="text-[10px] text-slate-500">
                  Payment Method: {booking.paymentMethod.replace('_', ' ').toUpperCase()}
                </p>
              </div>
            </div>
            <div className="text-right">
              <span className="text-[10px] uppercase font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                {booking.paid ? 'Settled' : 'Pending'}
              </span>
            </div>
          </div>

          {/* Action Row */}
          <div className="pt-2 flex items-center justify-between">
            <button
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
            >
              Close
            </button>

            {booking.status === 'checked_in' && onCheckOut && (
              <button
                onClick={() => {
                  onCheckOut(booking);
                  onClose();
                }}
                className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white rounded-xl text-xs font-semibold shadow-xs flex items-center gap-1.5 transition-all"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Process Guest Check-Out</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
