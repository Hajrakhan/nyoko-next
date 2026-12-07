import envConsts from "@/lib/utils/constants/env";
import { useJsApiLoader, GoogleMap, Marker, } from "@react-google-maps/api";


type LatLng = {
  lat: number;
  lng: number;
};

interface Props {
  center: LatLng;
  markerPos: LatLng;
  onMarkerDragEnd: (e: google.maps.MapMouseEvent) => void;
}
export  function GoogleMapWithDraggableMarker({ center, markerPos, onMarkerDragEnd }: Props) {
  const { isLoaded } = useJsApiLoader({
    id: "google-map-script-modal",
    googleMapsApiKey: envConsts.GOOGLE_MAP_API_KEY,
    libraries: ["places"],
  });

  const mapOptions: google.maps.MapOptions = {
    disableDefaultUI: true,
    zoomControl: true,
    mapTypeControl: false,
    fullscreenControl: false,
    streetViewControl: false,
    gestureHandling: "greedy",
    minZoom: 1,
    maxZoom: 18,
  };

  return isLoaded ? (
    <GoogleMap
      mapContainerStyle={{ width: "100%", height: "100%" }}
      center={center}
      zoom={14}
      options={mapOptions}
    >
      <Marker
        position={markerPos}
        draggable
        onDragEnd={onMarkerDragEnd}
        icon={{
          url: "/app-icons/marker.svg",
          scaledSize: new google.maps.Size(44, 44),
          anchor: new google.maps.Point(22, 44),
        }}
      />
    </GoogleMap>
  ) : (
    <div className="w-full h-full flex items-center justify-center text-gray-400">
      Loading map...
    </div>
  );
}

