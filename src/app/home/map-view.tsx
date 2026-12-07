"use client";
import NavBar from "@/lib/components/navigation/desktop/navbar";
import React, { useState, useEffect, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { getAllLocations, getAllLocationCategories } from "@/lib/services/location-service";
import { ExploreLocation } from "@/types/location";
import { MapLocationCategory } from "@/types/map-location-category";
import BottomBar from "@/lib/components/navigation/mobile/bottombar";
import LocationList from "./LocationList";
import ExploreMapPanel from "./ExploreMapPanel";
import FooterComponent from "@/lib/components/navigation/footer";
import { InternalSearchField } from "./search-field";
import { MapPin, Filter, LayoutGrid, MapIcon, ListIcon } from "lucide-react";
import AppBarWithNotification from "@/lib/components/navigation/appbarwithnotification";
import FilterPopup from "@/lib/components/common-components/FilterPopup";
import { useGeolocation } from "@/lib/hooks/useGeolocation";
import { showToast } from "@/lib/utils/toast";
import HomeTabs, { HomeTab } from "./HomeTabs";
import FeedContainer from "@/lib/components/feed/FeedContainer";


function parseHomeTab(value: string | null): HomeTab {
  return value === "list" || value === "explore" ? value : "map";
}

export default function MapViewPage() {
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>("");
  const [selectedMood, setSelectedMood] = useState<string>("");
  const [selectedLocation, setSelectedLocation] =
    useState<ExploreLocation | null>(null);
  const [cardPosition, setCardPosition] = useState<{
    x: number;
    y: number;
  } | null>(null);
  const [isMobile, setIsMobile] = React.useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const [activeTab, setActiveTab] = useState<HomeTab>(() => parseHomeTab(searchParams.get("tab")));
  const [searchData, setSearchData] = useState<{
    location: string;
    lat: string;
    lng: string;
  }>({
    location: "",
    lat: "",
    lng: "",
  });
  const [isMapFullscreen, setIsMapFullscreen] = useState(false);
  // State management without useSWR
  const [locations, setLocations] = useState<ExploreLocation[]>([]);
  const [categories, setCategories] = useState<MapLocationCategory[]>([]);
  const [isLoadingLocations, setIsLoadingLocations] = useState(false);
  const [isLoadingCategories, setIsLoadingCategories] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [displayedLocations, setDisplayedLocations] = useState<ExploreLocation[]>([]);
  const [noResultsFound, setNoResultsFound] = useState(false);
  const [allLocations, setAllLocations] = useState<ExploreLocation[]>([]);
  const [isSearchActive, setIsSearchActive] = useState(false);
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const [isFilterPopupOpen, setIsFilterPopupOpen] = useState(false);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [pendingUserCenter, setPendingUserCenter] = useState(false);
  
  // Geolocation state
  const { 
    latitude, 
    longitude, 
    error: locationError, 
    getCurrentPosition, 
    hasLocation,
    loading: isGettingLocation
  } = useGeolocation();

  // Map ref for navigation
  const mapRef = React.useRef<{ navigateTo: (lat: number, lng: number) => void } | null>(null);
  
  // Debounce timer ref
  const debounceTimerRef = React.useRef<NodeJS.Timeout | null>(null);
  // Track previous search location to detect when search is cleared
  const prevSearchLocationRef = React.useRef<string>(searchData.location);
  // Track latest fetch to avoid stale updates
  const fetchRequestIdRef = React.useRef(0);

  // Fetch categories on component mount
  const fetchCategories = useCallback(async () => {
    setIsLoadingCategories(true);
    try {
      const categoriesData = await getAllLocationCategories();
      setCategories(categoriesData);
    } catch (err) {
      console.error("Failed to fetch categories:", err);
      setError("Failed to load categories");
    } finally {
      setIsLoadingCategories(false);
    }
  }, []);
  
  useEffect(() => {
    getCurrentPosition();
  }, [getCurrentPosition]);

useEffect(() => {
  if (latitude !== null && longitude !== null) {
    setUserLocation({
      lat: latitude,
      lng: longitude,
    });
    console.log("ksjhgvfcgvhbjkljhbgvfcgvyj",latitude, longitude,userLocation);
  }
}, [latitude, longitude]);

const getDistance = (lat1?:number, lon1?:number, lat2?:number, lon2?:number) => {
  const R = 6371; // Earth radius in km

  const dLat = ((lat2! - lat1!) * Math.PI) / 180;
  const dLon = ((lon2! - lon1!) * Math.PI) / 180;

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1! * Math.PI) / 180) *
      Math.cos((lat2! * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
};
  // Fetch locations with debouncing
  const fetchLocations = useCallback(async (
    searchQuery: string,
    categoryId: string,
    mood: string = "",
    place_id: string = "",
    immediate = false,
    userLat: number | null = null,
    userLng: number | null = null
  ) => {   // Clear existing timer
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    const performFetch = async () => {
      const requestId = ++fetchRequestIdRef.current;
      setIsLoadingLocations(true);
      setError(null);
      
      try {
        let locationsData: ExploreLocation[];
        if(place_id !== "" && place_id !== null && place_id !== undefined){
          locationsData = await getAllLocations("", "", "", place_id);
          
          if(locationsData && locationsData.length > 0) {
            setSelectedLocation(locationsData[0]);
            setCardPosition({ x: 0, y: 0 });
          }
        } else if (searchQuery.trim() === "") {
          // Only pass category when no search query
          locationsData = await getAllLocations("", categoryId, mood);
        } else {
          // Pass search query, ignore category for search
          locationsData = await getAllLocations(searchQuery, "", mood);
        }
      
        if (requestId !== fetchRequestIdRef.current) {
          return;
        }
        console.log("njhbgvbhjnkmn")
        console.log(userLocation)
        const sortedLocations =
  userLat !== null && userLng !== null
    ? locationsData
        .map((location) => ({
          ...location,
          distance: getDistance(
            userLat,
            userLng,
            Number(location.latitude),
            Number(location.longitude)
          ),
        }))
        .sort((a, b) => a.distance - b.distance)
    : locationsData;
setLocations(sortedLocations);
setDisplayedLocations(sortedLocations);
setAllLocations(sortedLocations);
setNoResultsFound(sortedLocations.length === 0);
        console.log("njhbgvbhjnkmn")
console.log(sortedLocations)
        setLocations(sortedLocations);
        setDisplayedLocations(sortedLocations);
        setAllLocations(sortedLocations);
        setNoResultsFound(sortedLocations.length === 0);
      } catch (err) {
        console.error("Failed to fetch locations:", err);
        if (requestId === fetchRequestIdRef.current) {
          setError("Failed to load locations");
          setLocations([]);
          setDisplayedLocations([]);
          setNoResultsFound(true);
        }
      } finally {
        if (requestId === fetchRequestIdRef.current) {
          setIsLoadingLocations(false);
        }
      }
    };

    if (immediate) {
      performFetch();
    } else {
      // Debounce for 300ms
      debounceTimerRef.current = setTimeout(performFetch, 300);
    }
  }, []); // No dependencies needed since we pass all required values as parameters

  React.useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 768);
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Keep the active tab in sync with ?tab=, e.g. when the bottom nav's Explore
  // icon links to /home?tab=explore while already mounted on /home.
  useEffect(() => {
    setActiveTab(parseHomeTab(searchParams.get("tab")));
  }, [searchParams]);

  const handleTabChange = useCallback((tab: HomeTab) => {
    setActiveTab(tab);
    if (tab === "explore") {
      setIsSearchActive(false);
    }
    // router.replace(`/explore?tab=${tab}`, { scroll: false });
  }, [router]);

  useEffect(() => {
    fetchCategories();
  
    fetchLocations(
      "",
      "",
      "",
      "",
      true,
      latitude,
      longitude
    );
  }, [fetchCategories, fetchLocations]);
  // Refetch locations when user location becomes available
  useEffect(() => {
    if (latitude === null || longitude === null) {
      return;
    }
  
    // Don't do this during pending map-centering
    if (pendingUserCenter) {
      return;
    }
  
    fetchLocations(
      "",
      selectedCategoryId,
      selectedMood,
      "",
      true,
      latitude,
      longitude
    );
  }, [
    latitude,
    longitude,
    selectedCategoryId,
    selectedMood,
    pendingUserCenter,
    fetchLocations,
  ]);
  // Show toast notifications for location errors
  useEffect(() => {
    if (locationError) {
      showToast.error(`Location error: ${locationError}`);
    }
  }, [locationError]);

  useEffect(() => {
    if (latitude !== null && longitude !== null) {
      setUserLocation({ lat: latitude, lng: longitude });

      if (pendingUserCenter) {
        if (mapRef.current) {
          mapRef.current.navigateTo(latitude, longitude);
        }

        setSearchData({
          location: "",
          lat: "",
          lng: "",
        });

        fetchLocations("", selectedCategoryId, selectedMood, "", true);
        setPendingUserCenter(false);
      }
    }
  }, [latitude, longitude, pendingUserCenter, fetchLocations, selectedCategoryId, selectedMood]);

  // Refetch locations when search is cleared
  useEffect(() => {
    // Check if search was cleared: had a value before, now empty
    const previousValue = prevSearchLocationRef.current;
    const currentValue = searchData.location;
    const wasSearchCleared = previousValue.trim() !== "" && currentValue.trim() === "";
    
    // Update the ref after checking (for next comparison)
    prevSearchLocationRef.current = currentValue;
    
    // Only refetch if search was cleared (had value before, now empty) and not in initial load
    // Note: We don't check isSearchActive here because state updates are async
    // The empty location string is sufficient to indicate search was cleared
    if (!isInitialLoad && wasSearchCleared) {
      // Refetch with current category and mood filters
      fetchLocations("", selectedCategoryId, selectedMood, "", true);
    }
  }, [searchData.location, fetchLocations, selectedCategoryId, selectedMood, isInitialLoad]);

  // Effect to handle selected location (only when needed)
  React.useEffect(() => {
    if (locations && locations.length > 0) {
      let shouldUpdateSelection = false;
      let locationToSelect: ExploreLocation | undefined;
      
      // First time load with no category selected - select first location
      if (isInitialLoad && !selectedCategoryId) {
        setIsInitialLoad(false); // Mark that initial load is complete
        shouldUpdateSelection = true;
      } else if (!isInitialLoad && selectedCategoryId) {
        locationToSelect = locations[0];
        shouldUpdateSelection = true;
      }
      
      if (shouldUpdateSelection && locationToSelect) {
        setSelectedLocation(locationToSelect);
        // Set a default card position for the selected location to show the card
        setCardPosition({ x: 0, y: 0 });
      }
    }
  }, [locations, isInitialLoad, selectedCategoryId]);

  // Cleanup debounce timer on unmount
  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

  if (isLoadingLocations && locations.length === 0) return <ExploreSkeleton isMobile={isMobile} />;
  if (error)
    return (
      <div className="min-h-screen w-full bg-[var(--kBackgroundColor)] px-4 text-white flex flex-col items-center justify-center">
        <NavBar />
        <div className="text-red-400 text-lg mt-20">
          {error}
        </div>
        {isMobile && <BottomBar />}
      </div>
    );
 
    const handleSelect = async (prediction:ExploreLocation) => {
      setSearchData({
        location: prediction.name,
        lat: prediction.latitude.toString(),
        lng: prediction.longitude.toString(),
      });
      // Fetch locations based on search
      if(prediction.id === "0"){
        fetchLocations(prediction.name, "", selectedMood, prediction.google_places_id, true); // Immediate fetch for search
      } else {
        if (debounceTimerRef.current) {
          clearTimeout(debounceTimerRef.current);
        }
        fetchRequestIdRef.current += 1;
        setIsLoadingLocations(false);
        setError(null);
        setNoResultsFound(false);
        setSelectedLocation(prediction);
        // console.log("prediction:::::",typeof prediction.latitude)
        // mapRef.current?.navigateTo(Number(prediction.latitude), Number(prediction.longitude));
        setCardPosition({ x: 0, y: 0 });
        setLocations([prediction]);
        setDisplayedLocations([prediction]);
        setAllLocations([prediction]);
      }
    };

    const handleUseCurrentLocation = () => {
      if (hasLocation && latitude !== null && longitude !== null) {
        setUserLocation({ lat: latitude, lng: longitude });

        if (mapRef.current) {
          mapRef.current.navigateTo(latitude, longitude);
        }

        setSearchData({
          location: "",
          lat: "",
          lng: "",
        });
        fetchLocations("", selectedCategoryId, selectedMood, "", true);
      } else {
        setPendingUserCenter(true);
        getCurrentPosition();
      }
    };

    const handleFilterApply = (filters: {
      categoryId: string;
      mood: string;
      demographic: string;
      type: string;
      budget: string;
      timeCommitment: string;
      timeOfDay: string;
    }) => {
      
      setSelectedCategoryId(filters.categoryId);
      setSelectedMood(filters.mood);
      // Clear search data when applying filters
      setSearchData({
        location: "",
        lat: "",
        lng: "",
      });
      // Fetch locations with new filters
      fetchLocations("", filters.categoryId, filters.mood,"", true);
    };
  // MOBILE VIEW: Only header and one panel, with toggle button
 // MOBILE VIEW
if (isMobile) {
  return (
    <div className="h-dvh w-full overflow-hidden bg-[var(--kBackgroundColor)] text-white">
      
      {/* Header */}
     <AppBarWithNotification
  searchField={
    activeTab !== "explore" ? (
      <InternalSearchField
  formData={searchData}
  setFormData={setSearchData}
  onSelectLocation={handleSelect}
  onSearchActive={setIsSearchActive}
  onUseCurrentLocation={handleUseCurrentLocation}
  hasLocation={hasLocation}
  isGettingLocation={isGettingLocation}
  onFilterClick={() => setIsFilterPopupOpen(true)}
/>
    ) : undefined
  }
/>
      {/* Everything below header */}
      <div className="h-[calc(100dvh-64px-60px)] w-full px-4 sm:px-6 overflow-hidden">

        <div className="h-full flex flex-col pt-2">

          {/* Tabs */}
          <div className="shrink-0">
            <HomeTabs
            tabs={[
  { id: "map", label: "Map", icon: MapIcon },
  { id: "list", label: "List", icon: ListIcon },
  { id: "explore", label: "Explore", icon: LayoutGrid }]}
              active={activeTab}
              onChange={handleTabChange}
              className="mb-3"
            />
          </div>


          {!isSearchActive && (
            <>
            

              {/* MAIN CONTENT */}
              <div className="flex-1 min-h-0 w-full max-w-[1600px] mx-auto">
                
                {activeTab === "map" ? (
  <div className="relative h-full w-full overflow-hidden">
    <div className="h-full w-full ">
    
    <ExploreMapPanel
      locations={displayedLocations}
      selectedLocation={selectedLocation}
      setSelectedLocation={setSelectedLocation}
      cardPosition={cardPosition}
      setCardPosition={setCardPosition}
      className="w-full h-full"
      mapRef={mapRef}
      userLocation={userLocation}
    /></div>

    {/* Fullscreen button */}
    <button
      type="button"
      onClick={() => setIsMapFullscreen(true)}
       className="absolute top-4 right-4 z-[110] flex items-center justify-center w-11 h-11 rounded-full bg-white text-black shadow-lg"
 
      aria-label="Open map fullscreen"
    >
      <LayoutGrid className="w-5 h-5" />
    </button>

  </div>
)  : activeTab === "list" ? (
                  <div className="h-full overflow-y-auto pb-24">
                    {noResultsFound ? (
                      <div className="pt-2">
                        <div className="text-center py-8">
                          <div className="text-gray-400 text-lg mb-2">
                            No locations found
                          </div>

                          <div className="text-gray-500 text-sm mb-6">
                            We couldn&apos;t find any locations matching your search.
                          </div>
                        </div>
                      </div>
                    ) : (
                      <LocationList
                        locations={displayedLocations}
                        className="pt-2"
                      />
                    )}
                  </div>

                ) : (
                  <div className="h-full overflow-y-auto pb-24">
                    <FeedContainer />
                  </div>
                )}

              </div>
            </>
          )}

        </div>
      </div>

      {/* Bottom navigation */}
      <BottomBar />

      {/* Filter Popup */}
      <FilterPopup
        isOpen={isFilterPopupOpen}
        onClose={() => setIsFilterPopupOpen(false)}
        categories={categories}
        selectedCategoryId={selectedCategoryId}
        selectedMood={selectedMood}
        onFilterApply={handleFilterApply}
        isLoading={isLoadingCategories}
      />
      {isMapFullscreen && (
  <div className="fixed inset-0 z-[100] bg-black">
    
    {/* Fullscreen map */}
    <ExploreMapPanel
      locations={displayedLocations}
      selectedLocation={selectedLocation}
      setSelectedLocation={setSelectedLocation}
      cardPosition={cardPosition}
      setCardPosition={setCardPosition}
      className="w-full h-full"
      mapRef={mapRef}
      userLocation={userLocation}
    />

    {/* Close fullscreen */}
    <button
      type="button"
      onClick={() => setIsMapFullscreen(false)}
      className="absolute top-4 right-4 z-[110] flex items-center justify-center w-11 h-11 rounded-xl bg-black/70 backdrop-blur-md border border-white/10 text-white shadow-lg"
      aria-label="Exit fullscreen"
    >
      ✕
    </button>

  </div>
)}
    </div>
  );
}

  // DESKTOP/TABLET VIEW: Unchanged, but use components
  return (
    <div className="min-h-screen w-full bg-[var(--kBackgroundColor)] text-white">
      <NavBar  />

     <div className="py-8 px-2 sm:px-22">
     
    
        <div className="w-full mx-auto flex flex-col lg:flex-row gap-8"
        >
          
          {/* Left: Locations Grid Panel */}
          <div className="lg:w-[48%] w-full bg-transparent p-0 flex flex-col min-h-[600px] max-h-[85vh]">
          <div style={{ minWidth: 400, maxWidth: 900, width: '100%' }}>
          <InternalSearchField
            formData={searchData}
            setFormData={setSearchData}
            onSelectLocation={handleSelect}
            onSearchActive={setIsSearchActive}
            onUseCurrentLocation={handleUseCurrentLocation}
            hasLocation={hasLocation}
            isGettingLocation={isGettingLocation}
          />
        </div>
            {/* Top Bar (Sticky) */}
            
            {/* <div className="mt-3 sticky top-0 z-10 bg-[#232323] rounded-2xl px-6 py-2 flex items-center justify-between  shadow-lg mb-4">
              <h1 className="text-[16px] font-semibold tracking-wide text-white">
                Locations
              </h1>
              <span className="text-[13px] bg-[#18181B] px-4 py-1 rounded-full text-white font-medium shadow-md">
                {displayedLocations.length} Locations
              </span>
            </div> */}
               <div className=" sticky top-0 z-10  rounded-2xl   flex items-center justify-between  shadow-lg pt-2   mb-2">
              <div 
             
              className="flex items-center gap-1 border border-white/10 rounded-xl py-2 px-3">
              <MapPin className="w-4 h-4" />
              <h1 
              
              className="text-[14px]  font-bold tracking-wide text-white">
                {displayedLocations.length} Locations
              </h1>
              </div>
            <div
              onClick={() => setIsFilterPopupOpen(true)}
              className="flex items-center gap-1 border border-white/10 rounded-xl px-3 py-[6]"

             >
              <Filter className="w-4 h-4" />
              <span className="text-sm font-medium">Filter</span>
             
          </div>
            </div>
            {/* Category Filter Bar - Desktop */}
           
            {/* Cards Grid */}
            {noResultsFound ? (
              <div className="p-6 pt-4 overflow-y-auto scrollbar-thin scrollbar-thumb-[#232323] scrollbar-track-transparent">
                <div className="text-center py-8">
                  <div className="text-gray-400 text-lg mb-2">No locations found</div>
                  <div className="text-gray-500 text-sm mb-6">We couldn&apos;t find any locations matching your search.</div>
                  <div className="text-left">
                    <h3 className="text-white font-semibold mb-4">Other locations you might be interested in:</h3>
                    <LocationList locations={allLocations.slice(0, 6)} className="" />
                  </div>
                </div>
              </div>
            ) : (
              <LocationList
                locations={displayedLocations}
                className="p-2 pt-2 overflow-y-auto scrollbar-thin scrollbar-thumb-[#232323] scrollbar-track-transparent"
              />
            )}
          </div>
          {/* Right: Map Panel */}
          <div className="flex-1 min-h-[600px] max-h-[85vh] w-full rounded-2xl overflow-hidden border border-white/10 bg-[#18181B] flex relative">
            <ExploreMapPanel
              locations={displayedLocations}
              selectedLocation={selectedLocation}
              setSelectedLocation={setSelectedLocation}
              cardPosition={cardPosition}
              setCardPosition={setCardPosition}
              className="w-full"
              mapRef={mapRef}
              userLocation={userLocation}
            />
          </div>
        </div>

        {/* Explore: below the Map/List row so all three are visible on one page */}
        <div className="w-full mx-auto mt-8 rounded-2xl overflow-hidden border border-white/10 bg-[#18181B]">
          <div className="flex items-center gap-2 px-6 pt-6 pb-2">
            <LayoutGrid className="w-5 h-5" />
            <h2 className="text-xl font-bold text-[var(--kHeadingsAndLogosColor)]">
              Explore
            </h2>
          </div>
          <FeedContainer gridWrapperClassName="px-4 pb-6" />
        </div>
        </div>
      {isMobile && <BottomBar />}

      {/* Footer */}
     <FooterComponent/>
     
     {/* Filter Popup */}
     <FilterPopup
       isOpen={isFilterPopupOpen}
       onClose={() => setIsFilterPopupOpen(false)}
       categories={categories}
       selectedCategoryId={selectedCategoryId}
       selectedMood={selectedMood}
       onFilterApply={handleFilterApply}
       isLoading={isLoadingCategories}
     />
    </div>
  );
}

function ExploreSkeleton({ isMobile = false }: { isMobile?: boolean }) {
  return (
    <div className="min-h-screen w-full bg-[var(--kBackgroundColor)] px-4 text-white">
      <NavBar />
      <div className="w-full max-w-[1600px] mx-auto px-2 sm:px-6 py-8 flex flex-col lg:flex-row gap-8 animate-pulse">
        {/* Left: Locations Grid Panel Skeleton */}
        <div className="lg:w-[48%] w-full bg-transparent p-0 flex flex-col min-h-[600px] max-h-[85vh]">
          <div className="sticky top-0 z-10 bg-[#232323] rounded-2xl px-6 py-4 flex items-center justify-between border-b border-white/10 backdrop-blur-md shadow-lg mb-4">
            <div className="h-7 w-32 bg-gray-800 rounded-full" />
            <div className="h-5 w-24 bg-gray-800 rounded-full" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 p-6 pt-4 overflow-y-auto">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="bg-gray-800 rounded-2xl h-40" />
            ))}
          </div>
        </div>
        {/* Right: Map Panel Skeleton */}
        <div className="flex-1 min-h-[600px] max-h-[85vh] rounded-2xl overflow-hidden border border-white/10 bg-[#18181B] flex relative">
          <div className="w-full h-full bg-gray-800" />
        </div>
      </div>
      {isMobile && <BottomBar />}
    </div>
  );
}
