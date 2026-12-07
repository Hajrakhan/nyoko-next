"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { X, MapPin } from "lucide-react";
import { ExploreLocation } from "@/types/location";
import { InternalSearchField } from "@/app/home/search-field";

interface LocationPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectLocation: (location: ExploreLocation) => void;
  itineraryId: number;
}

export default function LocationPickerModal({
  isOpen,
  onClose,
  onSelectLocation,
  itineraryId
}: LocationPickerModalProps) {
  const [searchData, setSearchData] = useState({
    location: "",
    lat: "",
    lng: ""
  });
  const [isSearchActive, setIsSearchActive] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState<ExploreLocation | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const modalRef = useRef<HTMLDivElement>(null);

  // Handle location selection from search
  const handleLocationSelect = (location: ExploreLocation) => {
    setSelectedLocation(location);
    setSearchData({
      location: location.name,
      lat: location.latitude.toString(),
      lng: location.longitude.toString()
    });
  };

  // Handle adding location to itinerary
  const handleAddToItinerary = async () => {
    if (!selectedLocation) return;

    try {
      setIsAdding(true);
      
      // Import the API service
      const { RecommendationService } = await import("@/lib/services/recommendation-apis");
      
      // Add location to itinerary (order will be set to end by default)
      await RecommendationService.addLocationToItinerary(
        itineraryId, 
        parseInt(selectedLocation.id)
      );
      
      // Call the callback to refresh the parent component
      onSelectLocation(selectedLocation);
      onClose();
      
      // Reset form
      setSearchData({ location: "", lat: "", lng: "" });
      setSelectedLocation(null);
    } catch (error) {
      console.error("Error adding location to itinerary:", error);
      // You might want to show a toast notification here
    } finally {
      setIsAdding(false);
    }
  };

  // Handle modal close
  const handleClose = useCallback(() => {
    setSearchData({ location: "", lat: "", lng: "" });
    setSelectedLocation(null);
    setIsSearchActive(false);
    onClose();
  }, [onClose]);

  // Close modal on escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        handleClose();
      }
    };

    if (isOpen) {
      document.addEventListener("keydown", handleEscape);
      document.body.style.overflow = "hidden";
    }

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "unset";
    };
  }, [isOpen, handleClose]);

  // Close modal on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (modalRef.current && !modalRef.current.contains(e.target as Node)) {
        handleClose();
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen, handleClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
      
      {/* Modal */}
      <div
        ref={modalRef}
        className={`pb-18 relative w-full max-w-md sm:max-w-lg mx-4 sm:mx-0 bg-[var(--kCardsColor)] rounded-t-3xl sm:rounded-2xl shadow-2xl flex flex-col ${
          isSearchActive ? 'max-h-none' : 'max-h-[90vh] sm:max-h-[80vh]'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 sm:p-6 border-b border-white/10">
          <h2 className="text-xl sm:text-2xl font-bold text-white">
            Add Location
          </h2>
          <button
            onClick={handleClose}
            className="p-2 text-gray-400 hover:text-white transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className={`flex-1 ${isSearchActive ? 'overflow-visible' : 'overflow-y-auto'} p-4 sm:p-6`}>
          {/* Search Field */}
          <div className="mb-6">
            <label className="block text-sm font-bold text-gray-300 mb-2">
              Search for a location
            </label>
            <InternalSearchField
              formData={searchData}
              setFormData={setSearchData}
              onSelectLocation={handleLocationSelect}
              onSearchActive={setIsSearchActive}
            />
          </div>

          {/* Selected Location Preview */}
          {selectedLocation && (
            <div className="mb-6">
              <label className="block text-sm font-medium text- mb-2">
                Selected Location
              </label>
              <div className="bg-[var(--kCardsColor)] rounded-xl p-4 border border-white/10">
                <div className="flex items-start space-x-3">
                  <div className="flex-shrink-0">
                    <div className="w-11 h-11 bg-[var(--kBlueColor)]/20 rounded-lg flex items-center justify-center">
                      <MapPin className="h-5 w-5 text-[var(--kBlueColor)]" />
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-white font-semibold text-[15px]">
                      {selectedLocation.name}
                    </h3>
                    <p className="text-gray-400 text-[12px] mt-1">
                      {selectedLocation.address}
                    </p>
                  
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Instructions */}
          <div className="text-[12px] text-[11px]">
            <p>Search for a location and select it to add to your itinerary.</p>
          </div>
        </div>

        {/* Footer */}
        <div className=" sm:p-6  border-white/10 px-4">
          <div className="flex space-x-3">
            <button
              onClick={handleClose}
              className="flex-1 px-2 py-2 border border-white/20 text-white rounded-xl hover:bg-white/5 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleAddToItinerary}
              disabled={!selectedLocation || isAdding}
              className="flex-1 px-4 py-2 bg-[var(--kBlueColor)] text-white rounded-xl hover:bg-teal-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
            >
              {isAdding ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  <span>Adding...</span>
                </>
              ) : (
                <>
                  
                  <span>Add to Itinerary</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
