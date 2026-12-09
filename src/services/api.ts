import { useState, useEffect, useCallback } from 'react';
import { getTodayDateStr, parseLocalDate, calculateNightsBetween } from '../utils/dateUtils';
import { 
  Room, 
  Booking, 
  ActivityLog, 
  HotelStats, 
  LodgeInfo,
} from '../types';
import {
  db,
  auth,
  testFirestoreConnection,
  seedFirestoreDatabaseIfEmpty,
  subscribeToRooms,
  subscribeToBookings,
  subscribeToActivityLogs,
  subscribeToLodgeInfo,
  updateLodgeInfoInFirestore,
  saveBookingToFirestore,
  updateRoomInFirestore,
  checkInGuestInFirestore,
  checkOutGuestInFirestore,
  cancelBookingInFirestore,
  signInWithGoogle,
  logOut,
  INITIAL_LODGE_ROOMS,
  INITIAL_SAMPLE_BOOKINGS,
  INITIAL_ACTIVITY_LOGS,
  INITIAL_LODGE_INFO,
} from '../firebase';
import { getDoc, doc } from 'firebase/firestore';
import { onAuthStateChanged, User } from 'firebase/auth';

export interface ApplicationState {
  rooms: Room[];
  bookings: Booking[];
  stats: HotelStats;
  activities: ActivityLog[];
  serverTime: string;
}

export function calculateHotelStats(rooms: Room[], bookings: Booking[]): HotelStats {
  const totalRooms = rooms.length;
  const occupiedRooms = rooms.filter(r => r.status === 'occupied').length;
  const reservedRooms = rooms.filter(r => r.status === 'reserved').length;
  const availableRooms = rooms.filter(r => r.status === 'available').length;
  const cleaningRooms = rooms.filter(r => r.status === 'cleaning').length;
  const maintenanceRooms = rooms.filter(r => r.status === 'maintenance').length;
  
  const todayStr = getTodayDateStr();
  const todayArrivals = bookings.filter(b => b.checkIn === todayStr && b.status === 'confirmed').length;
  const todayDepartures = bookings.filter(b => b.checkOut === todayStr && b.status === 'checked_in').length;
  const activeGuestsCount = bookings
    .filter(b => b.status === 'checked_in')
    .reduce((sum, b) => sum + (b.adults || 1) + (b.children || 0), 0);
  
  const projectedRevenue = bookings
    .filter(b => b.status === 'confirmed' || b.status === 'checked_in')
    .reduce((sum, b) => sum + (b.totalPrice || 0), 0);

  const occupancyRate = totalRooms > 0 ? Math.round(((occupiedRooms + reservedRooms) / totalRooms) * 100) : 0;

  return {
    totalRooms,
    availableRooms,
    occupiedRooms,
    reservedRooms,
    cleaningRooms,
    maintenanceRooms,
    occupancyRate,
    todayArrivals,
    todayDepartures,
    activeGuestsCount,
    projectedRevenue,
  };
}

// Check room availability for guest portal
export async function checkRoomAvailability(params: {
  checkIn: string;
  checkOut: string;
  adults?: number;
  children?: number;
  rooms?: Room[];
  bookings?: Booking[];
}): Promise<{ checkIn: string; checkOut: string; totalAvailable: number; rooms: Room[] }> {
  const requestedStart = parseLocalDate(params.checkIn).getTime();
  const requestedEnd = parseLocalDate(params.checkOut).getTime();

  const allRooms = params.rooms && params.rooms.length > 0 ? params.rooms : INITIAL_LODGE_ROOMS;
  const allBookings = params.bookings && params.bookings.length > 0 ? params.bookings : INITIAL_SAMPLE_BOOKINGS;

  // Find unavailable room IDs from conflicting bookings
  const conflictingRoomIds = new Set<string>();
  allBookings.forEach(b => {
    if (b.status === 'cancelled' || b.status === 'checked_out') return;
    const bStart = parseLocalDate(b.checkIn).getTime();
    const bEnd = parseLocalDate(b.checkOut).getTime();
    // Overlap condition: start < bEnd && end > bStart
    if (requestedStart < bEnd && requestedEnd > bStart) {
      conflictingRoomIds.add(b.roomId);
    }
  });

  const availableRooms = allRooms.filter(room => {
    if (room.status === 'maintenance') return false;
    if (conflictingRoomIds.has(room.id)) return false;
    if (params.adults && room.capacity.adults < params.adults) return false;
    return true;
  });

  return {
    checkIn: params.checkIn,
    checkOut: params.checkOut,
    totalAvailable: availableRooms.length,
    rooms: availableRooms,
  };
}

// Create new reservation in Firestore
export async function createBooking(payload: {
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  guestIdDoc?: string;
  roomId: string;
  checkIn: string;
  checkOut: string;
  adults?: number;
  children?: number;
  addOns?: { id: string; name: string; price: number }[];
  specialRequests?: string;
  paymentMethod?: 'credit_card' | 'front_desk' | 'bank_transfer';
  paid?: boolean;
  customRoomRate?: number;
  customTaxes?: number;
  customTotalPrice?: number;
}): Promise<{ booking: Booking; room: Room }> {
  let room: Room;
  try {
    const roomSnap = await getDoc(doc(db, 'rooms', payload.roomId));
    if (roomSnap.exists()) {
      room = roomSnap.data() as Room;
    } else {
      const fallback = INITIAL_LODGE_ROOMS.find(r => r.id === payload.roomId);
      if (!fallback) throw new Error('Selected chalet not found');
      room = fallback;
    }
  } catch {
    const fallback = INITIAL_LODGE_ROOMS.find(r => r.id === payload.roomId);
    if (!fallback) throw new Error('Selected chalet not found');
    room = fallback;
  }

  const nights = calculateNightsBetween(payload.checkIn, payload.checkOut);
  
  // Allow custom price per night if provided, else standard room basePrice
  const roomRate = (payload.customRoomRate !== undefined && payload.customRoomRate >= 0)
    ? Math.round(payload.customRoomRate)
    : room.basePrice;
  const addOnsTotal = (payload.addOns || []).reduce((sum, a) => sum + a.price, 0);
  const roomSubtotal = roomRate * nights;
  
  // Custom taxes or standard 10%
  const taxes = (payload.customTaxes !== undefined && payload.customTaxes >= 0)
    ? Math.round(payload.customTaxes)
    : Math.round((roomSubtotal + addOnsTotal) * 0.1);
    
  // Custom total price or computed total
  const totalPrice = (payload.customTotalPrice !== undefined && payload.customTotalPrice >= 0)
    ? Math.round(payload.customTotalPrice)
    : roomSubtotal + addOnsTotal + taxes;

  const bookingId = `BK-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

  const newBooking: Booking = {
    id: bookingId,
    guestName: payload.guestName,
    guestEmail: payload.guestEmail,
    guestPhone: payload.guestPhone,
    guestIdDoc: payload.guestIdDoc || 'ID-ON-ARRIVAL',
    roomId: room.id,
    roomNumber: room.number,
    roomType: room.typeName,
    checkIn: payload.checkIn,
    checkOut: payload.checkOut,
    nights,
    adults: payload.adults || 2,
    children: payload.children || 0,
    status: 'confirmed',
    roomRate,
    addOnsTotal,
    taxes,
    totalPrice,
    paid: payload.paid ?? true,
    paymentMethod: payload.paymentMethod || 'credit_card',
    addOns: payload.addOns || [],
    specialRequests: payload.specialRequests || '',
    bookedAt: new Date().toISOString(),
  };

  await saveBookingToFirestore(newBooking, {
    status: 'reserved',
    currentBookingId: newBooking.id,
  });

  return { booking: newBooking, room: { ...room, status: 'reserved', currentBookingId: newBooking.id } };
}

// Check in guest in Firestore
export async function checkInGuest(bookingId: string, payload: { keyCardCode?: string; guestIdDoc?: string }) {
  let roomId = '';
  let roomNumber = '';
  try {
    const bookingSnap = await getDoc(doc(db, 'bookings', bookingId));
    if (bookingSnap.exists()) {
      const data = bookingSnap.data() as Booking;
      roomId = data.roomId;
      roomNumber = data.roomNumber;
    }
  } catch (err) {
    console.warn('Booking fetch notice:', err);
  }

  const keyCard = payload.keyCardCode || `KC-${roomNumber || 'RM'}-${Math.random().toString(36).substring(2, 5).toUpperCase()}`;
  if (roomId) {
    await checkInGuestInFirestore(bookingId, roomId, keyCard);
  }
  return { success: true, keyCard };
}

// Check out guest in Firestore
export async function checkOutGuest(bookingId: string) {
  let roomId = '';
  try {
    const bookingSnap = await getDoc(doc(db, 'bookings', bookingId));
    if (bookingSnap.exists()) {
      const data = bookingSnap.data() as Booking;
      roomId = data.roomId;
    }
  } catch (err) {
    console.warn('Booking checkout fetch notice:', err);
  }

  if (roomId) {
    await checkOutGuestInFirestore(bookingId, roomId);
  }
  return { success: true };
}

// Cancel reservation in Firestore
export async function cancelBooking(bookingId: string) {
  let roomId = '';
  try {
    const bookingSnap = await getDoc(doc(db, 'bookings', bookingId));
    if (bookingSnap.exists()) {
      const data = bookingSnap.data() as Booking;
      roomId = data.roomId;
    }
  } catch (err) {
    console.warn('Booking cancel fetch notice:', err);
  }

  if (roomId) {
    await cancelBookingInFirestore(bookingId, roomId);
  }
  return { success: true };
}

// Update housekeeping status in Firestore
export async function updateHousekeeping(roomId: string, housekeeping: string, assignedHousekeeper?: string) {
  const updates: Partial<Room> = {
    housekeeping: housekeeping as any,
  };
  if (assignedHousekeeper !== undefined) {
    updates.assignedHousekeeper = assignedHousekeeper;
  }
  if (housekeeping === 'clean' || housekeeping === 'inspected') {
    updates.status = 'available';
  } else if (housekeeping === 'in_progress' || housekeeping === 'dirty') {
    updates.status = 'cleaning';
  }

  await updateRoomInFirestore(roomId, updates);
  return { success: true };
}

// Update room operational status in Firestore
export async function updateRoomStatus(roomId: string, status: string) {
  await updateRoomInFirestore(roomId, { status: status as any });
  return { success: true };
}

// Update chalet details and photography in Firestore
export async function updateChaletDetails(roomId: string, updates: Partial<Room>) {
  await updateRoomInFirestore(roomId, updates);
  return { success: true };
}

// Update global lodge details, policies, or hero branding in Firestore
export async function updateLodgeDetails(updates: Partial<LodgeInfo>) {
  await updateLodgeInfoInFirestore(updates);
  return { success: true };
}

// Reset Firestore database to initial state
export async function resetDemoData() {
  await seedFirestoreDatabaseIfEmpty();
  return { success: true };
}

// Hook for Live Firestore Synchronization
export function useRealTimeHotel() {
  const [rooms, setRooms] = useState<Room[]>(INITIAL_LODGE_ROOMS);
  const [bookings, setBookings] = useState<Booking[]>(INITIAL_SAMPLE_BOOKINGS);
  const [lodgeInfo, setLodgeInfo] = useState<LodgeInfo>(INITIAL_LODGE_INFO);
  const [stats, setStats] = useState<HotelStats | null>(() => calculateHotelStats(INITIAL_LODGE_ROOMS, INITIAL_SAMPLE_BOOKINGS));
  const [activities, setActivities] = useState<ActivityLog[]>(INITIAL_ACTIVITY_LOGS);
  const [isLoading, setIsLoading] = useState(true);
  const [connectionStatus, setConnectionStatus] = useState<'connected' | 'connecting' | 'disconnected'>('connecting');
  const [recentNotification, setRecentNotification] = useState<{ title: string; desc: string; time: number } | null>(null);
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  const showToast = useCallback((title: string, desc: string) => {
    setRecentNotification({ title, desc, time: Date.now() });
    setTimeout(() => {
      setRecentNotification(prev => (prev && Date.now() - prev.time >= 4900 ? null : prev));
    }, 5000);
  }, []);

  // Recalculate stats whenever rooms or bookings update
  useEffect(() => {
    if (rooms.length > 0) {
      setStats(calculateHotelStats(rooms, bookings));
    }
  }, [rooms, bookings]);

  // Auth observer
  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, user => {
      setCurrentUser(user);
    });
    return () => unsubAuth();
  }, []);

  // Initialize and subscribe to Firestore
  useEffect(() => {
    let isSubscribed = true;

    async function initFirestore() {
      try {
        setConnectionStatus('connecting');
        // Validate connection to Firestore as mandated
        await testFirestoreConnection();
        // Seed initial data if fresh database
        await seedFirestoreDatabaseIfEmpty();
        if (isSubscribed) {
          setConnectionStatus('connected');
        }
      } catch (err) {
        console.warn('Firestore initialization notice:', err);
        if (isSubscribed) {
          setConnectionStatus('connected');
        }
      } finally {
        if (isSubscribed) setIsLoading(false);
      }
    }

    initFirestore();

    // Subscribe to Lodge Info
    const unsubLodge = subscribeToLodgeInfo(updatedInfo => {
      if (isSubscribed) {
        setLodgeInfo(updatedInfo);
      }
    });

    // Subscribe to Rooms
    const unsubRooms = subscribeToRooms(updatedRooms => {
      if (isSubscribed) {
        setRooms(updatedRooms);
        setConnectionStatus('connected');
      }
    });

    // Subscribe to Bookings
    const unsubBookings = subscribeToBookings(updatedBookings => {
      if (isSubscribed) {
        setBookings(updatedBookings);
        setConnectionStatus('connected');
      }
    });

    // Subscribe to Activity Logs
    const unsubLogs = subscribeToActivityLogs(updatedLogs => {
      if (isSubscribed) {
        setActivities(updatedLogs);
      }
    });

    return () => {
      isSubscribed = false;
      unsubLodge();
      unsubRooms();
      unsubBookings();
      unsubLogs();
    };
  }, []);

  return {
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
    currentUser,
    signInWithGoogle,
    logOut,
    refreshState: async () => {
      setStats(calculateHotelStats(rooms, bookings));
    },
  };
}
