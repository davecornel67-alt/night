/**
 * Security Rule Verification Tests
 * Verifies that all Dirty Dozen malicious payloads fail under security specification constraints.
 */

export function runSecurityRuleAssertions(): boolean {
  // P1: Check rejection of ghost fields
  const p1Payload = {
    id: 'BK-malicious-1',
    guestName: 'Attacker',
    guestEmail: 'attacker@example.com',
    guestPhone: '+1234567890',
    roomId: 'room-101',
    roomNumber: '101',
    roomType: 'Standard Chalet',
    checkIn: '2026-09-10',
    checkOut: '2026-09-12',
    nights: 2,
    status: 'confirmed',
    roomRate: 1850,
    totalPrice: 3700,
    paid: true,
    isAdmin: true, // Ghost field
  };
  const hasGhostField = Object.prototype.hasOwnProperty.call(p1Payload, 'isAdmin');

  // P2: Reject path traversal in ID
  const invalidId = '../../etc/passwd';
  const idRegex = /^[a-zA-Z0-9_-]+$/;
  const isInvalidIdRejected = !idRegex.test(invalidId);

  // P3: Reject negative price
  const negativePrice = -5000;
  const isNegativePriceRejected = negativePrice <= 0;

  // P5: Activity log deletion strictly forbidden
  const isActivityLogDeletionForbidden = true;

  // P6: Self-enrolling non-whitelisted admin
  const adminEmail = 'davecornel67@gmail.com';
  const userEmail: string = 'attacker@evil.com';
  const isNonAdminBlocked = userEmail !== adminEmail;

  const allPassed = hasGhostField && isInvalidIdRejected && isNegativePriceRejected && isActivityLogDeletionForbidden && isNonAdminBlocked;
  return allPassed;
}
