/**
 * Reverse geocoding using Nominatim (OpenStreetMap)
 */
export async function reverseGeocode(lat: number, lng: number): Promise<string> {
    try {
        const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`,
            {
                headers: {
                    'Accept-Language': 'en',
                    'User-Agent': 'Restaurant-Web-App-Delivery-System'
                }
            }
        );

        if (!response.ok) throw new Error('Failed to fetch address');

        const data = await response.json();
        return data.display_name || 'Unknown Location';
    } catch (error) {
        console.error('Reverse Geocoding Error:', error);
        return 'Could not determine address';
    }
}
