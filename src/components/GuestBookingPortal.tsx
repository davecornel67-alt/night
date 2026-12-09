import React, { useState, useEffect } from 'react';
import { Room, Booking, AddOnService } from '../types';
import { checkRoomAvailability, createBooking } from '../services/api';
import { 
  getTodayDateStr, 
  addDaysToDateStr, 
  calculateNightsBetween 
} from '../utils/dateUtils';
import confetti from 'canvas-confetti';
import { 
  Calendar, 
  Users, 
  Search, 
  Check, 
  Sparkles, 
  CreditCard, 
  ShieldCheck, 
  MapPin, 
  Star,
  ChevronRight,
  ArrowLeft,
  Bed,
  Coffee,
  Wifi,
  Tv,
  Car,
  Wine,
  Maximize2,
  Sliders,
  Tag,
  Percent,
  RotateCcw
} from 'lucide-react';
import { LodgeInfo } from '../types';

interface GuestBookingPortalProps {
  onBookingSuccess: () => void;
  onSwitchToFrontDesk: () => void;
  lodgeInfo?: LodgeInfo | null;
  onOpenAdminModal?: () => void;
}

export const GuestBookingPortal: React.FC<GuestBookingPortalProps> = ({
  onBookingSuccess,
  onSwitchToFrontDesk,
  lodgeInfo,
  onOpenAdminModal,
}) => {
  const today = getTodayDateStr();
  const defaultCheckIn = today;
  const defaultCheckOut = addDaysToDateStr(today, 2);

  const [checkIn, setCheckIn] = useState(defaultCheckIn);
  const [checkOut, setCheckOut] = useState(defaultCheckOut);
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);

  const [availableRooms, setAvailableRooms] = useState<Room[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState('');

  // Selected Room & Step (1: Browse, 2: Details & Addons, 3: Confirmed)
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [step, setStep] = useState<1 | 2 | 3>(1);

  // Guest Form
  const [guestName, setGuestName] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [specialRequests, setSpecialRequests] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);

  // Promo Code / Discount
  const [promoCodeInput, setPromoCodeInput] = useState('');
  const [promoDiscount, setPromoDiscount] = useState<{
    code: string;
    percent?: number;
    amount?: number;
    label: string;
  } | null>(null);
  const [promoMessage, setPromoMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  // Add-ons
  const [availableAddOns, setAvailableAddOns] = useState<AddOnService[]>([
    {
      id: 'add-1',
      name: 'Private Airport Chauffeur',
      price: 850,
      description: 'Luxury lodge transfer with luggage assistance',
      selected: false,
    },
    {
      id: 'add-2',
      name: 'Artisan Champagne & Canapés',
      price: 1200,
      description: 'Cap Classique vintage sparkling wine & artisanal delicacies on arrival',
      selected: false,
    },
    {
      id: 'add-3',
      name: 'Daily Gourmet Farm Breakfast',
      price: 350,
      description: 'Chef-curated organic breakfast per guest per morning',
      selected: true,
    },
    {
      id: 'add-4',
      name: 'Lodge Hydro Spa & Sauna Pass',
      price: 550,
      description: 'Full day access to mineral plunge pool, herbal sauna, and salt baths',
      selected: false,
    },
    {
      id: 'add-5',
      name: 'Guided Nature & Bush Walk',
      price: 450,
      description: 'Expert ranger-guided trail with birdwatching and botanical tour',
      selected: false,
    },
  ]);

  const searchAvailability = async () => {
    setIsSearching(true);
    setSearchError('');
    try {
      const res = await checkRoomAvailability({
        checkIn,
        checkOut,
        adults,
        children,
      });
      setAvailableRooms(res.rooms);
    } catch (err: any) {
      setSearchError(err.message || 'Failed to check availability');
    } finally {
      setIsSearching(false);
    }
  };

  useEffect(() => {
    searchAvailability();
  }, []);

  const calculateNights = () => {
    return calculateNightsBetween(checkIn, checkOut);
  };

  const nights = calculateNights();

  const toggleAddOn = (id: string) => {
    setAvailableAddOns(prev =>
      prev.map(item => (item.id === id ? { ...item, selected: !item.selected } : item))
    );
  };

  const selectedAddOns = availableAddOns.filter(a => a.selected);
  const addOnsTotal = selectedAddOns.reduce((sum, item) => sum + item.price, 0);

  // Price calculations with promo / custom discount support
  const baseNightlyRate = selectedRoom ? selectedRoom.basePrice : 0;
  const effectiveNightlyRate = promoDiscount?.percent 
    ? Math.round(baseNightlyRate * (1 - promoDiscount.percent / 100))
    : baseNightlyRate;
    
  const unadjustedSubtotal = effectiveNightlyRate * nights;
  const roomSubtotal = promoDiscount?.amount 
    ? Math.max(0, unadjustedSubtotal - promoDiscount.amount)
    : unadjustedSubtotal;

  const taxes = Math.round((roomSubtotal + addOnsTotal) * 0.1);
  const grandTotal = roomSubtotal + addOnsTotal + taxes;

  const handleApplyPromo = (codeToApply?: string) => {
    const code = (codeToApply || promoCodeInput).trim().toUpperCase();
    setPromoMessage(null);
    if (!code) return;

    if (code === 'WELCOME10') {
      setPromoDiscount({ code, percent: 10, label: '10% Welcome Discount' });
      setPromoMessage({ text: '10% Welcome Discount applied!', type: 'success' });
    } else if (code === 'SAFARI20') {
      setPromoDiscount({ code, percent: 20, label: '20% Safari Special' });
      setPromoMessage({ text: '20% Safari Special applied!', type: 'success' });
    } else if (code === 'ESCAPE15') {
      setPromoDiscount({ code, percent: 15, label: '15% Lodge Getaway' });
      setPromoMessage({ text: '15% Lodge Getaway applied!', type: 'success' });
    } else if (code === 'DIRECT500') {
      setPromoDiscount({ code, amount: 500, label: 'R500 Direct Booking Credit' });
      setPromoMessage({ text: 'R500 Direct Booking Credit applied!', type: 'success' });
    } else {
      setPromoMessage({ text: 'Invalid promo code. Try WELCOME10 or SAFARI20', type: 'error' });
    }
  };

  const handleRemovePromo = () => {
    setPromoDiscount(null);
    setPromoCodeInput('');
    setPromoMessage(null);
  };

  const handleCompleteBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRoom || !guestName || !guestEmail) return;

    setIsSubmitting(true);
    try {
      const specialNotes = [
        specialRequests,
        promoDiscount ? `[Promo Code Applied: ${promoDiscount.code} (${promoDiscount.label})]` : ''
      ].filter(Boolean).join(' • ');

      const result = await createBooking({
        guestName,
        guestEmail,
        guestPhone: guestPhone || '+1 (555) 000-0000',
        roomId: selectedRoom.id,
        checkIn,
        checkOut,
        adults,
        children,
        addOns: selectedAddOns.map(a => ({ id: a.id, name: a.name, price: a.price })),
        specialRequests: specialNotes,
        paymentMethod: 'credit_card',
        paid: true,
        customRoomRate: effectiveNightlyRate,
        customTaxes: taxes,
        customTotalPrice: grandTotal,
      });

      setConfirmedBooking(result.booking);
      setStep(3);

      // Trigger Confetti!
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
        });
      } catch {
        // confetti fallback
      }

      onBookingSuccess();
    } catch (err: any) {
      alert(err.message || 'Error processing reservation');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto pb-12">
      {/* Hero Banner with Search Card */}
      <div className="relative rounded-3xl overflow-hidden bg-slate-900 text-white shadow-xl mb-8">
        <div className="absolute inset-0 z-0">
          <img
            src={lodgeInfo?.bannerUrl || "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1600&q=80"}
            alt={lodgeInfo?.name || "Nightingale Lodge"}
            className="w-full h-full object-cover opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/60 to-transparent" />
        </div>

        <div className="relative z-10 p-6 md:p-10">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
            <div className="max-w-2xl">
              <div className="flex items-center gap-2 text-indigo-400 text-xs font-semibold tracking-wider mb-2">
                <Sparkles className="w-4 h-4" />
                <span>Direct Lodge Booking Guarantee • {lodgeInfo?.location || 'Wilderness Sanctuary, Western Cape'}</span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
                Reserve Your Stay at {lodgeInfo?.name || 'Nightingale Lodge'}
              </h1>
              <p className="text-slate-300 text-sm mt-2 leading-relaxed">
                {lodgeInfo?.tagline || 'Experience boutique luxury, tranquil nature, and private chalets with instantaneous live room allocation.'}
              </p>
            </div>

            {onOpenAdminModal && (
              <button
                onClick={onOpenAdminModal}
                className="self-start px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold backdrop-blur-xs border border-white/20 flex items-center gap-1.5 transition-colors"
                title="Edit Lodge Details & Photos"
              >
                <Sliders className="w-3.5 h-3.5 text-indigo-300" />
                <span>Edit Lodge Info</span>
              </button>
            )}
          </div>

          {/* Search Availability Bar */}
          <div className="mt-8 bg-white/95 backdrop-blur-md rounded-2xl p-4 sm:p-5 text-slate-800 shadow-xl border border-white/20">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
              {/* Check-In */}
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
                  Check-In
                </label>
                <div className="relative">
                  <input
                    type="date"
                    min={today}
                    value={checkIn}
                    onChange={e => {
                      const newIn = e.target.value;
                      setCheckIn(newIn);
                      if (checkOut <= newIn) {
                        setCheckOut(addDaysToDateStr(newIn, 1));
                      }
                    }}
                    className="w-full text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                  />
                </div>
              </div>

              {/* Check-Out */}
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
                  Check-Out
                </label>
                <div className="relative">
                  <input
                    type="date"
                    min={checkIn || today}
                    value={checkOut}
                    onChange={e => setCheckOut(e.target.value)}
                    className="w-full text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                  />
                </div>
              </div>

              {/* Adults */}
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
                  Adults
                </label>
                <select
                  value={adults}
                  onChange={e => setAdults(Number(e.target.value))}
                  className="w-full text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                >
                  <option value={1}>1 Adult</option>
                  <option value={2}>2 Adults</option>
                  <option value={3}>3 Adults</option>
                  <option value={4}>4 Adults</option>
                </select>
              </div>

              {/* Children */}
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
                  Children
                </label>
                <select
                  value={children}
                  onChange={e => setChildren(Number(e.target.value))}
                  className="w-full text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                >
                  <option value={0}>0 Children</option>
                  <option value={1}>1 Child</option>
                  <option value={2}>2 Children</option>
                </select>
              </div>

              {/* Search Button */}
              <div className="flex items-end">
                <button
                  onClick={searchAvailability}
                  disabled={isSearching}
                  className="w-full h-[38px] bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white font-semibold text-xs rounded-xl shadow-xs flex items-center justify-center gap-1.5 transition-all"
                >
                  <Search className="w-4 h-4" />
                  <span>{isSearching ? 'Checking...' : 'Check Availability'}</span>
                </button>
              </div>
            </div>

            {searchError && (
              <p className="text-xs text-rose-600 font-medium mt-2">{searchError}</p>
            )}
          </div>
        </div>
      </div>

      {/* Step 1: Room Catalog & Availability Results */}
      {step === 1 && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-xl font-bold tracking-tight text-slate-900">
                Available Accommodations ({availableRooms.length} Rooms Found)
              </h2>
              <p className="text-xs text-slate-400">
                Rates for {nights} night{nights > 1 ? 's' : ''} ({checkIn} to {checkOut})
              </p>
            </div>

            <button
              onClick={onSwitchToFrontDesk}
              className="text-xs text-indigo-600 hover:text-indigo-700 font-semibold flex items-center gap-1"
            >
              <span>Back to Staff Front Desk View</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {availableRooms.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
              <Bed className="w-12 h-12 mx-auto text-slate-300 mb-3" />
              <h3 className="text-base font-bold text-slate-800">No rooms available for these dates</h3>
              <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
                All accommodations are fully committed for the selected date window. Try altering your check-in dates or party size.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {availableRooms.map(room => (
                <div
                  key={room.id}
                  className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col group"
                >
                  <div className="relative h-48 w-full overflow-hidden bg-slate-100">
                    <img
                      src={room.imageUrl}
                      alt={room.typeName}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute top-3 left-3 bg-slate-900/80 backdrop-blur-xs text-white text-xs font-bold font-mono px-2.5 py-1 rounded-xl border border-slate-700">
                      Room #{room.number}
                    </div>
                    <div className="absolute top-3 right-3 bg-indigo-600/90 text-white text-[11px] font-semibold px-2.5 py-1 rounded-xl backdrop-blur-xs flex items-center gap-1 shadow-xs">
                      <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                      <span>Instant Booking</span>
                    </div>
                  </div>

                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                          Floor {room.floor} • {room.bedType}
                        </span>
                        <div className="flex items-center text-amber-500 text-xs">
                          <Star className="w-3.5 h-3.5 fill-current" />
                          <Star className="w-3.5 h-3.5 fill-current" />
                          <Star className="w-3.5 h-3.5 fill-current" />
                          <Star className="w-3.5 h-3.5 fill-current" />
                          <Star className="w-3.5 h-3.5 fill-current" />
                        </div>
                      </div>

                      <h3 className="text-base font-bold text-slate-900 mb-1.5 tracking-tight">
                        {room.typeName}
                      </h3>

                      <p className="text-xs text-slate-500 line-clamp-2 mb-3 leading-relaxed">
                        {room.description}
                      </p>

                      <div className="flex flex-wrap gap-1.5 mb-4">
                        {room.amenities.slice(0, 3).map((am, i) => (
                          <span
                            key={i}
                            className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md font-medium"
                          >
                            {am}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                      <div>
                        <div className="flex items-baseline gap-1">
                          <span className="text-lg font-bold font-mono text-slate-900">
                            R{room.basePrice.toLocaleString()}
                          </span>
                          <span className="text-xs text-slate-400">/ night</span>
                        </div>
                        <span className="text-[10px] text-slate-400 font-mono">
                          R{(room.basePrice * nights).toLocaleString()} for {nights} night{nights > 1 ? 's' : ''}
                        </span>
                      </div>

                      <button
                        onClick={() => {
                          setSelectedRoom(room);
                          setStep(2);
                        }}
                        className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-xl shadow-xs flex items-center gap-1 transition-all"
                      >
                        <span>Reserve</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Step 2: Guest Information, Custom Add-Ons, and Confirmation */}
      {step === 2 && selectedRoom && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 md:p-8 shadow-xs">
          <button
            onClick={() => setStep(1)}
            className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-800 font-semibold mb-6 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Choose different room</span>
          </button>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Left: Form & Add-ons */}
            <div className="lg:col-span-7 space-y-6">
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                  Guest Details & Preferences
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  Complete your direct booking to receive instant keyless confirmation
                </p>
              </div>

              <form onSubmit={handleCompleteBooking} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Vivienne Montgomery"
                      value={guestName}
                      onChange={e => setGuestName(e.target.value)}
                      className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-slate-300"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="v.montgomery@domain.com"
                      value={guestEmail}
                      onChange={e => setGuestEmail(e.target.value)}
                      className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-slate-300"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="+1 (555) 345-9810"
                      value={guestPhone}
                      onChange={e => setGuestPhone(e.target.value)}
                      className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-slate-300"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Payment Option
                    </label>
                    <div className="w-full text-xs bg-slate-100 border border-slate-200 rounded-xl px-3 py-2 text-slate-700 flex items-center gap-2">
                      <CreditCard className="w-4 h-4 text-emerald-600" />
                      <span className="font-semibold">Instant Secure Card Guarantee</span>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Special Requests or Dietary Notes (Optional)
                  </label>
                  <textarea
                    rows={2}
                    placeholder="e.g. Quiet upper floor requested; celebrating wedding anniversary..."
                    value={specialRequests}
                    onChange={e => setSpecialRequests(e.target.value)}
                    className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-slate-300"
                  />
                </div>

                {/* Luxury Add-On Services Selection */}
                <div className="pt-4 border-t border-slate-100">
                  <h3 className="text-sm font-bold text-slate-900 mb-2">
                    Enhance Your Stay (Optional Add-Ons)
                  </h3>
                  <div className="space-y-2">
                    {availableAddOns.map(addon => (
                      <div
                        key={addon.id}
                        onClick={() => toggleAddOn(addon.id)}
                        className={`p-3 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
                          addon.selected
                            ? 'bg-indigo-50/70 border-indigo-300 shadow-2xs'
                            : 'bg-slate-50 border-slate-200 hover:bg-slate-100/70'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-5 h-5 rounded-md border flex items-center justify-center transition-colors ${
                              addon.selected
                                ? 'bg-indigo-600 border-indigo-600 text-white'
                                : 'border-slate-300 bg-white'
                            }`}
                          >
                            {addon.selected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                          </div>
                          <div>
                            <p className="text-xs font-bold text-slate-900">{addon.name}</p>
                            <p className="text-[11px] text-slate-500">{addon.description}</p>
                          </div>
                        </div>
                        <span className="font-mono text-xs font-bold text-slate-900 shrink-0 ml-3">
                          +R{addon.price.toLocaleString()}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-4">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white font-semibold text-sm rounded-xl shadow-xs transition-all flex items-center justify-center gap-2"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>
                      {isSubmitting ? 'Confirming Live Reservation...' : `Confirm & Book (${nights} Nights • R${grandTotal.toLocaleString()})`}
                    </span>
                  </button>
                  <p className="text-[11px] text-slate-400 text-center mt-2 flex items-center justify-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Atomic real-time room lock guarantees no double-booking</span>
                  </p>
                </div>
              </form>
            </div>

            {/* Right: Booking Summary Folio Preview */}
            <div className="lg:col-span-5">
              <div className="bg-slate-50 rounded-2xl border border-slate-200 p-5 sticky top-24">
                <div className="h-40 rounded-xl overflow-hidden mb-4 relative bg-slate-200">
                  <img
                    src={selectedRoom.imageUrl}
                    alt={selectedRoom.typeName}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute bottom-2 left-2 bg-slate-900/80 backdrop-blur-xs text-white text-xs font-mono font-bold px-2 py-0.5 rounded-lg">
                    Room #{selectedRoom.number}
                  </div>
                </div>

                <h3 className="text-lg font-bold tracking-tight text-slate-900">
                  {selectedRoom.typeName}
                </h3>
                <p className="text-xs text-slate-400 mb-3">
                  Floor {selectedRoom.floor} • {selectedRoom.bedType} • {selectedRoom.sizeSqFt} sq ft
                </p>

                <div className="space-y-2 py-3 border-y border-slate-200 text-xs">
                  <div className="flex justify-between text-slate-600">
                    <span>Dates:</span>
                    <span className="font-semibold text-slate-900">
                      {checkIn} → {checkOut} ({nights} nights)
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Party:</span>
                    <span className="font-semibold text-slate-900">
                      {adults} Adults{children > 0 ? `, ${children} Kids` : ''}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Room Rate:</span>
                    <span className="font-mono text-slate-900">
                      R{effectiveNightlyRate.toLocaleString()} × {nights} nights = R{unadjustedSubtotal.toLocaleString()}
                    </span>
                  </div>
                  {promoDiscount && (
                    <div className="flex justify-between text-emerald-700 bg-emerald-50 px-2 py-1 rounded-lg">
                      <span className="flex items-center gap-1 font-semibold">
                        <Tag className="w-3 h-3" />
                        <span>{promoDiscount.label}</span>
                      </span>
                      <span className="font-mono font-bold">
                        {promoDiscount.percent
                          ? `-${promoDiscount.percent}%`
                          : `-R${promoDiscount.amount?.toLocaleString()}`}
                      </span>
                    </div>
                  )}
                  {selectedAddOns.length > 0 && (
                    <div className="flex justify-between text-slate-600">
                      <span>Add-On Services ({selectedAddOns.length}):</span>
                      <span className="font-mono text-slate-900">+R{addOnsTotal.toLocaleString()}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-slate-600">
                    <span>Taxes & Lodge Fee (10%):</span>
                    <span className="font-mono text-slate-900">+R{taxes.toLocaleString()}</span>
                  </div>
                </div>

                {/* Promo Code Entry Box */}
                <div className="py-3 border-b border-slate-200">
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    Have a Promo or Voucher Code?
                  </label>
                  {promoDiscount ? (
                    <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2 text-xs text-emerald-800">
                      <div className="flex items-center gap-1.5 font-bold">
                        <Tag className="w-3.5 h-3.5 text-emerald-600" />
                        <span>{promoDiscount.code} applied ({promoDiscount.label})</span>
                      </div>
                      <button
                        type="button"
                        onClick={handleRemovePromo}
                        className="text-slate-400 hover:text-slate-600 p-0.5 rounded transition-colors"
                        title="Remove promo code"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <div>
                      <div className="flex gap-1.5">
                        <input
                          type="text"
                          placeholder="e.g. WELCOME10 or SAFARI20"
                          value={promoCodeInput}
                          onChange={e => setPromoCodeInput(e.target.value)}
                          className="flex-1 text-xs bg-white border border-slate-200 rounded-xl px-3 py-1.5 uppercase font-mono font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                        />
                        <button
                          type="button"
                          onClick={() => handleApplyPromo()}
                          className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold transition-colors"
                        >
                          Apply
                        </button>
                      </div>
                      {promoMessage && (
                        <p
                          className={`text-[11px] mt-1 font-medium ${
                            promoMessage.type === 'success' ? 'text-emerald-600' : 'text-rose-600'
                          }`}
                        >
                          {promoMessage.text}
                        </p>
                      )}
                      <div className="flex items-center gap-1.5 mt-2">
                        <span className="text-[10px] text-slate-400">Try:</span>
                        <button
                          type="button"
                          onClick={() => handleApplyPromo('WELCOME10')}
                          className="text-[10px] text-indigo-600 hover:underline font-semibold bg-indigo-50 px-1.5 py-0.5 rounded"
                        >
                          WELCOME10 (-10%)
                        </button>
                        <button
                          type="button"
                          onClick={() => handleApplyPromo('SAFARI20')}
                          className="text-[10px] text-indigo-600 hover:underline font-semibold bg-indigo-50 px-1.5 py-0.5 rounded"
                        >
                          SAFARI20 (-20%)
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                <div className="pt-3 flex items-baseline justify-between">
                  <span className="text-sm font-bold text-slate-900">Total Price</span>
                  <span className="text-2xl font-mono font-bold text-indigo-600">
                    R{grandTotal.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Step 3: Confirmed Voucher */}
      {step === 3 && confirmedBooking && (
        <div className="bg-white rounded-3xl border border-slate-200 p-8 md:p-12 shadow-xs text-center max-w-2xl mx-auto">
          <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-4">
            <Check className="w-8 h-8 stroke-[3]" />
          </div>

          <span className="text-xs font-bold uppercase tracking-widest text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
            Real-Time Reservation Confirmed
          </span>

          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mt-3">
            Welcome to Nightingale Lodge, {confirmedBooking.guestName}!
          </h2>
          <p className="text-slate-500 text-xs sm:text-sm mt-1">
            Your booking has been registered in the hotel management system. Room #{confirmedBooking.roomNumber} has been locked and allocated.
          </p>

          <div className="my-6 p-5 bg-slate-50 rounded-2xl border border-slate-200 text-left font-sans text-xs space-y-2">
            <div className="flex justify-between pb-2 border-b border-slate-200 font-bold text-slate-900">
              <span>Confirmation Number</span>
              <span className="font-mono text-indigo-600">{confirmedBooking.id}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Room Assigned</span>
              <span className="font-semibold text-slate-900">
                #{confirmedBooking.roomNumber} ({confirmedBooking.roomType})
              </span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Check-in Date</span>
              <span className="font-semibold text-slate-900">{confirmedBooking.checkIn} (from 15:00)</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Check-out Date</span>
              <span className="font-semibold text-slate-900">{confirmedBooking.checkOut} (until 11:00)</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Total Paid</span>
              <span className="font-mono font-bold text-emerald-700">
                R{confirmedBooking.totalPrice.toLocaleString()} (Paid in Full)
              </span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              onClick={onSwitchToFrontDesk}
              className="w-full sm:w-auto px-6 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs rounded-xl transition-all flex items-center justify-center gap-1.5"
            >
              <span>View in Front Desk Matrix</span>
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => {
                setStep(1);
                setSelectedRoom(null);
                setConfirmedBooking(null);
                searchAvailability();
              }}
              className="w-full sm:w-auto px-6 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-xl transition-colors"
            >
              Book Another Room
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
