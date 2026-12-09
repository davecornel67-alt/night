# Security Specification: Nightingale Lodge Firestore Database

## 1. Data Invariants
1. **Chalet & Room Integrity**: Rooms represent fixed lodge inventory (Rooms 101-104, 201-202). Only authorized staff/admins can modify room state (status, housekeeping status, housekeeper assigned). Public users can read room listings to check availability.
2. **Booking Identity & Temporal Validity**: Bookings must have valid check-in and check-out dates (`checkOut > checkIn`), positive nights count, valid room reference, and non-empty guest contact details.
3. **Immutability of Historical Bookings**: Once a booking is created, its `id`, `roomId`, and `createdAt`/`bookedAt` cannot be arbitrarily remapped to another room or guest.
4. **Activity Logs Immortality**: Activity logs are append-only audit events. No updates or deletions are allowed once logged.
5. **Role Escalation Prevention**: Client users cannot write to the `/admins/` collection or elevate their privileges. Only pre-configured admins (e.g. `davecornel67@gmail.com`) or existing admins can manage administrative roles.

## 2. The "Dirty Dozen" Payloads (Attacks designed to break invariants)
1. **Payload 1 (Ghost Field Injection on Booking)**: Creating a booking with extra untyped malicious fields like `isAdmin: true` or `bypassedPayment: true`.
2. **Payload 2 (Room ID Tampering / Path Poisoning)**: An ID containing non-alphanumeric special characters `../../secrets` or over 128 characters.
3. **Payload 3 (Negative Price Booking)**: Attempting to create a booking with `totalPrice: -5000` to manipulate accounting.
4. **Payload 4 (Arbitrary Room Status Hijack)**: Unauthenticated visitor attempting to set a room status to `maintenance` or change `basePrice`.
5. **Payload 5 (Audit Log Deletion)**: Attempting to delete an activity log document to hide check-in/check-out discrepancy.
6. **Payload 6 (Admin Collection Self-Enrollment)**: An authenticated non-admin trying to write `{ "email": "attacker@evil.com", "role": "admin" }` to `/admins/attackerUid`.
7. **Payload 7 (Invalid Date Range)**: Creating a booking where `checkIn` is after `checkOut`.
8. **Payload 8 (Oversized Payload / Denial of Wallet)**: Injecting a 2MB string into `specialRequests`.
9. **Payload 9 (Terminal State Bypass)**: Attempting to reactivate or alter a `cancelled` or `checked_out` booking without admin override.
10. **Payload 10 (Spoofed Email Admin Token)**: User claiming admin rights with `email_verified: false`.
11. **Payload 11 (Audit Log Modification)**: Attempting an update operation on `/activityLogs/{logId}`.
12. **Payload 12 (Room Inventory Creation by Guest)**: Guest trying to inject arbitrary new rooms into `/rooms/`.
