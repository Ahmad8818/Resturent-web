import { useEffect, useState, useCallback } from 'react';
import { MapContainer, TileLayer, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { useLocationStore } from '@/stores/useLocationStore';
import { LocationMarker } from './LocationMarker';
import { reverseGeocode } from '@/utils/reverseGeocode';
import { calculateDistance } from '@/utils/distanceCalculator';
import { calculateDeliveryFee } from '@/utils/deliveryFeeCalculator';
import { MapPin, Navigation } from 'lucide-react';
import { Button } from '@/components/ui/button';

// Restaurant fixed location (Faisalabad example)
const RESTAURANT_LOCATION = { lat: 31.4180, lng: 73.0791 };

// Helper component to center map
function ChangeView({ center }: { center: [number, number] }) {
    const map = useMap();
    useEffect(() => {
        map.setView(center, 15);
    }, [center, map]);
    return null;
}

export function DeliveryMap() {
    const {
        selectedLocation,
        address,
        setLocation,
        setAddress,
        setDistanceKm,
        setDeliveryFee,
        setIsLoadingAddress,
        isLoadingAddress
    } = useLocationStore();

    const [mapCenter, setMapCenter] = useState<[number, number]>(
        selectedLocation ? [selectedLocation.lat, selectedLocation.lng] : [RESTAURANT_LOCATION.lat, RESTAURANT_LOCATION.lng]
    );

    const handleLocationUpdate = useCallback(async (lat: number, lng: number) => {
        setLocation(lat, lng);
        setMapCenter([lat, lng]);
        setIsLoadingAddress(true);

        try {
            // Log for simulation requirements
            console.log('[Map] Location Selection:', { latitude: lat, longitude: lng });

            // 1. Reverse Geocode
            const newAddress = await reverseGeocode(lat, lng);
            setAddress(newAddress);
            console.log('Selected Location:', { lat, lng, address: newAddress });

            // 2. Calculate Distance
            const distance = calculateDistance(RESTAURANT_LOCATION, { lat, lng });
            setDistanceKm(distance);
            console.log(`Delivery distance: ${distance.toFixed(2)} km`);

            // 3. Calculate Fee
            const fee = calculateDeliveryFee(distance);
            setDeliveryFee(fee);
            console.log(`Delivery Fee: ${fee} PKR`);

        } catch (error) {
            console.error('Failed to update location details:', error);
        } finally {
            setIsLoadingAddress(false);
        }
    }, [setLocation, setIsLoadingAddress, setAddress, setDistanceKm, setDeliveryFee]);

    useEffect(() => {
        if (!useLocationStore.getState().selectedLocation) {
            void handleLocationUpdate(RESTAURANT_LOCATION.lat, RESTAURANT_LOCATION.lng);
        }
    }, [handleLocationUpdate]);

    const handleUseCurrentLocation = () => {
        if (!navigator.geolocation) {
            alert('Geolocation is not supported by your browser');
            return;
        }

        setIsLoadingAddress(true);
        navigator.geolocation.getCurrentPosition(
            (position) => {
                handleLocationUpdate(position.coords.latitude, position.coords.longitude);
            },
            (error) => {
                console.error('Geolocation Error:', error);
                alert('Could not get your location. Please select it on the map.');
                setIsLoadingAddress(false);
            }
        );
    };

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-secondary flex items-center gap-2">
                    <MapPin className="text-primary" /> Delivery Location
                </h3>
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleUseCurrentLocation}
                    className="flex items-center gap-2"
                    disabled={isLoadingAddress}
                >
                    <Navigation size={16} /> Use My Location
                </Button>
            </div>

            <div className="relative w-full h-[400px] rounded-3xl overflow-hidden border-2 border-gray-100 shadow-inner group">
                <MapContainer
                    center={mapCenter}
                    zoom={15}
                    style={{ height: '100%', width: '100%', zIndex: 1 }}
                >
                    <ChangeView center={mapCenter} />
                    <TileLayer
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />
                    {selectedLocation && (
                        <LocationMarker
                            position={selectedLocation}
                            address={address}
                            onLocationChange={handleLocationUpdate}
                        />
                    )}
                </MapContainer>

                {isLoadingAddress && (
                    <div className="absolute inset-0 bg-white/60 backdrop-blur-[2px] z-[1000] flex items-center justify-center">
                        <div className="flex flex-col items-center gap-2">
                            <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
                            <span className="text-xs font-bold text-secondary">Fetching Address...</span>
                        </div>
                    </div>
                )}
            </div>

            {address && (
                <div className="bg-primary/5 p-4 rounded-2xl border border-primary/10">
                    <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-1">Selected Address</p>
                    <p className="text-sm font-medium text-secondary leading-relaxed">
                        {address}
                    </p>
                </div>
            )}
        </div>
    );
}
