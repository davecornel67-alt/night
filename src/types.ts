export type RoomType = 'standard' | 'deluxe' | 'suite' | 'executive' | 'presidential';

export type RoomStatus = 'available' | 'occupied' | 'reserved' | 'cleaning' | 'maintenance';

export type HousekeepingStatus = 'clean' | 'in_progress' | 'dirty' | 'inspected';

export interface Room {
  id: string;
  number: string;
  floor: number;
  type: RoomType;
  typeName: string;
  status: RoomStatus;
  housekeeping: HousekeepingStatus;
  assignedHousekeeper?: string;
  capacity: {
    adults: number;
    children: number;
  };
  bedType: string;
  sizeSqFt: number;
  basePrice: number;
  amenities: string[];
  description: string;
  imageUrl: string;
  currentBookingId?: string;
  keyCardAssigned?: string;
}

export interface LodgeInfo {
  id: string;
  name: string;
  tagline: string;
  description: string;
  location: string;
  phone: string;
  email: string;
  checkInTime: string;
  checkOutTime: string;
  currency: string;
  bannerUrl: string;
  amenities: string[];
  updatedAt?: string;
}

export type BookingStatus = 'confirmed' | 'checked_in' | 'checked_out' | 'cancelled';

export interface AddOnService {
  id: string;
  name: string;
  price: number;
  description: string;
  selected?: boolean;
}

export interface Booking {
  id: string;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  guestIdDoc?: string;
  roomId: string;
  roomNumber: string;
  roomType: string;
  checkIn: string; // YYYY-MM-DD
  checkOut: string; // YYYY-MM-DD
  nights: number;
  adults: number;
  children: number;
  status: BookingStatus;
  roomRate: number;
  addOnsTotal: number;
  taxes: number;
  totalPrice: number;
  paid: boolean;
  paymentMethod: 'credit_card' | 'front_desk' | 'bank_transfer';
  addOns: { id: string; name: string; price: number }[];
  specialRequests?: string;
  bookedAt: string;
  checkedInAt?: string;
  checkedOutAt?: string;
  keyCardCode?: string;
}

export interface ActivityLog {
  id: string;
  timestamp: string;
  type: 'booking_created' | 'booking_cancelled' | 'check_in' | 'check_out' | 'room_status_changed' | 'housekeeping_updated';
  title: string;
  description: string;
  roomId?: string;
  roomNumber?: string;
  bookingId?: string;
  actor: 'Guest' | 'Front Desk' | 'Housekeeping' | 'System';
}

export interface HotelStats {
  totalRooms: number;
  availableRooms: number;
  occupiedRooms: number;
  reservedRooms: number;
  cleaningRooms: number;
  maintenanceRooms: number;
  occupancyRate: number; // percentage 0-100
  todayArrivals: number;
  todayDepartures: number;
  activeGuestsCount: number;
  projectedRevenue: number;
}

export interface RealTimeMessage {
  type: 
    | 'INIT_STATE'
    | 'BOOKING_CREATED'
    | 'BOOKING_UPDATED'
    | 'BOOKING_CANCELLED'
    | 'CHECK_IN'
    | 'CHECK_OUT'
    | 'ROOM_STATUS_CHANGED'
    | 'HOUSEKEEPING_CHANGED'
    | 'ACTIVITY_LOGGED'
    | 'STATS_UPDATED'
    | 'PING';
  data?: any;
  timestamp: string;
}
