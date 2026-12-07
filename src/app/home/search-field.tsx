import { Prediction } from "@/lib/components/common-components/location-feild";
import { getAllLocations } from "@/lib/services/location-service";
import { ExploreLocation } from "@/types/location";
import { Search, X, Navigation, Filter } from "lucide-react";
import { useEffect, useRef, useState, useCallback } from "react";

interface Props<T extends Record<string, unknown>> {
  formData: T;
  setFormData: React.Dispatch<React.SetStateAction<T>>;
  onSelectLocation?: (location: ExploreLocation) => void;
  onSearchActive?: (isActive: boolean) => void;
  onUseCurrentLocation?: () => void;
  hasLocation?: boolean;
  isGettingLocation?: boolean;
  onFilterClick?: () => void;
}
export const InternalSearchField = <T extends Record<string, unknown>>({
  formData,
  setFormData,
  onSelectLocation,
  onSearchActive,
  onUseCurrentLocation,
  hasLocation,
  isGettingLocation = false,
  onFilterClick,
}: Props<T>) =>  {
    // const [predictions, setPredictions] = useState<Prediction[]>([]);
  const [displayedLocations, setDisplayedLocations] = useState<ExploreLocation[]>([]);

    const [loading, setLoading] = useState(false);
    const [showDropdown, setShowDropdown] = useState(false);
    const inputRef = useRef<HTMLInputElement | null>(null);
    const wrapperRef = useRef<HTMLDivElement | null>(null);
  
    // Debounced fetch predictions to avoid constant API calls
    const fetchPredictions = useCallback(async (input: string) => {
      if (!input.trim()) {
        setDisplayedLocations([]);
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        // Call API with empty category to get search-only results
        const locations = await getAllLocations(input, "", "");
        if(locations.length === 0){

          const res = await fetch(`/api/google-autocomplete?input=${encodeURIComponent(input)}`);

      const data = await res.json();
      setDisplayedLocations(data.predictions.map((prediction: Prediction) => ({
        id: "0",
        name: prediction.structured_formatting.main_text,
        address: prediction.structured_formatting.secondary_text,
        latitude: 0,
        longitude: 0,
        is_featured: false,
        images: [],
        google_places_id: prediction.place_id,
      })) || []);
          } else {
            setDisplayedLocations(locations || []);
          }

      } catch (error) {
        console.error("Error fetching predictions:", error);
        setDisplayedLocations([]);
      }
      setLoading(false);
    }, []);

    // Debounced search effect
    useEffect(() => {
      const timeoutId = setTimeout(() => {
        const searchValue = formData.location as string;
        if (searchValue && showDropdown) {
          fetchPredictions(searchValue);
        }
      }, 300); // 300ms delay

      return () => clearTimeout(timeoutId);
    }, [formData.location, fetchPredictions, showDropdown]);
  
    // Handle input change - only update form data, don't trigger search immediately
    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value;
      setFormData((prev) => ({ ...prev, location: value }));
      
      if (!value.trim()) {
        setDisplayedLocations([]);
        setShowDropdown(false);
        onSearchActive?.(false);
      } else {
        setShowDropdown(true);
        onSearchActive?.(true);
      }
    };
  
    // Handle clear search
    const handleClear = () => {
      setFormData((prev) => ({ 
        ...prev, 
        location: "",
        lat: "",
        lng: ""
      }));
      setDisplayedLocations([]);
      setShowDropdown(false);
      onSearchActive?.(false);
      // Focus back on input after clearing
      inputRef.current?.focus();
    };

    // Handle prediction selection
    const handlePredictionClick = async (prediction: ExploreLocation) => {
      setFormData((prev) => ({ 
        ...prev, 
        location: prediction.name,
        lat: prediction.latitude.toString(),
        lng: prediction.longitude.toString()
      }));
      setShowDropdown(false);
      onSearchActive?.(false);
      if (onSelectLocation) {
        onSelectLocation(prediction);
      }
    };
  
    // Hide dropdown on outside click
    useEffect(() => {
      const handleClick = (e: MouseEvent) => {
        if (
          wrapperRef.current &&
          !wrapperRef.current.contains(e.target as Node)
        ) {
          setShowDropdown(false);
          onSearchActive?.(false);
        }
      };
      document.addEventListener("mousedown", handleClick);
      return () => document.removeEventListener("mousedown", handleClick);
    }, [onSearchActive]);
  
    return (
      <div ref={wrapperRef} className="relative w-full">
        <input
          ref={inputRef}
          type="text"
          placeholder="Search location"
          style={{
            fontFamily: "var(--font-lato)",
            color: "var(--kTextColor)",
           
          }}
          className="placeholder-white/80 sm:w-[100%] w-[100%] sm:py-[10px] py-[6px]  p-[8px] pl-12 rounded-xl bg-[var(--kCardsColor)] shadow-md text-[var(--kBodyTextColor)] border border-white/10 focus:outline-none focus:ring-0.5 focus:ring-white/20 transition-all duration-200 hover:border-white/20 sm:text-[16px] text-[14px]" 
          value={formData.location as string}
          onChange={handleInputChange}
          onFocus={() => {
            setShowDropdown(true);
            onSearchActive?.(true);
          }}
          autoComplete="off"
        />
        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--kBodyTextColor)]/50">
          <Search className="sm:w-5 sm:h-5 w-4 h-4 sm:mr-1 mr-0 text-white/80 " />
        </div>
        {showDropdown && (
          <ul className="absolute z-[60] w-full bg-[#232323] border border-white/10 rounded-xl mt-1 max-h-60 overflow-y-auto shadow-lg">
            {/* Use My Current Location Option - Always first when searching */}
            {onUseCurrentLocation && (
              <li
                className="px-4 py-3 cursor-pointer hover:bg-[#333] border-b border-white/10 flex items-center gap-3"
                onClick={() => {
                  
                  if (!isGettingLocation) {
                    
                    onUseCurrentLocation();
                    setShowDropdown(false);
                    onSearchActive?.(false);
                  }
                }}
              >
                <div className="w-8 h-8 rounded-full bg-[var(--kBlueColor)]/20 flex items-center justify-center flex-shrink-0">
                  <Navigation className="w-4 h-4 text-[var(--kBlueColor)]" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-white">Use my current location</div>
                  <div className="text-xs text-gray-400">
                    {isGettingLocation ? "Getting location..." : hasLocation ? "Navigate to your location" : "Tap to enable location"}
                  </div>
                </div>
              </li>
            )}
            {displayedLocations.map((location) => (
              <li
                key={location.google_places_id || location.id}
                className="px-4 py-2 cursor-pointer hover:bg-[#333]"
                onClick={() => handlePredictionClick(location)}
              >
                <div className="font-semibold">{location.name}</div>
                <div className="text-xs text-gray-400">{location.address}</div>
              </li>
            ))}
          </ul>
        )}
       {/* Right-side actions */}
<div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">

  {/* Clear */}
  {loading ? (
    <div className="text-xs text-gray-400 px-2">
      Loading...
    </div>
  ) : (formData.location as string)?.trim() ? (
    <button
      type="button"
      onClick={handleClear}
      className="p-1.5 rounded-full text-white/60 hover:text-white hover:bg-white/10 transition-colors"
      aria-label="Clear search"
    >
      <X className="w-4 h-4" />
    </button>
  ) : null}

  {/* Filter */}
  {onFilterClick && (
    <>
      <div className="h-6 w-px bg-white/10" />

      <button
        type="button"
        onClick={onFilterClick}
        className="p-2 rounded-lg text-white/80 hover:text-white hover:bg-white/10 transition-colors"
        aria-label="Open filters"
      >
        <Filter className="w-4 h-4" />
      </button>
    </>
  )}

</div>
      </div>
    );
  };