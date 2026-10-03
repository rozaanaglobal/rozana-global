/**
 * Calculates delivery and packing charges in INR based on cart subtotal.
 * 
 * Rules:
 *  - <= 0: ₹0
 *  - < ₹4,000: ₹380
 *  - < ₹5,000: ₹425
 *  - < ₹5,500: ₹485
 *  - < ₹7,500: ₹525
 *  - < ₹9,500: ₹585
 *  - < ₹12,500: ₹650
 *  - <= ₹16,000: ₹800
 *  - Above ₹16,000 up to ₹1,00,000 (1 Lakh): Increases ₹200 for every ₹2,000 bracket
 *    e.g. ₹16,001 - ₹18,000 = ₹1,400
 *         ₹18,001 - ₹20,000 = ₹1,600
 *         ₹20,001 - ₹22,000 = ₹1,800
 *         ... up to ₹1,00,000 = ₹9,600
 */
export function getDeliveryChargeINR(subtotal: number): number {
  if (subtotal <= 0) return 0;
  if (subtotal < 4000) return 380;
  if (subtotal < 5000) return 425;
  if (subtotal < 5500) return 485;
  if (subtotal < 7500) return 525;
  if (subtotal < 9500) return 585;
  if (subtotal < 12500) return 650;
  if (subtotal <= 16000) return 800;

  // Above 16,000: Increases ₹200 for every ₹2,000 increment up to ₹1,00,000
  const cappedSubtotal = Math.min(subtotal, 100000);
  const extraSlabs = Math.ceil((cappedSubtotal - 16000) / 2000);
  return 1200 + extraSlabs * 200;
}
