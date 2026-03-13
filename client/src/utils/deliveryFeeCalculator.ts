/**
 * Simple delivery fee calculation logic
 * 0–3 km → Free delivery
 * 3–6 km → 200 PKR
 * 6+ km → 400 PKR
 */
export function calculateDeliveryFee(distanceKm: number): number {
    if (distanceKm <= 3) return 0;
    if (distanceKm <= 6) return 200;
    return 400;
}
