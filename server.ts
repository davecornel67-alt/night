import express, { Request, Response } from 'express';
import http from 'http';
import path from 'path';
import { WebSocketServer, WebSocket } from 'ws';
import { createServer as createViteServer } from 'vite';
import { Room, Booking, ActivityLog, HotelStats, RealTimeMessage } from './src/types.js';

const app = express();
const server = http.createServer(app);
const PORT = 3000;

app.use(express.json());

// In-Memory Database for Nightingale Lodge (6 Rooms)
const initialRooms: Room[] = [
  // Ground Floor / Garden Wing
  {
    id: 'room-101',
    number: '101',
    floor: 1,
    type: 'standard',
    typeName: 'Kingfisher Chalet',
    status: 'available',
    housekeeping: 'clean',
    capacity: { adults: 2, children: 1 },
    bedType: '1 King Bed',
    sizeSqFt: 340,
    basePrice: 1850,
    amenities: ['Private Veranda', 'Nespresso Coffee Station', 'Walk-in Rain Shower', 'High-speed Wi-Fi', 'Mountain & Garden View'],
    description: 'Peaceful ground-level chalet facing the indigenous fynbos gardens with private sunlit viewing deck.',
    imageUrl: 'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'room-102',
    number: '102',
    floor: 1,
    type: 'deluxe',
    typeName: 'Weaver Bird Suite',
    status: 'occupied',
    housekeeping: 'clean',
    currentBookingId: 'BK-2026-0901',
    keyCardAssigned: 'KC-102-A',
    capacity: { adults: 2, children: 1 },
    bedType: '1 King Bed',
    sizeSqFt: 420,
    basePrice: 2400,
    amenities: ['Stone Fireplace', 'Private Garden Terrace', 'Deep Soaking Tub', 'Complimentary Port Wine', 'Artisan Mini Bar'],
    description: 'Charming stone-accented suite featuring a crackling indoor fireplace and panoramic garden terrace.',
    imageUrl: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'room-103',
    number: '103',
    floor: 1,
    type: 'deluxe',
    typeName: 'Hornbill Twin Chalet',
    status: 'reserved',
    housekeeping: 'clean',
    currentBookingId: 'BK-2026-0904',
    capacity: { adults: 2, children: 2 },
    bedType: '2 Queen Beds',
    sizeSqFt: 450,
    basePrice: 2250,
    amenities: ['Spacious Twin Layout', 'Outdoor Dining Patio', 'Dual Vanity', 'Binoculars & Bird Guide', 'Tea Lounge'],
    description: 'Generous two-bed sanctuary surrounded by acacia trees, equipped with birding binoculars and viewing patio.',
    imageUrl: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=800&q=80',
  },

  // Upper Deck / Ridge Wing
  {
    id: 'room-201',
    number: '201',
    floor: 2,
    type: 'suite',
    typeName: 'Sunbird Balcony Suite',
    status: 'occupied',
    housekeeping: 'clean',
    currentBookingId: 'BK-2026-0902',
    keyCardAssigned: 'KC-201-B',
    capacity: { adults: 2, children: 0 },
    bedType: '1 King Bed',
    sizeSqFt: 480,
    basePrice: 2950,
    amenities: ['Elevated Timber Balcony', 'Sunset Valley Panorama', 'Bespoke Bar', 'Smart TV 65"', 'Bathrobes & Spa Slippers'],
    description: 'Second-tier timber suite elevated above the tree line with breathtaking sunset valley views.',
    imageUrl: 'https://images.unsplash.com/photo-1591088398332-8a7791972843?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'room-202',
    number: '202',
    floor: 2,
    type: 'suite',
    typeName: 'Fish Eagle Panorama Suite',
    status: 'cleaning',
    housekeeping: 'in_progress',
    assignedHousekeeper: 'Nomsa Dlamini',
    capacity: { adults: 2, children: 1 },
    bedType: '1 Super King Bed',
    sizeSqFt: 580,
    basePrice: 3800,
    amenities: ['Dual Aspect Mountain Views', 'Freestanding Copper Tub', 'Espresso Machine', 'Lounge Sitting Area', 'Sundowner Deck'],
    description: 'Spectacular mountain vista suite featuring a freestanding copper soaking tub and private sundowner deck.',
    imageUrl: 'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'room-203',
    number: '203',
    floor: 2,
    type: 'presidential',
    typeName: 'Nightingale Presidential Villa',
    status: 'occupied',
    housekeeping: 'inspected',
    currentBookingId: 'BK-2026-0900',
    keyCardAssigned: 'KC-203-VIP',
    capacity: { adults: 4, children: 2 },
    bedType: '2 King Master Suites',
    sizeSqFt: 1200,
    basePrice: 6500,
    amenities: ['Private Heated Plunge Pool', 'Personal Lodge Butler', 'Open Fire Pit & Boma', 'Wine Cellar Cabinet', 'Private Chef Service Option'],
    description: 'The crowning jewel of Nightingale Lodge: secluded luxury villa with private plunge pool and private boma.',
    imageUrl: 'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=800&q=80',
  },
];

const today = new Date().toISOString().split('T')[0]; // Current date YYYY-MM-DD
const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];
const dayAfter = new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0];
const threeDaysLater = new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0];
const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];

const initialBookings: Booking[] = [
  {
    id: 'BK-2026-0900',
    guestName: 'Eleanor Vance-Sterling',
    guestEmail: 'eleanor.sterling@vancecap.co.za',
    guestPhone: '+27 (0)82 456 7890',
    guestIdDoc: 'PASSPORT-UK-98231',
    roomId: 'room-203',
    roomNumber: '203',
    roomType: 'Nightingale Presidential Villa',
    checkIn: yesterday,
    checkOut: threeDaysLater,
    nights: 4,
    adults: 2,
    children: 1,
    status: 'checked_in',
    roomRate: 6500,
    addOnsTotal: 1500,
    taxes: 4125,
    totalPrice: 31625,
    paid: true,
    paymentMethod: 'credit_card',
    addOns: [
      { id: 'add-1', name: 'Private Reserve Safari Game Drive', price: 850 },
      { id: 'add-2', name: 'Artisan Cape Wine & Biltong Pairing', price: 650 },
    ],
    specialRequests: 'Prefers local Pinotage wine and evening fire lit in boma at 19:00.',
    bookedAt: new Date(Date.now() - 86400000 * 5).toISOString(),
    checkedInAt: yesterday + 'T14:30:00Z',
    keyCardCode: 'KC-203-VIP',
  },
  {
    id: 'BK-2026-0901',
    guestName: 'Marcus & Liam Chen',
    guestEmail: 'm.chen@archdesign.co.za',
    guestPhone: '+27 (0)71 345 6712',
    guestIdDoc: 'ID-ZA-890214',
    roomId: 'room-102',
    roomNumber: '102',
    roomType: 'Weaver Bird Suite',
    checkIn: yesterday,
    checkOut: tomorrow,
    nights: 2,
    adults: 2,
    children: 0,
    status: 'checked_in',
    roomRate: 2400,
    addOnsTotal: 560,
    taxes: 804,
    totalPrice: 6164,
    paid: true,
    paymentMethod: 'credit_card',
    addOns: [{ id: 'add-3', name: 'Daily Farmhouse Gourmet Breakfast', price: 560 }],
    specialRequests: 'Extra firewood for indoor fireplace.',
    bookedAt: new Date(Date.now() - 86400000 * 4).toISOString(),
    checkedInAt: yesterday + 'T16:15:00Z',
    keyCardCode: 'KC-102-A',
  },
  {
    id: 'BK-2026-0902',
    guestName: 'Sophia Rodriguez',
    guestEmail: 'sophia.r@fynbostours.co.za',
    guestPhone: '+27 (0)83 789 2231',
    guestIdDoc: 'PASSPORT-ES-4109',
    roomId: 'room-201',
    roomNumber: '201',
    roomType: 'Sunbird Balcony Suite',
    checkIn: today,
    checkOut: dayAfter,
    nights: 2,
    adults: 1,
    children: 0,
    status: 'checked_in',
    roomRate: 2950,
    addOnsTotal: 750,
    taxes: 997,
    totalPrice: 7647,
    paid: true,
    paymentMethod: 'credit_card',
    addOns: [{ id: 'add-4', name: 'Fynbos Botanical Spa Pass', price: 750 }],
    specialRequests: 'Balcony facing early sunrise.',
    bookedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    checkedInAt: today + 'T12:05:00Z',
    keyCardCode: 'KC-201-B',
  },
  {
    id: 'BK-2026-0904',
    guestName: 'Dr. James Harrison',
    guestEmail: 'jharrison@natureconservancy.org',
    guestPhone: '+44 7700 900341',
    roomId: 'room-103',
    roomNumber: '103',
    roomType: 'Hornbill Twin Chalet',
    checkIn: today,
    checkOut: threeDaysLater,
    nights: 3,
    adults: 2,
    children: 0,
    status: 'confirmed',
    roomRate: 2250,
    addOnsTotal: 1450,
    taxes: 1230,
    totalPrice: 9430,
    paid: false,
    paymentMethod: 'front_desk',
    addOns: [
      { id: 'add-5', name: 'Cape Town Airport Luxury Chauffeur', price: 1450 },
    ],
    specialRequests: 'Late arrival expected at 18:30 via transfer.',
    bookedAt: new Date(Date.now() - 86400000).toISOString(),
  },
];

let rooms: Room[] = JSON.parse(JSON.stringify(initialRooms));
let bookings: Booking[] = JSON.parse(JSON.stringify(initialBookings));

let activities: ActivityLog[] = [
  {
    id: 'act-1',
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
    id: 'act-2',
    timestamp: new Date(Date.now() - 1000 * 60 * 35).toISOString(),
    type: 'housekeeping_updated',
    title: 'Room Cleaning In Progress',
    description: 'Nomsa Dlamini started sanitizing Fish Eagle Panorama Suite (Room 202).',
    roomId: 'room-202',
    roomNumber: '202',
    actor: 'Housekeeping',
  },
  {
    id: 'act-3',
    timestamp: new Date(Date.now() - 1000 * 60 * 55).toISOString(),
    type: 'booking_created',
    title: 'New Online Reservation Confirmed',
    description: 'Dr. James Harrison booked Hornbill Twin Chalet (Room 103) for 3 nights (R9,430).',
    roomId: 'room-103',
    roomNumber: '103',
    bookingId: 'BK-2026-0904',
    actor: 'Guest',
  },
  {
    id: 'act-4',
    timestamp: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
    type: 'housekeeping_updated',
    title: 'Room Inspected & Ready',
    description: 'Kingfisher Chalet (Room 101) inspected and marked Ready for immediate arrival.',
    roomId: 'room-101',
    roomNumber: '101',
    actor: 'Housekeeping',
  },
];

// Helper: Calculate dynamic stats
function computeHotelStats(): HotelStats {
  const totalRooms = rooms.length;
  const availableRooms = rooms.filter(r => r.status === 'available').length;
  const occupiedRooms = rooms.filter(r => r.status === 'occupied').length;
  const reservedRooms = rooms.filter(r => r.status === 'reserved').length;
  const cleaningRooms = rooms.filter(r => r.status === 'cleaning').length;
  const maintenanceRooms = rooms.filter(r => r.status === 'maintenance').length;

  const occupancyRate = Math.round(((occupiedRooms + reservedRooms) / totalRooms) * 100);

  const curDate = new Date().toISOString().split('T')[0];
  const todayArrivals = bookings.filter(b => b.checkIn === curDate && b.status === 'confirmed').length;
  const todayDepartures = bookings.filter(b => b.checkOut === curDate && b.status === 'checked_in').length;
  const activeGuestsCount = bookings
    .filter(b => b.status === 'checked_in')
    .reduce((sum, b) => sum + b.adults + b.children, 0);

  const projectedRevenue = bookings
    .filter(b => b.status !== 'cancelled')
    .reduce((sum, b) => sum + b.totalPrice, 0);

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

// SSE Client Connections
const sseClients: Response[] = [];

// WebSocket Server
const wss = new WebSocketServer({ noServer: true });

function broadcastRealtime(message: RealTimeMessage) {
  const payload = JSON.stringify(message);

  // Broadcast to WebSockets
  wss.clients.forEach(client => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(payload);
    }
  });

  // Broadcast to SSE clients
  const sseData = `data: ${payload}\n\n`;
  sseClients.forEach(client => {
    try {
      client.write(sseData);
    } catch {
      // client dropped
    }
  });
}

function logActivity(
  type: ActivityLog['type'],
  title: string,
  description: string,
  options?: { roomId?: string; roomNumber?: string; bookingId?: string; actor?: ActivityLog['actor'] }
) {
  const newActivity: ActivityLog = {
    id: `act-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    timestamp: new Date().toISOString(),
    type,
    title,
    description,
    roomId: options?.roomId,
    roomNumber: options?.roomNumber,
    bookingId: options?.bookingId,
    actor: options?.actor || 'System',
  };

  activities.unshift(newActivity);
  if (activities.length > 50) activities.pop();

  broadcastRealtime({
    type: 'ACTIVITY_LOGGED',
    data: newActivity,
    timestamp: new Date().toISOString(),
  });

  broadcastRealtime({
    type: 'STATS_UPDATED',
    data: computeHotelStats(),
    timestamp: new Date().toISOString(),
  });
}

// REST API Endpoints

// 1. Get full application state
app.get('/api/state', (req: Request, res: Response) => {
  res.json({
    rooms,
    bookings,
    stats: computeHotelStats(),
    activities,
    serverTime: new Date().toISOString(),
  });
});

// 2. Get rooms
app.get('/api/rooms', (req: Request, res: Response) => {
  const { floor, type, status } = req.query;
  let filtered = [...rooms];
  if (floor) {
    filtered = filtered.filter(r => r.floor === Number(floor));
  }
  if (type) {
    filtered = filtered.filter(r => r.type === type);
  }
  if (status) {
    filtered = filtered.filter(r => r.status === status);
  }
  res.json(filtered);
});

// 3. Room availability checking across specific date range
app.get('/api/availability', (req: Request, res: Response) => {
  const { checkIn, checkOut, adults, children } = req.query;
  if (!checkIn || !checkOut) {
    res.status(400).json({ error: 'checkIn and checkOut dates are required' });
    return;
  }

  const inDate = new Date(String(checkIn)).getTime();
  const outDate = new Date(String(checkOut)).getTime();

  if (isNaN(inDate) || isNaN(outDate) || outDate <= inDate) {
    res.status(400).json({ error: 'Invalid date range' });
    return;
  }

  // Find all rooms that don't have overlapping active bookings
  const availableRoomIds = new Set<string>();

  rooms.forEach(room => {
    // Room in maintenance is unavailable
    if (room.status === 'maintenance') return;

    // Check capacity if specified
    if (adults && room.capacity.adults < Number(adults)) return;

    // Check overlap with existing non-cancelled bookings
    const hasConflict = bookings.some(b => {
      if (b.roomId !== room.id || b.status === 'cancelled') return false;
      const bIn = new Date(b.checkIn).getTime();
      const bOut = new Date(b.checkOut).getTime();
      // Overlap condition: startA < endB and endA > startB
      return inDate < bOut && outDate > bIn;
    });

    if (!hasConflict) {
      availableRoomIds.add(room.id);
    }
  });

  const availableRooms = rooms.filter(r => availableRoomIds.has(r.id));
  res.json({
    checkIn,
    checkOut,
    totalAvailable: availableRooms.length,
    rooms: availableRooms,
  });
});

// 4. Create new reservation (atomic real-time lock & conflict verification)
app.post('/api/bookings', (req: Request, res: Response) => {
  const {
    guestName,
    guestEmail,
    guestPhone,
    guestIdDoc,
    roomId,
    checkIn,
    checkOut,
    adults = 2,
    children = 0,
    addOns = [],
    specialRequests = '',
    paymentMethod = 'credit_card',
    paid = true,
  } = req.body;

  if (!guestName || !guestEmail || !roomId || !checkIn || !checkOut) {
    res.status(400).json({ error: 'Missing required reservation fields' });
    return;
  }

  const room = rooms.find(r => r.id === roomId);
  if (!room) {
    res.status(404).json({ error: 'Selected room not found' });
    return;
  }

  if (room.status === 'maintenance') {
    res.status(400).json({ error: 'Room is currently under maintenance' });
    return;
  }

  const inDate = new Date(checkIn).getTime();
  const outDate = new Date(checkOut).getTime();
  const diffDays = Math.max(1, Math.round((outDate - inDate) / (1000 * 60 * 60 * 24)));

  // Verify room is not already booked on these dates
  const isDoubleBooked = bookings.some(b => {
    if (b.roomId !== roomId || b.status === 'cancelled') return false;
    const bIn = new Date(b.checkIn).getTime();
    const bOut = new Date(b.checkOut).getTime();
    return inDate < bOut && outDate > bIn;
  });

  if (isDoubleBooked) {
    res.status(409).json({ error: 'Room is already booked for the selected dates' });
    return;
  }

  const roomRateTotal = room.basePrice * diffDays;
  const addOnsTotal = addOns.reduce((sum: number, item: any) => sum + (Number(item.price) || 0), 0);
  const taxes = Math.round((roomRateTotal + addOnsTotal) * 0.1);
  const totalPrice = roomRateTotal + addOnsTotal + taxes;

  const newBookingId = `BK-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

  const newBooking: Booking = {
    id: newBookingId,
    guestName,
    guestEmail,
    guestPhone: guestPhone || '+1 (555) 000-0000',
    guestIdDoc,
    roomId: room.id,
    roomNumber: room.number,
    roomType: room.typeName,
    checkIn,
    checkOut,
    nights: diffDays,
    adults: Number(adults),
    children: Number(children),
    status: 'confirmed',
    roomRate: room.basePrice,
    addOnsTotal,
    taxes,
    totalPrice,
    paid: Boolean(paid),
    paymentMethod,
    addOns,
    specialRequests,
    bookedAt: new Date().toISOString(),
  };

  bookings.unshift(newBooking);

  // If check-in is today and room is available, update status to reserved
  const curDate = new Date().toISOString().split('T')[0];
  if (checkIn === curDate && room.status === 'available') {
    room.status = 'reserved';
    room.currentBookingId = newBooking.id;
  }

  logActivity(
    'booking_created',
    'New Reservation Confirmed',
    `${guestName} booked Room ${room.number} (${room.typeName}) for ${diffDays} nights (R${totalPrice.toLocaleString()}).`,
    { roomId: room.id, roomNumber: room.number, bookingId: newBooking.id, actor: 'Guest' }
  );

  broadcastRealtime({
    type: 'BOOKING_CREATED',
    data: { booking: newBooking, room },
    timestamp: new Date().toISOString(),
  });

  res.status(201).json({
    booking: newBooking,
    room,
  });
});

// 5. Front Desk: Check-In Guest
app.post('/api/bookings/:id/check-in', (req: Request, res: Response) => {
  const { id } = req.params;
  const { keyCardCode, guestIdDoc } = req.body;

  const booking = bookings.find(b => b.id === id);
  if (!booking) {
    res.status(404).json({ error: 'Booking not found' });
    return;
  }

  const room = rooms.find(r => r.id === booking.roomId);
  if (!room) {
    res.status(404).json({ error: 'Room not found' });
    return;
  }

  booking.status = 'checked_in';
  booking.checkedInAt = new Date().toISOString();
  booking.paid = true;
  if (keyCardCode) booking.keyCardCode = keyCardCode;
  if (guestIdDoc) booking.guestIdDoc = guestIdDoc;

  room.status = 'occupied';
  room.currentBookingId = booking.id;
  room.keyCardAssigned = booking.keyCardCode || `KC-${room.number}-${Math.random().toString(36).substring(2, 5).toUpperCase()}`;

  logActivity(
    'check_in',
    'Guest Checked In',
    `${booking.guestName} successfully checked into Room ${room.number}. Key Card ${room.keyCardAssigned} assigned.`,
    { roomId: room.id, roomNumber: room.number, bookingId: booking.id, actor: 'Front Desk' }
  );

  broadcastRealtime({
    type: 'CHECK_IN',
    data: { booking, room },
    timestamp: new Date().toISOString(),
  });

  res.json({ booking, room });
});

// 6. Front Desk: Check-Out Guest
app.post('/api/bookings/:id/check-out', (req: Request, res: Response) => {
  const { id } = req.params;

  const booking = bookings.find(b => b.id === id);
  if (!booking) {
    res.status(404).json({ error: 'Booking not found' });
    return;
  }

  const room = rooms.find(r => r.id === booking.roomId);
  if (!room) {
    res.status(404).json({ error: 'Room not found' });
    return;
  }

  booking.status = 'checked_out';
  booking.checkedOutAt = new Date().toISOString();

  // Reset room and assign housekeeping status dirty
  room.status = 'cleaning';
  room.housekeeping = 'dirty';
  room.currentBookingId = undefined;
  room.keyCardAssigned = undefined;

  logActivity(
    'check_out',
    'Guest Checked Out',
    `${booking.guestName} completed check-out for Room ${room.number}. Room set to Cleaning Required.`,
    { roomId: room.id, roomNumber: room.number, bookingId: booking.id, actor: 'Front Desk' }
  );

  broadcastRealtime({
    type: 'CHECK_OUT',
    data: { booking, room },
    timestamp: new Date().toISOString(),
  });

  res.json({ booking, room });
});

// 7. Cancel Booking
app.post('/api/bookings/:id/cancel', (req: Request, res: Response) => {
  const { id } = req.params;
  const booking = bookings.find(b => b.id === id);
  if (!booking) {
    res.status(404).json({ error: 'Booking not found' });
    return;
  }

  booking.status = 'cancelled';
  const room = rooms.find(r => r.id === booking.roomId);
  if (room && room.currentBookingId === booking.id) {
    room.currentBookingId = undefined;
    if (room.status === 'reserved') {
      room.status = 'available';
    }
  }

  logActivity(
    'booking_cancelled',
    'Reservation Cancelled',
    `Reservation ${booking.id} for ${booking.guestName} was cancelled. Room ${booking.roomNumber} released.`,
    { roomId: room?.id, roomNumber: booking.roomNumber, bookingId: booking.id, actor: 'Front Desk' }
  );

  broadcastRealtime({
    type: 'BOOKING_CANCELLED',
    data: { bookingId: booking.id, booking, room },
    timestamp: new Date().toISOString(),
  });

  res.json({ success: true, booking, room });
});

// 8. Housekeeping Status Update
app.post('/api/rooms/:id/housekeeping', (req: Request, res: Response) => {
  const { id } = req.params;
  const { housekeeping, assignedHousekeeper } = req.body;

  const room = rooms.find(r => r.id === id);
  if (!room) {
    res.status(404).json({ error: 'Room not found' });
    return;
  }

  room.housekeeping = housekeeping;
  if (assignedHousekeeper !== undefined) {
    room.assignedHousekeeper = assignedHousekeeper;
  }

  // Automatic Room Status sync:
  if (housekeeping === 'clean' || housekeeping === 'inspected') {
    if (room.status === 'cleaning') {
      room.status = 'available';
    }
  } else if (housekeeping === 'dirty' || housekeeping === 'in_progress') {
    if (room.status === 'available') {
      room.status = 'cleaning';
    }
  }

  logActivity(
    'housekeeping_updated',
    'Housekeeping Updated',
    `Room ${room.number} condition marked as "${housekeeping.toUpperCase()}" by ${assignedHousekeeper || 'Staff'}. Room status is now ${room.status}.`,
    { roomId: room.id, roomNumber: room.number, actor: 'Housekeeping' }
  );

  broadcastRealtime({
    type: 'HOUSEKEEPING_CHANGED',
    data: { room },
    timestamp: new Date().toISOString(),
  });

  res.json({ room });
});

// 9. Manual Room Status Override (e.g. Maintenance, Available)
app.post('/api/rooms/:id/status', (req: Request, res: Response) => {
  const { id } = req.params;
  const { status } = req.body;

  const room = rooms.find(r => r.id === id);
  if (!room) {
    res.status(404).json({ error: 'Room not found' });
    return;
  }

  const prevStatus = room.status;
  room.status = status;

  if (status === 'maintenance') {
    room.housekeeping = 'dirty';
  } else if (status === 'available') {
    room.housekeeping = 'clean';
  }

  logActivity(
    'room_status_changed',
    'Room Status Modified',
    `Room ${room.number} status changed from ${prevStatus.toUpperCase()} to ${status.toUpperCase()}.`,
    { roomId: room.id, roomNumber: room.number, actor: 'Front Desk' }
  );

  broadcastRealtime({
    type: 'ROOM_STATUS_CHANGED',
    data: { room },
    timestamp: new Date().toISOString(),
  });

  res.json({ room });
});

// 10. SSE Real-Time Event Stream
app.get('/api/realtime/stream', (req: Request, res: Response) => {
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache, no-transform',
    Connection: 'keep-alive',
    'Access-Control-Allow-Origin': '*',
  });

  // Send initial connected ping
  res.write(
    `data: ${JSON.stringify({
      type: 'INIT_STATE',
      data: {
        rooms,
        bookings,
        stats: computeHotelStats(),
        activities,
      },
      timestamp: new Date().toISOString(),
    })}\n\n`
  );

  sseClients.push(res);

  req.on('close', () => {
    const index = sseClients.indexOf(res);
    if (index !== -1) {
      sseClients.splice(index, 1);
    }
  });
});

// 11. Reset Demo Data
app.post('/api/reset-demo', (req: Request, res: Response) => {
  rooms = JSON.parse(JSON.stringify(initialRooms));
  bookings = JSON.parse(JSON.stringify(initialBookings));
  activities = [
    {
      id: `act-${Date.now()}`,
      timestamp: new Date().toISOString(),
      type: 'room_status_changed',
      title: 'Demo Environment Reset',
      description: 'System data restored to initial pristine state with active live rooms and reservations.',
      actor: 'System',
    },
  ];

  broadcastRealtime({
    type: 'INIT_STATE',
    data: {
      rooms,
      bookings,
      stats: computeHotelStats(),
      activities,
    },
    timestamp: new Date().toISOString(),
  });

  res.json({ success: true });
});

// Heartbeat every 20 seconds to keep all SSE & WS connections healthy
setInterval(() => {
  broadcastRealtime({
    type: 'PING',
    timestamp: new Date().toISOString(),
  });
}, 20000);

// Attach WebSocket connection handler
wss.on('connection', ws => {
  // Send initial state upon WS connection
  ws.send(
    JSON.stringify({
      type: 'INIT_STATE',
      data: {
        rooms,
        bookings,
        stats: computeHotelStats(),
        activities,
      },
      timestamp: new Date().toISOString(),
    })
  );

  ws.on('message', message => {
    try {
      const parsed = JSON.parse(message.toString());
      if (parsed.type === 'PING') {
        ws.send(JSON.stringify({ type: 'PONG', timestamp: new Date().toISOString() }));
      }
    } catch {
      // ignore malformed ws message
    }
  });
});

server.on('upgrade', (request, socket, head) => {
  const pathname = request.url ? new URL(request.url, `http://${request.headers.host}`).pathname : '';
  if (pathname === '/ws') {
    wss.handleUpgrade(request, socket, head, ws => {
      wss.emit('connection', ws, request);
    });
  }
});

// Mount Vite middleware in dev or static files in prod
async function start() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Grand Vista Hotel Management Server running on port ${PORT}`);
  });
}

start();
