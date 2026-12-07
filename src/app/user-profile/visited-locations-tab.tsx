"use client";

import {  useEffect, useState } from "react";
import { LayoutGrid, MapPin,  } from "lucide-react";
import BottomBar from "@/lib/components/navigation/mobile/bottombar";
import { ExploreLocation } from "@/types/location";
import ExploreMapPanel from "@/app/home/ExploreMapPanel";
import LocationList from "@/app/home/LocationList";
import React from "react";
import { useRouter } from "next/navigation";

interface VisitedLocationsTabProps {
  locations: ExploreLocation[];
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
  userLocation: { lat: number; lng: number } | null;
    mapRef?: React.RefObject<{ navigateTo: (lat: number, lng: number) => void } | null>;
  
}
export 
function VisitedLocationsTab({
  locations,
  isLoading,
  error,
  onRetry,
  userLocation
  ,
  mapRef
}: VisitedLocationsTabProps) {
  const [selectedLocation, setSelectedLocation] = useState<ExploreLocation | null>(null);
  const [cardPosition, setCardPosition] = useState<{ x: number; y: number } | null>(null);
  const router = useRouter();
  const [isMobile, setIsMobile] = React.useState(false);
  const [isMapFullscreen, setIsMapFullscreen] = useState(false);


  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 768);
    handleResize();

    if (!locations.length) {
      setSelectedLocation(null);
      return;
    }

    setSelectedLocation((prev) => {
      if (!prev) return null;

      const match = locations.find((loc) => String(loc.id) === String(prev.id));
      return match ?? null;
    });
  }, [locations]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16 text-gray-400 text-sm">
        Loading visited locations...
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-12 text-center rounded-2xl border border-white/10 bg-[var(--kCardsColor)]">
        <p className="text-sm text-red-400">{error}</p>
        <button
          onClick={onRetry}
          className="px-4 py-2 rounded-lg border border-white/20 text-sm hover:bg-white/10 transition"
        >
          Try again
        </button>
      </div>
    );
  }

  if (!locations.length) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-16 text-center rounded-2xl border border-dashed border-white/10 bg-[var(--kCardsColor)]">
        <MapPin className="h-6 w-6 text-white/60" />
        <p className="text-base font-semibold">No visited locations yet</p>
        <p className="text-sm text-gray-400 max-w-sm">
          Mark a spot as visited from its detail page to unlock your personal travel map.
        </p>
        <button
          onClick={() => router.push("/home")}
          className="px-4 py-2 rounded-lg border border-white/20 text-sm hover:bg-white/10 transition"
        >
          Discover locations
        </button>
      </div>
    );
  }

  if (isMobile) {
    return (
      <div className="relative h-full w-full overflow-hidden">
        <div className="h-full w-full ">
          <>

            <ExploreMapPanel
              locations={locations}
              selectedLocation={selectedLocation}
              setSelectedLocation={setSelectedLocation}
              cardPosition={cardPosition}
              setCardPosition={setCardPosition}
              className="h-[calc(100dvh-64px-80px)] md:h-auto"
              mapRef={mapRef}
              userLocation={userLocation}
              showSingleLocationCard={false}
              centerOnUserLocation={false}
            />

          </>
          <BottomBar />

        </div>
        {isMapFullscreen && (
          <div className="fixed inset-0 z-[100] bg-black">

            {/* Fullscreen map */}
            <ExploreMapPanel
              locations={locations}
              selectedLocation={selectedLocation}
              setSelectedLocation={setSelectedLocation}
              cardPosition={cardPosition}
              setCardPosition={setCardPosition}
              className="h-[calc(100dvh-64px-80px)] md:h-auto"
              mapRef={mapRef}
              userLocation={userLocation}
              showSingleLocationCard={false}
              centerOnUserLocation={false}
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
    );
  }

  return (
        <div className="w-full mx-auto flex flex-col lg:flex-row gap-8"
        >
          {/* Left: Locations Grid Panel */}
          <div className="lg:w-[48%] w-full bg-transparent p-0 flex flex-col min-h-[600px] max-h-[85vh]">
           
            {/* Cards Grid */}
            {locations.length === 0 ? (
              <div className="p-6 pt-4 overflow-y-auto scrollbar-thin scrollbar-thumb-[#232323] scrollbar-track-transparent">
                <div className="text-center py-8">
                  <div className="text-gray-400 text-lg mb-2">No locations found</div>
                  <div className="text-gray-500 text-sm mb-6">We couldn&apos;t find any locations matching your search.</div>
                  <div className="text-left">
                    <h3 className="text-white font-semibold mb-4">Other locations you might be interested in:</h3>
                  </div>
                </div>
              </div>
            ) : (
              <LocationList
                locations={locations}
                className=" overflow-y-auto scrollbar-thin scrollbar-thumb-[#232323] scrollbar-track-transparent"
              />
            )}
          </div>
          {/* Right: Map Panel */}
          <div className="flex-1 min-h-[600px] max-h-[85vh] w-full rounded-2xl overflow-hidden border border-white/10 bg-[#18181B] flex relative">
            <ExploreMapPanel
              locations={locations}
              selectedLocation={selectedLocation}
              setSelectedLocation={setSelectedLocation}
              cardPosition={cardPosition}
              setCardPosition={setCardPosition}
              className="w-full"
              mapRef={mapRef}
              userLocation={userLocation}
              showSingleLocationCard={false}
              centerOnUserLocation={false}
            />
          </div>
        </div>


//     <div className="flex flex-col gap-6">
//       <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">

//         <div>
//           <p className="text-sm text-gray-400">
//             Pins highlight every location you&apos;ve marked as visited.
//           </p>
//           <p className="text-xs text-gray-500">Tap a marker or use the carousel to explore memories.</p>
//         </div>
//         <button
//           onClick={() => router.push("/my-submissions/")}
//           className="self-start md:self-auto px-4 py-2 rounded-lg border border-white/20 text-sm hover:bg-white/10 transition"
//         >
//            My Submissions
//         </button>
//       </div>
//       <h4 className="text-base font-semibold">Visited places</h4>

//       <div className="flex flex-row gap-6">


//         {/* <div className="space-y-3">

//           <LocationList locations={locations}
//             className="p-2 pt-2 overflow-y-auto scrollbar-thin scrollbar-thumb-[#232323] scrollbar-track-transparent"
//           />
//         </div> */}
//         {/* <div className="flex-1 min-h-[600px] max-h-[85vh] w-full rounded-2xl overflow-hidden border border-white/10 bg-[#18181B] flex relative">
// <ExploreMapPanel
//       locations={locations}
//       selectedLocation={selectedLocation}
//       setSelectedLocation={setSelectedLocation}
//       cardPosition={cardPosition}
//       setCardPosition={setCardPosition}
//       className="w-full h-full min-h-[420px]"
//       mapRef={mapRef}
//       userLocation={userLocation}
//       showSingleLocationCard={false}
//       centerOnUserLocation={false}
//     />
//           {/* <ExploreMapPanel
//             locations={locations}
//             selectedLocation={selectedLocation}
//             setSelectedLocation={setSelectedLocation}
//             cardPosition={cardPosition}
//             setCardPosition={setCardPosition}
//             className="w-full min-h-[420px]"
//             mapRef={mapRef}
//           /> */}
//         {/* </div> */} 
//       </div>
//     </div>
  );
}
