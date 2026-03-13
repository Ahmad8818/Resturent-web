import * as turf from '@turf/turf';

/**
 * Calculates distance between two coordinates in kilometers using Turf.js
 */
export function calculateDistance(
    from: { lat: number; lng: number },
    to: { lat: number; lng: number }
): number {
    const point1 = turf.point([from.lng, from.lat]);
    const point2 = turf.point([to.lng, to.lat]);

    return turf.distance(point1, point2, { units: 'kilometers' });
}
