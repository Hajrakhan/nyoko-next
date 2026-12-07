import React, { useRef } from "react";
import { GoogleMap, useJsApiLoader, Marker } from "@react-google-maps/api";
import envConsts from "@/lib/utils/constants/env";

export interface Location {
  id: string | number;
  name: string;
  address: string;
  lat: number;
  lng: number;
  slug?: string;
}

interface LocationMapProps {
  locations: Location[];
  center?: { lat: number; lng: number };
  onMarkerSelect?: (location: Location) => void;
  onMarkerSelectWithPosition?: (
    location: Location,
    pixel: { x: number; y: number }
  ) => void;
}

const containerStyle = {
  width: "100%",
  height: "100%",
  borderRadius: "18px",
  overflow: "hidden",
};

const mapOptions: google.maps.MapOptions = {
  styles: [
    { elementType: "geometry", stylers: [{ color: "#18181B" }] },
    { elementType: "labels.text.stroke", stylers: [{ color: "#18181B" }] },
    { elementType: "labels.text.fill", stylers: [{ color: "#A3A3A3" }] },
    {
      featureType: "poi",
      elementType: "geometry",
      stylers: [{ color: "#232323" }],
    },
    {
      featureType: "road",
      elementType: "geometry",
      stylers: [{ color: "#232323" }],
    },
    {
      featureType: "water",
      elementType: "geometry",
      stylers: [{ color: "#18181B" }],
    },
    {
      featureType: "administrative",
      elementType: "labels.text.fill",
      stylers: [{ color: "#A3A3A3" }],
    },
    // Hide all points of interest icons (including default markers)
    {
      featureType: "poi",
      elementType: "labels.icon",
      stylers: [{ visibility: "off" }],
    },
    // Hide all business icons
    {
      featureType: "poi.business",
      elementType: "labels.icon",
      stylers: [{ visibility: "off" }],
    },
    // Hide all transit icons
    {
      featureType: "transit",
      elementType: "labels.icon",
      stylers: [{ visibility: "off" }],
    },
    // Hide all road icons
    {
      featureType: "road",
      elementType: "labels.icon",
      stylers: [{ visibility: "off" }],
    },
    // Hide all default map markers
    // {
    //   featureType: "all",
    //   elementType: "labels.icon",
    //   stylers: [{ visibility: "off" }],
    // },
  ],
  disableDefaultUI: true,
  zoomControl: true,
  mapTypeControl: false,
  fullscreenControl: false,
  streetViewControl: false,
  gestureHandling: "greedy",
  minZoom: 1,
  maxZoom: 18,
};

export const LocationMap: React.FC<LocationMapProps> = ({
  locations,
  center,
  onMarkerSelect,
  onMarkerSelectWithPosition,
}) => {
  const { isLoaded } = useJsApiLoader({
    id: "google-map-script-modal",
    googleMapsApiKey: envConsts.GOOGLE_MAP_API_KEY,
    libraries: ["places"],
  });
  const mapRef = useRef<google.maps.Map | null>(null);

  const handleMapLoad = (map: google.maps.Map) => {
    mapRef.current = map;
  };
  console.log(locations);
  // Use a static path for the marker icon
  const markerIcon = {
    url: "/app-icons/marker.svg",
    scaledSize: { width: 44, height: 44 },
    anchor: { x: 22, y: 44 },
  } as google.maps.Icon;



  const handleMarkerClick = (loc: Location) => {
    if (onMarkerSelectWithPosition && mapRef.current) {
      const projection = mapRef.current.getProjection();
      if (projection) {
        const point = projection.fromLatLngToPoint(
          new google.maps.LatLng(loc.lat, loc.lng)
        );
        const bounds = mapRef.current.getBounds();
        if (bounds && point) {
          const topRight = projection.fromLatLngToPoint(bounds.getNorthEast());
          const bottomLeft = projection.fromLatLngToPoint(
            bounds.getSouthWest()
          );
          if (topRight && bottomLeft) {
            const scale = Math.pow(2, mapRef.current.getZoom() || 0);
            const x = (point.x - bottomLeft.x) * scale;
            const y = (point.y - topRight.y) * scale;
            onMarkerSelectWithPosition(loc, { x, y });
            return;
          }
        }
      }
    }
    if (onMarkerSelect) onMarkerSelect(loc);
  };

  return (
    <div style={containerStyle} className="w-full h-full">
      {isLoaded && (
        <GoogleMap
          mapContainerStyle={containerStyle}
          center={
            center ||
            (locations[0]
              ? { lat: locations[0].lat, lng: locations[0].lng }
              : { lat: 25.2854, lng: 51.531 })
          }
          zoom={12}
          options={mapOptions}
          onLoad={handleMapLoad}
        >
          {/* Render custom markers for each location */}
          {locations.map((loc) => (
            <Marker
              key={loc.id}
              position={{ lat: loc.lat, lng: loc.lng }}
              title={loc.name}
              icon={markerIcon}
              onClick={() => handleMarkerClick(loc)}
            />
          ))}
        </GoogleMap>
      )}
    </div>
  );
};

export default LocationMap;
