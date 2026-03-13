import { useMemo, useRef } from 'react';
import { Marker, Popup, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

// Fix for default marker icon in Leaflet + React
const DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});

interface LocationMarkerProps {
    position: { lat: number; lng: number };
    address: string;
    onLocationChange: (lat: number, lng: number) => void;
}

export function LocationMarker({ position, address, onLocationChange }: LocationMarkerProps) {
    const markerRef = useRef<L.Marker>(null);

    // Allow user to click anywhere on map to move marker
    useMapEvents({
        click(e) {
            onLocationChange(e.latlng.lat, e.latlng.lng);
        },
    });

    const eventHandlers = useMemo(
        () => ({
            dragend() {
                const marker = markerRef.current;
                if (marker != null) {
                    const { lat, lng } = marker.getLatLng();
                    onLocationChange(lat, lng);
                }
            },
        }),
        [onLocationChange]
    );

    return (
        <Marker
            draggable={true}
            eventHandlers={eventHandlers}
            position={position}
            ref={markerRef}
            icon={DefaultIcon}
        >
            <Popup minWidth={90}>
                <div className="p-2">
                    <p className="font-bold text-secondary text-sm mb-1">Delivery point</p>
                    <p className="text-xs text-gray-500">{address || 'Drag to your exact location'}</p>
                </div>
            </Popup>
        </Marker>
    );
}
