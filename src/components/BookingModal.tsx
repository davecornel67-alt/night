import React, { useState, useEffect } from 'react';
import { Room, Booking, AddOnService } from '../types';
import { createBooking } from '../services/api';
import { 
  getTodayDateStr, 
  addDaysToDateStr, 
  calculateNightsBetween 
} from '../utils/dateUtils';
import { 
  X, 
  Calendar, 
  User, 
  CreditCard, 
  Bed, 
  Check, 
  Sparkles,
  ShieldCheck,
  AlertCircle,
  Tag,
  RotateCcw,
  Sliders,
  DollarSign,
  Percent
} from 'lucide-react';

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  rooms: Room[];
  selectedRoom?: Room | null;
  defaultDate?: string;
  onBookingCreated: () => void;
}

export const BookingModal: React.FC<BookingModalProps> = ({
  isOpen,
  onClose,
  rooms,
  selectedRoom,
  defaultDate,
  onBookingCreated,
}) => {
  const [roomId, setRoomId] = useState<string>(selectedRoom ? selectedRoom.id : rooms[0]?.id || '');
  const [checkIn, setCheckIn] = useState<string>(defaultDate || getTodayDateStr());
  const [checkOut, setCheckOut] = useState<string>(
    addDaysToDateStr(defaultDate || getTodayDateStr(), 1)
  );
  const [guestName, setGuestName] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [specialRequests, setSpecialRequests] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'credit_card' | 'front_desk'>('credit_card');
  const [isPaid, setIsPaid] = useState(true);
  const [selectedAddons, setSelectedAddons] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Rate & Price Customization States
  const [customNightlyRate, setCustomNightlyRate] = useState<number | ''>('');
  const [isRateOverridden, setIsRateOverridden] = useState(false);
  const [isCustomTotalOverride, setIsCustomTotalOverride] = useState(false);
  const [customTotalPriceInput, setCustomTotalPriceInput] = useState<number | ''>('');
  const [taxExempt, setTaxExempt] = useState(false);
  const [rateReason, setRateReason] = useState('');

  // Reset/sync dates and room selection whenever modal opens or defaultDate changes
  useEffect(() => {
    if (isOpen) {
      const initialDate = defaultDate || getTodayDateStr();
      setCheckIn(initialDate);
      setCheckOut(addDaysToDateStr(initialDate, 1));
      setErrorMessage('');
      if (selectedRoom) {
        setRoomId(selectedRoom.id);
      } else if (rooms.length > 0 && !roomId) {
        setRoomId(rooms[0].id);
      }
    }
  }, [isOpen, defaultDate, selectedRoom, rooms]);

  const currentRoom = rooms.find(r => r.id === roomId) || rooms[0];

  // Sync default nightly rate when room changes unless manually modified
  useEffect(() => {
    if (currentRoom && !isRateOverridden) {
      setCustomNightlyRate(currentRoom.basePrice);
    }
  }, [currentRoom, isRateOverridden]);

  if (!isOpen) return null;

  const nights = calculateNightsBetween(checkIn, checkOut);

  const standardRate = currentRoom?.basePrice || 1850;
  const effectiveRate = typeof customNightlyRate === 'number' ? Math.max(0, customNightlyRate) : standardRate;
  const isCustomRateActive = effectiveRate !== standardRate;

  const addOnCatalog: AddOnService[] = [
    { id: 'add-1', name: 'Private Airport Chauffeur', price: 850, description: 'Luxury lodge transfer' },
    { id: 'add-2', name: 'Artisan Champagne & Canapés', price: 1200, description: 'Cap Classique on arrival' },
    { id: 'add-3', name: 'Daily Gourmet Farm Breakfast', price: 350, description: 'Per guest per night' },
    { id: 'add-4', name: 'Lodge Hydro Spa Pass', price: 550, description: 'All-day mineral plunge & sauna' },
  ];

  const toggleAddon = (id: string) => {
    setSelectedAddons(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  const addOnsTotal = addOnCatalog
    .filter(a => selectedAddons.includes(a.id))
    .reduce((sum, a) => sum + a.price, 0);

  const roomSubtotal = effectiveRate * nights;
  const calculatedTaxes = taxExempt ? 0 : Math.round((roomSubtotal + addOnsTotal) * 0.1);
  const computedGrandTotal = roomSubtotal + addOnsTotal + calculatedTaxes;
  
  const effectiveGrandTotal = isCustomTotalOverride && typeof customTotalPriceInput === 'number'
    ? Math.max(0, customTotalPriceInput)
    : computedGrandTotal;

  const handleResetToStandard = () => {
    if (currentRoom) {
      setCustomNightlyRate(currentRoom.basePrice);
      setIsRateOverridden(false);
      setIsCustomTotalOverride(false);
      setCustomTotalPriceInput('');
      setTaxExempt(false);
      setRateReason('');
    }
  };

  const handleApplyDiscountPercent = (percent: number) => {
    if (!currentRoom) return;
    const discounted = Math.round(currentRoom.basePrice * (1 - percent / 100));
    setCustomNightlyRate(discounted);
    setIsRateOverridden(true);
    setRateReason(percent === 100 ? 'Complimentary Stay (Approved)' : `${percent}% Promotional Discount`);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentRoom || !guestName || !guestEmail) return;

    setErrorMessage('');
    setIsSubmitting(true);

    try {
      const chosenAddOns = addOnCatalog
        .filter(a => selectedAddons.includes(a.id))
        .map(a => ({ id: a.id, name: a.name, price: a.price }));

      const rateNoteSegments = [
        specialRequests,
        isCustomRateActive ? `[Custom Rate: R${effectiveRate.toLocaleString()}/night${rateReason ? ` - ${rateReason}` : ''}]` : '',
        isCustomTotalOverride ? `[Flat Total Override: R${effectiveGrandTotal.toLocaleString()}]` : '',
        taxExempt ? '[Tax Exempt / Service Waived]' : ''
      ].filter(Boolean);

      await createBooking({
        guestName,
        guestEmail,
        guestPhone: guestPhone || '+1 (555) 000-0000',
        roomId: currentRoom.id,
        checkIn,
        checkOut,
        adults,
        children,
        addOns: chosenAddOns,
        specialRequests: rateNoteSegments.join(' • '),
        paymentMethod,
        paid: isPaid,
        customRoomRate: effectiveRate,
        customTaxes: calculatedTaxes,
        customTotalPrice: effectiveGrandTotal,
      });

      onBookingCreated();
      onClose();
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to confirm reservation');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/40 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-2xl w-full max-h-[92vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-900 text-white">
          <div className="flex items-center gap-2">
            <Bed className="w-5 h-5 text-indigo-400" />
            <div>
              <h2 className="text-base font-bold text-white tracking-tight">New Room Reservation</h2>
              <p className="text-[11px] text-slate-400">
                Front desk express booking with real-time room lock
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4 text-xs">
          {errorMessage && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Room Selector */}
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-600 mb-1">
              Select Room *
            </label>
            <select
              value={roomId}
              onChange={e => setRoomId(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              {rooms.map(room => (
                <option key={room.id} value={room.id} disabled={room.status === 'maintenance'}>
                  Room {room.number} • Floor {room.floor} • {room.typeName} (R{room.basePrice.toLocaleString()}/night)
                  {room.status !== 'available' ? ` - [Currently ${room.status.toUpperCase()}]` : ' - [READY]'}
                </option>
              ))}
            </select>
          </div>

          {/* Dates & Party Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">Check-In *</label>
              <input
                type="date"
                required
                value={checkIn}
                onChange={e => {
                  const newIn = e.target.value;
                  setCheckIn(newIn);
                  if (checkOut <= newIn) {
                    setCheckOut(addDaysToDateStr(newIn, 1));
                  }
                }}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">Check-Out *</label>
              <input
                type="date"
                required
                value={checkOut}
                onChange={e => setCheckOut(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">Adults</label>
              <select
                value={adults}
                onChange={e => setAdults(Number(e.target.value))}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              >
                <option value={1}>1 Adult</option>
                <option value={2}>2 Adults</option>
                <option value={3}>3 Adults</option>
                <option value={4}>4 Adults</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">Children</label>
              <select
                value={children}
                onChange={e => setChildren(Number(e.target.value))}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              >
                <option value={0}>0 Kids</option>
                <option value={1}>1 Child</option>
                <option value={2}>2 Kids</option>
              </select>
            </div>
          </div>

          {/* Pricing & Rate Customization Controls */}
          <div className="p-3.5 bg-indigo-50/60 border border-indigo-100 rounded-2xl space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Tag className="w-4 h-4 text-indigo-600" />
                <span className="font-bold text-[11px] text-slate-800 uppercase tracking-wider">
                  Reservation Pricing & Rate Controls
                </span>
              </div>
              {isCustomRateActive ? (
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
                    Custom Rate Active (Std: R{standardRate.toLocaleString()})
                  </span>
                  <button
                    type="button"
                    onClick={handleResetToStandard}
                    className="text-[10px] text-indigo-600 hover:text-indigo-800 font-bold flex items-center gap-1 transition-colors"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Reset Standard</span>
                  </button>
                </div>
              ) : (
                <span className="text-[11px] text-slate-500 font-medium">
                  Standard: <strong className="text-slate-800 font-mono">R{standardRate.toLocaleString()}</strong>/night
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Nightly Room Rate (R) *
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2 text-slate-400 font-mono font-bold text-xs">R</span>
                  <input
                    type="number"
                    min="0"
                    step="50"
                    value={customNightlyRate}
                    onChange={e => {
                      const val = e.target.value === '' ? '' : Number(e.target.value);
                      setCustomNightlyRate(val);
                      setIsRateOverridden(true);
                    }}
                    placeholder={String(standardRate)}
                    className="w-full bg-white border border-slate-200 rounded-xl pl-7 pr-3 py-2 text-slate-900 font-mono font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Rate Adjustment Reason (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. VIP Negotiated Rate, Corporate, Returning Guest"
                  value={rateReason}
                  onChange={e => setRateReason(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>
            </div>

            {/* Quick Adjustment Presets */}
            <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 mr-1">Quick Presets:</span>
              <button
                type="button"
                onClick={handleResetToStandard}
                className={`px-2 py-1 rounded-lg text-[10px] font-bold border transition-colors ${
                  !isCustomRateActive && !isCustomTotalOverride
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                Standard Rate
              </button>
              <button
                type="button"
                onClick={() => handleApplyDiscountPercent(10)}
                className="px-2 py-1 rounded-lg text-[10px] font-bold bg-white text-slate-700 border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/50 transition-colors"
              >
                -10% VIP
              </button>
              <button
                type="button"
                onClick={() => handleApplyDiscountPercent(15)}
                className="px-2 py-1 rounded-lg text-[10px] font-bold bg-white text-slate-700 border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/50 transition-colors"
              >
                -15% Special
              </button>
              <button
                type="button"
                onClick={() => handleApplyDiscountPercent(20)}
                className="px-2 py-1 rounded-lg text-[10px] font-bold bg-white text-slate-700 border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/50 transition-colors"
              >
                -20% Corporate
              </button>
              <button
                type="button"
                onClick={() => handleApplyDiscountPercent(100)}
                className="px-2 py-1 rounded-lg text-[10px] font-bold bg-white text-rose-700 border border-rose-200 hover:bg-rose-50 transition-colors"
              >
                Comp (R0)
              </button>
            </div>

            {/* Overrides: Flat Total Override & Tax Exemption */}
            <div className="pt-2 border-t border-indigo-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <label className="flex items-center gap-2 cursor-pointer select-none text-[11px] text-slate-700 font-medium">
                <input
                  type="checkbox"
                  checked={isCustomTotalOverride}
                  onChange={e => {
                    setIsCustomTotalOverride(e.target.checked);
                    if (e.target.checked && customTotalPriceInput === '') {
                      setCustomTotalPriceInput(computedGrandTotal);
                    }
                  }}
                  className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                />
                <span>Manual Flat Grand Total Override</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer select-none text-[11px] text-slate-700 font-medium">
                <input
                  type="checkbox"
                  checked={taxExempt}
                  onChange={e => setTaxExempt(e.target.checked)}
                  className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                />
                <span>Waive Taxes & Service Fee (Tax-Exempt)</span>
              </label>
            </div>

            {isCustomTotalOverride && (
              <div className="p-2.5 bg-white border border-indigo-200 rounded-xl space-y-1">
                <label className="block text-[11px] font-semibold text-slate-700">
                  Fixed Grand Total (R) *
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2 text-slate-400 font-mono font-bold text-xs">R</span>
                  <input
                    type="number"
                    min="0"
                    step="50"
                    value={customTotalPriceInput}
                    onChange={e => setCustomTotalPriceInput(e.target.value === '' ? '' : Number(e.target.value))}
                    placeholder={String(computedGrandTotal)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-7 pr-3 py-1.5 text-indigo-700 font-mono font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>
                <p className="text-[10px] text-slate-400">
                  Direct override will be billed and stored on the guest folio & reservation record.
                </p>
              </div>
            )}
          </div>

          {/* Guest Information */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">Guest Full Name *</label>
              <input
                type="text"
                required
                placeholder="e.g. Jonathan Drake"
                value={guestName}
                onChange={e => setGuestName(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">Email Address *</label>
              <input
                type="email"
                required
                placeholder="j.drake@domain.com"
                value={guestEmail}
                onChange={e => setGuestEmail(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">Phone Number</label>
              <input
                type="tel"
                placeholder="+1 (555) 890-1234"
                value={guestPhone}
                onChange={e => setGuestPhone(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">Payment Method</label>
              <select
                value={paymentMethod}
                onChange={e => setPaymentMethod(e.target.value as any)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              >
                <option value="credit_card">Credit Card (Instant Auth)</option>
                <option value="front_desk">Pay at Front Desk</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">Special Notes / Dietary</label>
            <input
              type="text"
              placeholder="e.g. Late arrival around 20:00; feather pillow requested"
              value={specialRequests}
              onChange={e => setSpecialRequests(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          {/* Add-ons Selector */}
          <div className="pt-2">
            <span className="block text-[11px] font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
              Add-On Amenities
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {addOnCatalog.map(addon => {
                const isSelected = selectedAddons.includes(addon.id);
                return (
                  <div
                    key={addon.id}
                    onClick={() => toggleAddon(addon.id)}
                    className={`p-2.5 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
                      isSelected
                        ? 'bg-indigo-50 border-indigo-300 text-slate-900'
                        : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <div
                        className={`w-4 h-4 rounded border flex items-center justify-center ${
                          isSelected ? 'bg-indigo-600 border-indigo-600 text-white' : 'border-slate-300 bg-white'
                        }`}
                      >
                        {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                      </div>
                      <span className="font-semibold text-[11px]">{addon.name}</span>
                    </div>
                    <span className="font-mono text-[11px] font-bold">+R{addon.price.toLocaleString()}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Financial Calculation Summary */}
          <div className="bg-slate-50 rounded-2xl p-4 mt-3 border border-slate-200 text-xs">
            <div className="flex justify-between text-slate-600 mb-1">
              <span>
                Room #{currentRoom?.number} ({nights} nights @ R{effectiveRate.toLocaleString()}):
              </span>
              <div className="flex items-center gap-1.5">
                {isCustomRateActive && (
                  <span className="text-[10px] font-semibold text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200">
                    Custom Rate
                  </span>
                )}
                <span className="font-mono font-semibold text-slate-900">R{roomSubtotal.toLocaleString()}</span>
              </div>
            </div>
            {addOnsTotal > 0 && (
              <div className="flex justify-between text-slate-600 mb-1">
                <span>Add-Ons ({selectedAddons.length}):</span>
                <span className="font-mono font-semibold text-slate-900">+R{addOnsTotal.toLocaleString()}</span>
              </div>
            )}
            <div className="flex justify-between text-slate-600 mb-1">
              <span>Taxes & Service (10%):</span>
              <span className="font-mono font-semibold text-slate-900">
                {taxExempt ? <span className="text-emerald-600 font-bold">Waived (R0)</span> : `+R${calculatedTaxes.toLocaleString()}`}
              </span>
            </div>
            {isCustomTotalOverride && (
              <div className="flex justify-between text-amber-700 mb-1 font-medium">
                <span>Direct Flat Total Applied:</span>
                <span className="font-mono font-semibold">R{effectiveGrandTotal.toLocaleString()}</span>
              </div>
            )}
            <div className="flex justify-between text-slate-900 font-bold pt-2 border-t border-slate-200 text-sm">
              <span>Grand Total</span>
              <span className="font-mono text-indigo-600">R{effectiveGrandTotal.toLocaleString()}</span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-2 flex items-center justify-end gap-2.5">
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
              className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white rounded-xl font-semibold shadow-xs transition-all flex items-center gap-1.5"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>{isSubmitting ? 'Locking Reservation...' : 'Confirm & Save Booking'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
