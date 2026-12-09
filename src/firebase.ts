import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  GoogleAuthProvider, 
  signInWithPopup, 
  signOut as fbSignOut, 
  onAuthStateChanged,
  User 
} from 'firebase/auth';
import { 
  getFirestore, 
  collection, 
  doc, 
  getDoc,
  getDocs, 
  getDocFromServer, 
  setDoc, 
  updateDoc, 
  onSnapshot,
  query,
  orderBy,
  limit
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import { Room, Booking, ActivityLog, LodgeInfo } from './types';

// Initialize Firebase App
export const app = initializeApp(firebaseConfig);

// CRITICAL: Must pass firebaseConfig.firestoreDatabaseId as second argument
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

// Error Handling Specification as required by Firebase skill
export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid || null,
      email: auth.currentUser?.email || null,
      emailVerified: auth.currentUser?.emailVerified || null,
      isAnonymous: auth.currentUser?.isAnonymous || null,
      tenantId: auth.currentUser?.tenantId || null,
      providerInfo: auth.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Connection validation test as mandated by skill
export async function testFirestoreConnection(): Promise<boolean> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    console.log('Connected to Firestore database successfully');
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.warn('Firestore is operating in offline mode or waiting for connection.');
    }
    return false;
  }
}

// Auth Helpers
export async function signInWithGoogle(): Promise<User | null> {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    return result.user;
  } catch (error) {
    console.error('Google Sign-In failed:', error);
    throw error;
  }
}

export async function logOut(): Promise<void> {
  await fbSignOut(auth);
}

// Global Lodge Details
export const INITIAL_LODGE_INFO: LodgeInfo = {
  id: 'main',
  name: 'Nightingale Lodge',
  tagline: 'Boutique Wilderness & Luxury Safari Chalets',
  description: 'Perched along the seasonal riverbed in Hoedspruit Greater Kruger, Nightingale Lodge blends untamed African wilderness with bespoke chalet craftsmanship, private plunge pools, and intimate wildlife hospitality.',
  location: 'Greater Kruger Reserve, Hoedspruit, Limpopo, South Africa',
  phone: '+27 (0) 15 793 0214',
  email: 'concierge@nightingalelodge.co.za',
  checkInTime: '14:00',
  checkOutTime: '11:00',
  currency: 'ZAR (R)',
  bannerUrl: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1600&q=80',
  amenities: [
    'Private Plunge Pools',
    'Twice-Daily Safari Game Drives',
    'Elevated Stargazing Canopy Decks',
    'Artisanal Boma Campfire Dinners',
    'Lodge Hydro Spa & Sauna',
    'Solar Eco-Power & Starlink Wi-Fi',
    'Personal Butler & Chef Service',
    'Direct Waterhole Wildlife Views'
  ],
  updatedAt: new Date().toISOString(),
};

// Initial 6 Chalets for Nightingale Lodge
export const INITIAL_LODGE_ROOMS: Room[] = [
  {
    id: 'room-101',
    number: '101',
    floor: 1,
    type: 'standard',
    typeName: 'Kingfisher Chalet',
    status: 'available',
    housekeeping: 'clean',
    capacity: { adults: 2, children: 1 },
    bedType: 'King Bed',
    sizeSqFt: 480,
    basePrice: 1850,
    amenities: ['Private Bush Patio', 'Rain Shower', 'Artisanal Coffee Bar', 'High-Speed Wi-Fi', 'Binoculars & Nature Guide'],
    description: 'A secluded sanctuary with sweeping indigenous garden views, bespoke handcrafted furnishings, and a spacious sun terrace.',
    imageUrl: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'room-102',
    number: '102',
    floor: 1,
    type: 'deluxe',
    typeName: 'Wild Fig Garden Suite',
    status: 'occupied',
    housekeeping: 'inspected',
    assignedHousekeeper: 'Nomsa Dlamini',
    capacity: { adults: 2, children: 2 },
    bedType: 'California King',
    sizeSqFt: 580,
    basePrice: 2450,
    amenities: ['Outdoor Stone Bath', 'Forest Deck', 'Mini Wine Cooler', 'Espresso Machine', 'Bose Sound System'],
    description: 'Nestled beside ancient wild fig trees featuring an open-air stone soaking tub and panoramic forest canopy views.',
    imageUrl: 'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=800&q=80',
    currentBookingId: 'BK-2026-0901',
    keyCardAssigned: 'KC-102-A',
  },
  {
    id: 'room-103',
    number: '103',
    floor: 1,
    type: 'deluxe',
    typeName: 'Hornbill Twin Chalet',
    status: 'cleaning',
    housekeeping: 'in_progress',
    assignedHousekeeper: 'Thabo Ndlovu',
    capacity: { adults: 2, children: 0 },
    bedType: 'Two Queen Beds',
    sizeSqFt: 540,
    basePrice: 2250,
    amenities: ['Private Veranda', 'Dual Vanities', 'Organic Herb Amenities', 'In-Room Safe', 'Plush Robes & Slippers'],
    description: 'Perfect for safari companions or travelling pairs, boasting twin queen beds and direct pathway access to the waterhole viewing deck.',
    imageUrl: 'https://images.unsplash.com/photo-1591088398332-8a7791972843?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'room-104',
    number: '104',
    floor: 1,
    type: 'standard',
    typeName: 'Acacia Wilderness Chalet',
    status: 'available',
    housekeeping: 'clean',
    capacity: { adults: 2, children: 1 },
    bedType: 'King Bed',
    sizeSqFt: 510,
    basePrice: 1950,
    amenities: ['Shaded Veranda', 'Fireplace', 'Rain Shower', 'Local Botanicals Tea Bar', 'Star Gazing Loungers'],
    description: 'Framed by golden acacia canopies, providing an intimate setting with an evening wood-burning fireplace and stargazing terrace.',
    imageUrl: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'room-201',
    number: '201',
    floor: 2,
    type: 'suite',
    typeName: 'Sunbird Balcony Suite',
    status: 'occupied',
    housekeeping: 'inspected',
    assignedHousekeeper: 'Nomsa Dlamini',
    capacity: { adults: 2, children: 1 },
    bedType: 'King Bed',
    sizeSqFt: 720,
    basePrice: 3400,
    amenities: ['Elevated Canopy Balcony', 'Outdoor Daybed', 'Cocktail Bar', 'Freestanding Bathtub', 'Binoculars & Safari Scope'],
    description: 'Elevated second-level suite offering unobstructed views over the valley and drinking pool where native wildlife congregates at dusk.',
    imageUrl: 'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=800&q=80',
    currentBookingId: 'BK-2026-0902',
    keyCardAssigned: 'KC-201-B',
  },
  {
    id: 'room-202',
    number: '202',
    floor: 2,
    type: 'presidential',
    typeName: 'Fish Eagle Panorama Suite',
    status: 'cleaning',
    housekeeping: 'in_progress',
    assignedHousekeeper: 'Nomsa Dlamini',
    capacity: { adults: 4, children: 2 },
    bedType: 'Master King + Daybed',
    sizeSqFt: 1150,
    basePrice: 5200,
    amenities: ['Private Heated Plunge Pool', 'Wrap-around Horizon Deck', 'Personal Chef Dining Area', 'Wine Cellar', 'Butler Service'],
    description: 'The pinnacle of Nightingale Lodge luxury. Features a private heated plunge pool overlooking the reserve, wrap-around deck, and bespoke safari dining.',
    imageUrl: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=800&q=80',
  },
];

export const INITIAL_SAMPLE_BOOKINGS: Booking[] = [
  {
    id: 'BK-2026-0901',
    guestName: 'Liam & Olivia Vance',
    guestEmail: 'olivia.vance@gmail.com',
    guestPhone: '+27 82 459 1102',
    guestIdDoc: 'PASSPORT-ZA-8902',
    roomId: 'room-102',
    roomNumber: '102',
    roomType: 'Wild Fig Garden Suite',
    checkIn: '2026-09-04',
    checkOut: '2026-09-08',
    nights: 4,
    adults: 2,
    children: 0,
    status: 'checked_in',
    roomRate: 2450,
    addOnsTotal: 1750,
    taxes: 1155,
    totalPrice: 12705,
    paid: true,
    paymentMethod: 'credit_card',
    addOns: [
      { id: 'add-2', name: 'Artisan Champagne & Canapés', price: 1200 },
      { id: 'add-4', name: 'Lodge Hydro Spa Pass', price: 550 },
    ],
    specialRequests: 'Honeymoon anniversary celebration. Prefers late breakfast at 09:30 on the deck.',
    bookedAt: '2026-08-20T14:22:00Z',
    checkedInAt: '2026-09-04T15:10:00Z',
    keyCardCode: 'KC-102-A',
  },
  {
    id: 'BK-2026-0902',
    guestName: 'Sophia Rodriguez',
    guestEmail: 'sophia.r@alumni.stanford.edu',
    guestPhone: '+1 415 892 4431',
    guestIdDoc: 'PASSPORT-US-9912',
    roomId: 'room-201',
    roomNumber: '201',
    roomType: 'Sunbird Balcony Suite',
    checkIn: '2026-09-05',
    checkOut: '2026-09-09',
    nights: 4,
    adults: 1,
    children: 0,
    status: 'checked_in',
    roomRate: 3400,
    addOnsTotal: 850,
    taxes: 1445,
    totalPrice: 15895,
    paid: true,
    paymentMethod: 'credit_card',
    addOns: [
      { id: 'add-1', name: 'Private Airport Chauffeur', price: 850 },
    ],
    specialRequests: 'Wildlife photography focus. High-speed Wi-Fi requested for image uploads.',
    bookedAt: '2026-08-25T09:40:00Z',
    checkedInAt: '2026-09-05T14:45:00Z',
    keyCardCode: 'KC-201-B',
  },
  {
    id: 'BK-2026-0903',
    guestName: 'Marcus & Ethan Chen',
    guestEmail: 'm.chen@venturecap.sg',
    guestPhone: '+65 9123 4810',
    guestIdDoc: 'PASSPORT-SG-3341',
    roomId: 'room-104',
    roomNumber: '104',
    roomType: 'Acacia Wilderness Chalet',
    checkIn: '2026-09-07',
    checkOut: '2026-09-10',
    nights: 3,
    adults: 2,
    children: 0,
    status: 'confirmed',
    roomRate: 1950,
    addOnsTotal: 1250,
    taxes: 710,
    totalPrice: 7810,
    paid: true,
    paymentMethod: 'credit_card',
    addOns: [
      { id: 'add-3', name: 'Daily Gourmet Farm Breakfast', price: 350 },
      { id: 'add-5', name: 'Guided Nature & Bush Walk', price: 450 },
      { id: 'add-5b', name: 'Guided Nature & Bush Walk', price: 450 },
    ],
    specialRequests: 'Quiet location away from main reception. Arriving via rental 4x4 around 16:00.',
    bookedAt: '2026-09-01T11:05:00Z',
  },
  {
    id: 'BK-2026-0904',
    guestName: 'Dr. James Harrison',
    guestEmail: 'dr.harrison@oxfordmed.ac.uk',
    guestPhone: '+44 7700 900142',
    guestIdDoc: 'PASSPORT-GB-1184',
    roomId: 'room-103',
    roomNumber: '103',
    roomType: 'Hornbill Twin Chalet',
    checkIn: '2026-09-08',
    checkOut: '2026-09-11',
    nights: 3,
    adults: 2,
    children: 0,
    status: 'confirmed',
    roomRate: 2250,
    addOnsTotal: 850,
    taxes: 760,
    totalPrice: 8360,
    paid: true,
    paymentMethod: 'bank_transfer',
    addOns: [
      { id: 'add-1', name: 'Private Airport Chauffeur', price: 850 },
    ],
    specialRequests: 'Botanical garden interest, early morning bird walks requested.',
    bookedAt: '2026-09-02T16:15:00Z',
  },
];

export const INITIAL_ACTIVITY_LOGS: ActivityLog[] = [
  {
    id: 'log-1',
    timestamp: new Date(Date.now() - 1000 * 60 * 12).toISOString(),
    type: 'check_in',
    title: 'Guest Check-In Completed',
    description: 'Sophia Rodriguez checked into Sunbird Balcony Suite (Room 201). Key card KC-201-B assigned.',
    roomId: 'room-201',
    roomNumber: '201',
    bookingId: 'BK-2026-0902',
    actor: 'Front Desk',
  },
  {
    id: 'log-2',
    timestamp: new Date(Date.now() - 1000 * 60 * 35).toISOString(),
    type: 'housekeeping_updated',
    title: 'Room Cleaning In Progress',
    description: 'Nomsa Dlamini started sanitizing Fish Eagle Panorama Suite (Room 202).',
    roomId: 'room-202',
    roomNumber: '202',
    actor: 'Housekeeping',
  },
  {
    id: 'log-3',
    timestamp: new Date(Date.now() - 1000 * 60 * 55).toISOString(),
    type: 'booking_created',
    title: 'New Online Reservation Confirmed',
    description: 'Dr. James Harrison booked Hornbill Twin Chalet (Room 103) for 3 nights (R8,360).',
    roomId: 'room-103',
    roomNumber: '103',
    bookingId: 'BK-2026-0904',
    actor: 'Guest',
  },
  {
    id: 'log-4',
    timestamp: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
    type: 'housekeeping_updated',
    title: 'Room Inspected & Ready',
    description: 'Kingfisher Chalet (Room 101) inspected and marked Ready for immediate arrival.',
    roomId: 'room-101',
    roomNumber: '101',
    actor: 'Housekeeping',
  },
];

// Seed Firestore with Nightingale Lodge rooms & bookings if database is fresh
export async function seedFirestoreDatabaseIfEmpty(): Promise<void> {
  const roomsPath = 'rooms';
  let existingRoomsSnap;
  try {
    existingRoomsSnap = await getDocs(collection(db, roomsPath));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, roomsPath);
    return;
  }

  try {
    if (existingRoomsSnap.empty) {
      console.log('Seeding initial Nightingale Lodge chalets and data into Firestore...');
      // Seed Rooms
      for (const room of INITIAL_LODGE_ROOMS) {
        await setDoc(doc(db, roomsPath, room.id), room);
      }

      // Seed Bookings
      for (const booking of INITIAL_SAMPLE_BOOKINGS) {
        await setDoc(doc(db, 'bookings', booking.id), booking);
      }

      // Seed Activity Logs
      for (const log of INITIAL_ACTIVITY_LOGS) {
        await setDoc(doc(db, 'activityLogs', log.id), log);
      }
      console.log('Firestore seeding completed successfully.');
    }

    // Also seed Lodge Details if not present
    try {
      const lodgeSnap = await getDoc(doc(db, 'lodge', 'main'));
      if (!lodgeSnap.exists()) {
        await setDoc(doc(db, 'lodge', 'main'), INITIAL_LODGE_INFO);
      }
    } catch (lodgeErr) {
      console.warn('Lodge config check/seed notice:', lodgeErr);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, roomsPath);
  }
}

// Subscribe to Global Lodge Info
export function subscribeToLodgeInfo(callback: (info: LodgeInfo) => void): () => void {
  const path = 'lodge/main';
  const unsubscribe = onSnapshot(
    doc(db, 'lodge', 'main'),
    docSnap => {
      if (docSnap.exists()) {
        callback(docSnap.data() as LodgeInfo);
      } else {
        callback(INITIAL_LODGE_INFO);
      }
    },
    error => {
      console.warn('Lodge info snapshot notice:', error);
      callback(INITIAL_LODGE_INFO);
    }
  );
  return unsubscribe;
}

// Update Global Lodge Details in Firestore
export async function updateLodgeInfoInFirestore(updates: Partial<LodgeInfo>): Promise<void> {
  const lodgePath = 'lodge/main';
  try {
    const payload = {
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    await setDoc(doc(db, 'lodge', 'main'), payload, { merge: true });

    // Append activity log
    const logEntry: ActivityLog = {
      id: `log-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      timestamp: new Date().toISOString(),
      type: 'room_status_changed',
      title: 'Lodge Details & Branding Updated',
      description: `Lodge profile, policies, or banner imagery updated by administrator.`,
      actor: 'Front Desk',
    };
    await setDoc(doc(db, 'activityLogs', logEntry.id), logEntry);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, lodgePath);
  }
}

// Firestore Real-time subscriptions
export function subscribeToRooms(callback: (rooms: Room[]) => void): () => void {
  const path = 'rooms';
  const unsubscribe = onSnapshot(
    collection(db, path),
    snapshot => {
      if (!snapshot.empty) {
        const roomsList: Room[] = [];
        snapshot.forEach(docSnap => {
          roomsList.push(docSnap.data() as Room);
        });
        // Sort rooms by room number ascending
        roomsList.sort((a, b) => a.number.localeCompare(b.number));
        callback(roomsList);
      } else {
        callback(INITIAL_LODGE_ROOMS);
      }
    },
    error => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
  return unsubscribe;
}

export function subscribeToBookings(callback: (bookings: Booking[]) => void): () => void {
  const path = 'bookings';
  const unsubscribe = onSnapshot(
    collection(db, path),
    snapshot => {
      const bookingsList: Booking[] = [];
      snapshot.forEach(docSnap => {
        bookingsList.push(docSnap.data() as Booking);
      });
      bookingsList.sort((a, b) => new Date(b.bookedAt).getTime() - new Date(a.bookedAt).getTime());
      callback(bookingsList);
    },
    error => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
  return unsubscribe;
}

export function subscribeToActivityLogs(callback: (logs: ActivityLog[]) => void): () => void {
  const path = 'activityLogs';
  const q = query(collection(db, path), orderBy('timestamp', 'desc'), limit(30));
  const unsubscribe = onSnapshot(
    q,
    snapshot => {
      const logsList: ActivityLog[] = [];
      snapshot.forEach(docSnap => {
        logsList.push(docSnap.data() as ActivityLog);
      });
      callback(logsList);
    },
    error => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
  return unsubscribe;
}

// Database Mutation Functions with error handling
export async function saveBookingToFirestore(booking: Booking, roomUpdate?: Partial<Room>): Promise<void> {
  const bookingPath = 'bookings';
  try {
    await setDoc(doc(db, bookingPath, booking.id), booking);

    if (roomUpdate && booking.roomId) {
      const roomPath = `rooms/${booking.roomId}`;
      await updateDoc(doc(db, 'rooms', booking.roomId), roomUpdate);
    }

    // Append activity log
    const logEntry: ActivityLog = {
      id: `log-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      timestamp: new Date().toISOString(),
      type: 'booking_created',
      title: 'New Reservation Confirmed',
      description: `${booking.guestName} confirmed reservation for Room ${booking.roomNumber} (${booking.nights} nights • R${booking.totalPrice.toLocaleString()}).`,
      roomId: booking.roomId,
      roomNumber: booking.roomNumber,
      bookingId: booking.id,
      actor: 'Guest',
    };
    await setDoc(doc(db, 'activityLogs', logEntry.id), logEntry);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, bookingPath);
  }
}

export async function updateRoomInFirestore(roomId: string, updates: Partial<Room>): Promise<void> {
  const roomPath = `rooms/${roomId}`;
  try {
    await updateDoc(doc(db, 'rooms', roomId), updates);

    // Audit log if status changed
    if (updates.status || updates.housekeeping) {
      const logEntry: ActivityLog = {
        id: `log-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        timestamp: new Date().toISOString(),
        type: updates.housekeeping ? 'housekeeping_updated' : 'room_status_changed',
        title: updates.housekeeping ? 'Housekeeping Updated' : 'Chalet Status Updated',
        description: `Room updated: status=${updates.status || 'unchanged'}, housekeeping=${updates.housekeeping || 'unchanged'}.`,
        roomId,
        actor: 'Front Desk',
      };
      await setDoc(doc(db, 'activityLogs', logEntry.id), logEntry);
    } else if (updates.typeName || updates.imageUrl || updates.basePrice !== undefined) {
      const logEntry: ActivityLog = {
        id: `log-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        timestamp: new Date().toISOString(),
        type: 'room_status_changed',
        title: 'Chalet Details & Imagery Updated',
        description: `Chalet #${updates.number || roomId} details, pricing, and photography modified by administrator.`,
        roomId,
        actor: 'Front Desk',
      };
      await setDoc(doc(db, 'activityLogs', logEntry.id), logEntry);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, roomPath);
  }
}

export async function checkInGuestInFirestore(bookingId: string, roomId: string, keyCardCode: string): Promise<void> {
  const bookingPath = `bookings/${bookingId}`;
  try {
    const now = new Date().toISOString();
    await updateDoc(doc(db, 'bookings', bookingId), {
      status: 'checked_in',
      checkedInAt: now,
      keyCardCode,
    });

    await updateDoc(doc(db, 'rooms', roomId), {
      status: 'occupied',
      currentBookingId: bookingId,
      keyCardAssigned: keyCardCode,
    });

    const logEntry: ActivityLog = {
      id: `log-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      timestamp: now,
      type: 'check_in',
      title: 'Guest Check-In Completed',
      description: `Guest checked in. Key card ${keyCardCode} issued.`,
      roomId,
      bookingId,
      actor: 'Front Desk',
    };
    await setDoc(doc(db, 'activityLogs', logEntry.id), logEntry);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, bookingPath);
  }
}

export async function checkOutGuestInFirestore(bookingId: string, roomId: string): Promise<void> {
  const bookingPath = `bookings/${bookingId}`;
  try {
    const now = new Date().toISOString();
    await updateDoc(doc(db, 'bookings', bookingId), {
      status: 'checked_out',
      checkedOutAt: now,
    });

    await updateDoc(doc(db, 'rooms', roomId), {
      status: 'cleaning',
      housekeeping: 'dirty',
      currentBookingId: '',
      keyCardAssigned: '',
    });

    const logEntry: ActivityLog = {
      id: `log-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      timestamp: now,
      type: 'check_out',
      title: 'Guest Check-Out Completed',
      description: `Guest completed check-out. Room set to cleaning / dirty for housekeeping turnover.`,
      roomId,
      bookingId,
      actor: 'Front Desk',
    };
    await setDoc(doc(db, 'activityLogs', logEntry.id), logEntry);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, bookingPath);
  }
}

export async function cancelBookingInFirestore(bookingId: string, roomId: string): Promise<void> {
  const bookingPath = `bookings/${bookingId}`;
  try {
    await updateDoc(doc(db, 'bookings', bookingId), {
      status: 'cancelled',
    });

    await updateDoc(doc(db, 'rooms', roomId), {
      status: 'available',
      currentBookingId: '',
    });

    const logEntry: ActivityLog = {
      id: `log-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      timestamp: new Date().toISOString(),
      type: 'booking_cancelled',
      title: 'Reservation Cancelled',
      description: `Reservation #${bookingId} was cancelled. Room released to available inventory.`,
      roomId,
      bookingId,
      actor: 'Front Desk',
    };
    await setDoc(doc(db, 'activityLogs', logEntry.id), logEntry);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, bookingPath);
  }
}
