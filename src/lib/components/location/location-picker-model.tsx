
import { Dialog, DialogContent } from "../ui/dialog";
import { GoogleMapsAutocomplete } from "../common-components/location-feild";
import { GoogleMapWithDraggableMarker } from "../location/google-map-with-marker";
import { useEffect, useState } from "react";
import { showToast } from "@/lib/utils/toast";
import { MapPin } from "lucide-react";

export function LocationPickerModal({
    open,
    onOpenChange,
    value,
    onSelect,
  }: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    value: { address: string; lat: number; lng: number };
    onSelect: (val: { address: string; lat: number; lng: number }) => void;
  }) {
    const [searchData, setSearchData] = useState({
      location: value.address,
      lat: value.lat,
      lng: value.lng,
    });
    const [markerPos, setMarkerPos] = useState<{ lat: number; lng: number }>({
      lat: value.lat || 25.2854,
      lng: value.lng || 51.531,
    });
  
  
    // Update marker when search changes
    useEffect(() => {
      if (searchData.lat && searchData.lng) {
        setMarkerPos({ lat: Number(searchData.lat), lng: Number(searchData.lng) });
      }
    }, [searchData.lat, searchData.lng]);
  
    // Reverse geocode when marker is dragged
    const handleMarkerDragEnd = async (e: google.maps.MapMouseEvent) => {
      if (e.latLng) {
        const lat = e.latLng.lat();
        const lng = e.latLng.lng();
        setMarkerPos({ lat, lng });
        // Reverse geocode
        if (window.google) {
          const geocoder = new window.google.maps.Geocoder();
          geocoder.geocode({ location: { lat, lng } }, (results, status) => {
            if (status === "OK" && results && results[0]) {
              setSearchData({
                location: results[0].formatted_address,
                lat,
                lng,
              });
            } else {
              setSearchData({
                location: "",
                lat,
                lng,
              });
            }
          });
        }
      }
    };
  
  
    // Accept address, lat, lng optionally for immediate update
    const handleSelect = (address?: string, lat?: number, lng?: number) => {
      const finalAddress = address ?? searchData.location;
      const finalLat = lat ?? Number(searchData.lat);
      const finalLng = lng ?? Number(searchData.lng);
      onSelect({
        address: finalAddress,
        lat: finalLat,
        lng: finalLng,
      });
      onOpenChange(false);
    };
    
    
    const centerOnUserLocation = () => {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            const lat = position.coords.latitude;
            const lng = position.coords.longitude;
            setMarkerPos({ lat, lng });
            if (window.google) {
              const geocoder = new window.google.maps.Geocoder();
              geocoder.geocode({ location: { lat, lng } }, (results, status) => {
                if (status === "OK" && results && results[0]) {
                  setSearchData({
                    location: results[0].formatted_address,
                    lat,
                    lng,
                  });
                }
              });
            }
          },
          (error) => {
            console.error("Error getting user location:", error);
            showToast.error("Failed to get your current location.");
          }
        );
      } else {
        showToast.error("Geolocation is not supported by your browser.");
      }
    };
    
  
    return (
      <Dialog open={open} onOpenChange={onOpenChange} modal={true}>
        <DialogContent className="max-w-2xl w-full p-0 rounded-xl overflow-hidden bg-[var(--kBackgroundColor)] border border-[var(--kCardsColor)] shadow-2xl">
          <div className="flex flex-col h-full">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-[var(--kCardsColor)] bg-[#18181B]">
              <div>
                <h2 className="sm:text-lg text-[14px] font-bold text-white">Select Location</h2>
                <p className="sm:text-xs text-[12px] text-gray-400 mt-1">Search for your location or drag the map marker. This helps us find the best service for you.</p>
              </div>
              <button
                onClick={() => onOpenChange(false)}
                aria-label="Close"
                className="text-gray-400 hover:text-white text-2xl font-bold px-2 py-1 rounded-full  focus:ring-white/30"
              >
                ×
              </button>
            </div>
            {/* Search */}
            <div className="bg-[#18181B] p-4 border-b border-gray-700 ">
              <GoogleMapsAutocomplete
                formData={searchData}
                setFormData={setSearchData}
                onSelectLocation={handleSelect}
              />
              <div className="text-xs text-gray-500 mt-2">Start typing your address or a place name, then select from the suggestions.</div>
            </div>
            {/* Divider */}
            <div className="h-[1px] bg-gray-800 w-full " />
            {/* Map */}
            <div className="flex-1 min-h-[350px] bg-black relative">
              <GoogleMapWithDraggableMarker
                center={markerPos}
                markerPos={markerPos}
                onMarkerDragEnd={handleMarkerDragEnd}
              />
              {/* Current location button */}
              <button
                className="absolute top-4 right-4 bg-white text-black rounded-full p-2 shadow-lg hover:bg-gray-100 transition-colors border border-gray-300"
                onClick={centerOnUserLocation}
                aria-label="Use my location"
              >
                <MapPin className="w-5 h-5" />
              </button>
            </div>
            {/* Footer */}
            <div className="p-4 border-t border-gray-700 bg-[#18181B] flex flex-col gap-2">
              <span className="text-sm text-gray-300 truncate mb-2">
                <span className="font-semibold text-white">Selected:</span> {searchData.location || "No location selected"}
              </span>
              <button
                className="w-full bg-[var(--kHeadingsAndLogosColor)] text-black font-bold py-2 px-6 rounded transition hover:bg-white"
                onClick={() => handleSelect()}
                disabled={!searchData.location}
              >
                Confirm Location
              </button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    );
  }
  
  