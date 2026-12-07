"use client";

import { useState, useRef, useEffect } from "react";
import { Search } from "lucide-react";

export interface Prediction {
  description: string;
  place_id: string;
  structured_formatting: {
    main_text: string;
    secondary_text: string;
  };
}

interface Props<T extends Record<string, unknown>> {
  formData: T;
  setFormData: React.Dispatch<React.SetStateAction<T>>;
  onSelectLocation?: (address: string, lat: number, lng: number) => void;
  onSearchActive?: (isActive: boolean) => void;
}


export const GoogleMapsAutocomplete = <T extends Record<string, unknown>>({
  formData,
  setFormData,
  onSelectLocation,
  onSearchActive,
}: Props<T>) => {
  const [predictions, setPredictions] = useState<Prediction[]>([]);
  const [loading, setLoading] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const wrapperRef = useRef<HTMLDivElement | null>(null);

  // Fetch predictions as user types
  const fetchPredictions = async (input: string) => {
    if (!input) {
      setPredictions([]);
      return;
    }
    setLoading(true);
  
    const res = await fetch(`/api/google-autocomplete?input=${encodeURIComponent(input)}`);

    const data = await res.json();
    setPredictions(data.predictions || []);
    setLoading(false);
  };

  // Handle input change
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setFormData((prev) => ({ ...prev, location: value }));
    fetchPredictions(value);
    setShowDropdown(true);
    onSearchActive?.(true);
  };

  // Handle prediction selection
  const handlePredictionClick = async (prediction: Prediction) => {
    console.log("handle clickkkk")
    setFormData((prev) => ({ ...prev, location: prediction.description }));
    setShowDropdown(false);
    onSearchActive?.(false);

    // Fetch place details for lat/lng
    const res = await fetch(`/api/google-place-details?place_id=${prediction.place_id}`);

    console.log(res)
    const data = await res.json();
    const location = data.result?.geometry?.location;
    if (location) {
      setFormData((prev) => ({
        ...prev,
        location: prediction.description,
        lat: location.lat,
        lng: location.lng,
      }));
      console.log("prediction.description")
      console.log(formData)

      console.log(prediction.description)
      if (onSelectLocation) {
        onSelectLocation(prediction.description,location.lat, location.lng);
      }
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
        className="placeholder-white/80 sm:w-[100%] w-[95%] sm:py-[10px] py-[6px]  p-[8px] pl-12 rounded-2xl bg-[var(--kCardsColor)] shadow-md text-[var(--kBodyTextColor)] border border-white/10 focus:outline-none focus:ring-0.5 focus:ring-white/20 transition-all duration-200 hover:border-white/20 sm:text-[16px] text-[14px]" 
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
      {showDropdown && predictions.length > 0 && (
        <ul className="absolute z-50 w-full bg-[#232323] border border-white/10 rounded-xl mt-1 max-h-60 overflow-y-auto shadow-lg">
          {predictions.map((prediction) => (
            <li
              key={prediction.place_id}
              className="px-4 py-2 cursor-pointer hover:bg-[#333]"
              onClick={() => handlePredictionClick(prediction)}
            >
              <div className="font-semibold">{prediction.structured_formatting.main_text}</div>
              <div className="text-xs text-gray-400">{prediction.structured_formatting.secondary_text}</div>
            </li>
          ))}
        </ul>
      )}
      {loading && (
        <div className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-gray-400">Loading...</div>
      )}
    </div>
  );
};