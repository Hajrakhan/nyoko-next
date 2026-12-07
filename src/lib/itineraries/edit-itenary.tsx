"use client";

import { useState, useEffect } from "react";
import { Trash2, GripVertical } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import BottomBar from "@/lib/components/navigation/mobile/bottombar";
import { Itinerary, ItineraryLocation } from "@/lib/models/itinerary";
import { RecommendationService } from "@/lib/services/recommendation-apis";
import { showToast } from "@/lib/utils/toast";
import { AuthTokenService } from "@/lib/services/auth_service";
import { ArrowBackIos } from "@mui/icons-material";
import LocationPickerModal from "@/lib/components/common-components/LocationPickerModal";
import LocationCard from "@/lib/components/common-components/location-card";
import NavBar from "@/lib/components/navigation/desktop/navbar";


interface DragItem {
  id: number;
  index: number;
}

export default function EditItineraryPage({ id }: { id: string }) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [itinerary, setItinerary] = useState<Itinerary | null>(null);
  const [locations, setLocations] = useState<ItineraryLocation[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [draggedItem, setDraggedItem] = useState<DragItem | null>(null);
  const [isLocationPickerOpen, setIsLocationPickerOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [touchDragState, setTouchDragState] = useState<{
    itemId: number;
    startY: number;
    currentY: number;
    index: number;
    isDragging: boolean;
  } | null>(null);

  // Check if mobile on mount and resize
  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 768);
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);
  // Fetch itinerary data
  useEffect(() => {
    const fetchItinerary = async () => {
      try {
        const token = AuthTokenService.getToken();
        if (!token) {
          router.push("/login");
          return;
        }

        const response = await RecommendationService.getItineraryById(parseInt(id));
        setItinerary(response.itinerary);
        setLocations(response.itinerary.locations || []);
      } catch (error) {
        console.error("Error fetching itinerary:", error);
        showToast.error("Failed to load itinerary");
      } finally {
        setIsLoading(false);
      }
    };

    fetchItinerary();
  }, [id, router]);

  // Handle drag start
  const handleDragStart = (e: React.DragEvent, index: number) => {
    setDraggedItem({ id: locations[index].id, index });
    e.dataTransfer.effectAllowed = "move";
  };

  // Handle drag over
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };

  // Handle drop
  const handleDrop = (e: React.DragEvent, dropIndex: number) => {
    e.preventDefault();
    
    if (!draggedItem || draggedItem.index === dropIndex) {
      setDraggedItem(null);
      return;
    }

    const newLocations = [...locations];
    const draggedLocation = newLocations[draggedItem.index];
    
    // Remove dragged item from original position
    newLocations.splice(draggedItem.index, 1);
    
    // Insert at new position
    newLocations.splice(dropIndex, 0, draggedLocation);
    
    // Update order values
    const updatedLocations = newLocations.map((location, index) => ({
      ...location,
      order: index + 1
    }));
    
    setLocations(updatedLocations);
    setDraggedItem(null);
  };

  // Handle drag end
  const handleDragEnd = () => {
    setDraggedItem(null);
  };

  // Touch handlers for mobile
  const handleTouchStart = (e: React.TouchEvent, index: number) => {
    if (!isMobile) return;
    const touch = e.touches[0];
    // Check if touch started on the grip handle or left side of card
    const target = e.target as HTMLElement;
    const isGripHandle = target.closest('.grip-handle') !== null;
    const touchX = touch.clientX;
    const cardElement = e.currentTarget as HTMLElement;
    const cardRect = cardElement.getBoundingClientRect();
    const isLeftSide = touchX - cardRect.left < 80; // Left 80px of card
    
    if (isGripHandle || isLeftSide) {
      setTouchDragState({
        itemId: locations[index].id,
        startY: touch.clientY,
        currentY: touch.clientY,
        index,
        isDragging: false
      });
      e.preventDefault();
      e.stopPropagation();
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isMobile || !touchDragState) return;
    const touch = e.touches[0];
    const deltaY = Math.abs(touch.clientY - touchDragState.startY);
    
    // Minimum drag distance before activating drag mode
    const MIN_DRAG_DISTANCE = 10;
    
    if (deltaY > MIN_DRAG_DISTANCE && !touchDragState.isDragging) {
      setTouchDragState(prev => prev ? { ...prev, isDragging: true } : null);
    }
    
    if (touchDragState.isDragging) {
      setTouchDragState(prev => prev ? {
        ...prev,
        currentY: touch.clientY
      } : null);
      e.preventDefault();
      e.stopPropagation();
    }
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!isMobile || !touchDragState) return;
    
    // Only process drop if we were actually dragging
    if (touchDragState.isDragging) {
      const touch = e.changedTouches[0];
      
      // Use elementFromPoint to find the drop target
      const elementBelow = document.elementFromPoint(touch.clientX, touch.clientY);
      
      // Find the drop target card
      let dropIndex = touchDragState.index;
      if (elementBelow) {
        const cardElement = elementBelow.closest('[data-location-index]');
        if (cardElement) {
          const targetIndex = parseInt(cardElement.getAttribute('data-location-index') || String(touchDragState.index));
          dropIndex = targetIndex;
        }
      }
      
      // Perform the reorder if needed
      const sortedLocations = [...locations].sort((a, b) => (a.order || 0) - (b.order || 0));
      if (dropIndex !== touchDragState.index && dropIndex >= 0 && dropIndex < sortedLocations.length) {
        const newLocations = [...sortedLocations];
        const draggedLocation = newLocations[touchDragState.index];
        
        // Remove dragged item from original position
        newLocations.splice(touchDragState.index, 1);
        
        // Insert at new position
        newLocations.splice(dropIndex, 0, draggedLocation);
        
        // Update order values
        const updatedLocations = newLocations.map((location, index) => ({
          ...location,
          order: index + 1
        }));
        
        setLocations(updatedLocations);
      }
      
      e.preventDefault();
      e.stopPropagation();
    }
    
    setTouchDragState(null);
  };

  // Add location to itinerary
  const handleAddLocation = () => {
    setIsLocationPickerOpen(true);
  };

  // Handle location selection from picker
  const handleLocationSelected = async () => {
    try {
      // Refresh the itinerary data to get the updated locations
      const response = await RecommendationService.getItineraryById(parseInt(id));
   
      setItinerary(response.itinerary);
    
      setLocations(response.itinerary.locations);
      showToast.success("Location added successfully");
    } catch (error) {
      console.error("Error refreshing itinerary:", error);
      showToast.error("Failed to refresh itinerary");
    }
  };

  // Remove location from itinerary
  const handleRemoveLocation = async (locationId: number) => {
    try {
      setIsSaving(true);
      
      await RecommendationService.removeLocationFromItinerary(parseInt(id), locationId);
      

      // Update local state
      const response = await RecommendationService.getItineraryById(parseInt(id));
      setItinerary(response.itinerary);
      setIsSaving(false)
    
      setLocations(response.itinerary.locations);
      showToast.success("Location removed successfully");
    } catch (error) {
      console.error("Error refreshing itinerary:", error);
      showToast.error("Failed to refresh itinerary");
    }
  };

  // Save changes (reorder locations)
  const handleSaveChanges = async () => {
    try {
      setIsSaving(true);
      
      const locationOrders = locations.map((location, index) => ({
        itinerary_location_id: location.id,
        order: index + 1
      }));

      await RecommendationService.sortItineraryLocations(parseInt(id), locationOrders);
      showToast.success("Changes saved successfully");
      router.back();
    } catch (error) {
      console.error("Error saving changes:", error);
      showToast.error("Failed to save changes");
    } finally {
      setIsSaving(false);
    }
  };

 
  

  if (isLoading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
          <p className="text-gray-400">Loading itinerary...</p>
        </div>
      </div>
    );
  }

  if (!itinerary) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-400">Itinerary not found</p>
          <Link href="/my-itineraries" className="text-blue-400 hover:text-blue-300 mt-2 inline-block">
            Back to My Itineraries
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div>
      <NavBar />
    <div className="min-h-screen bg-black sm:px-22 px-0"
   
    >
      {/* Header */}
      <div className="px-5 pt-12 pb-2">
        <div className="flex items-center justify-between">
          <button
            onClick={() => router.back()}
            className="p-2 text-white hover:text-gray-300 transition-colors block md:hidden "
          >
            <ArrowBackIos className="h-5 w-5" />
          </button>
          
          <h1 className=" text-[22px] sm:text-[24px] font-semibold text-white  flex-1 capitalize">
             Edit Itinerary: {itinerary.name}
          </h1>
         
        </div>
      </div>

      {/* Description */}
      <div className="px-5 mb-6">
        <p className="text-[var(--kBodyTextColor)] text-sm leading-relaxed">
          Customize your trip your way. Drag and reorder locations to match your plan. 
          Remove any stops you don&apos;t need, it&apos;s all up to you.
        </p>
      </div>

      {/* Location List */}
      <div className="px-5 mb-6">
      <div className={!isMobile ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" : "space-y-4"}>

          {locations.length > 0 ? (
            locations
              .sort((a, b) => (a.order || 0) - (b.order || 0))
              .map((location) => {
                const sortedLocations = locations.sort((a, b) => (a.order || 0) - (b.order || 0));
                const actualIndex = sortedLocations.findIndex(loc => loc.id === location.id);
                return (
                  <DraggableLocationCard
                    key={location.id}
                    location={location}
                    index={actualIndex}
                    onRemove={() => handleRemoveLocation(parseInt(location.location.id))}
                    onDragStart={(e) => handleDragStart(e, actualIndex)}
                    onDragOver={handleDragOver}
                    onDrop={(e) => handleDrop(e, actualIndex)}
                    onDragEnd={handleDragEnd}
                    onTouchStart={(e) => handleTouchStart(e, actualIndex)}
                    onTouchMove={handleTouchMove}
                    onTouchEnd={handleTouchEnd}
                    isDragging={draggedItem?.id === location.id || (touchDragState?.itemId === location.id && touchDragState?.isDragging)}
                    isMobile={isMobile}
                    touchOffset={touchDragState?.itemId === location.id ? touchDragState.currentY - touchDragState.startY : 0}
                  />
                );
              })
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-400">No locations added to this itinerary yet</p>
            </div>
          )}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="px-5 pb-20 space-y-3">
        <button
          onClick={handleAddLocation}
          className="w-full border border-white text-white font-medium py-3 px-6 rounded-xl transition-colors hover:bg-white hover:text-black"
        >
          Add Location
        </button>
        
        <button
          onClick={handleSaveChanges}
          disabled={isSaving}
          className="w-full bg-[var(--kBlueColor)] hover:bg-teal-600 text-white font-medium py-3 px-6 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSaving ? "Saving..." : "Save Changes"}
        </button>
      </div>

      {/* Location Picker Modal */}
      <LocationPickerModal
        isOpen={isLocationPickerOpen}
        onClose={() => setIsLocationPickerOpen(false)}
        onSelectLocation={handleLocationSelected}
        itineraryId={parseInt(id)}
      />

      {/* Bottom Navigation */}
      <BottomBar />
    </div>
    <BottomBar />
    </div>
  );
}

// Draggable Location Card Component
interface DraggableLocationCardProps {
  location: ItineraryLocation;
  index: number;
  onRemove: () => void;
  onDragStart: (e: React.DragEvent) => void;
  onDragOver: (e: React.DragEvent) => void;
  onDrop: (e: React.DragEvent) => void;
  onDragEnd: () => void;
  onTouchStart: (e: React.TouchEvent) => void;
  onTouchMove: (e: React.TouchEvent) => void;
  onTouchEnd: (e: React.TouchEvent) => void;
  isDragging: boolean;
  isMobile: boolean;
  touchOffset: number;
}

function DraggableLocationCard({
  location,
  index,
  onRemove,
  onDragStart,
  onDragOver,
  onDrop,
  onDragEnd,
  onTouchStart,
  onTouchMove,
  onTouchEnd,
  isDragging,
  isMobile,
  touchOffset
}: DraggableLocationCardProps) {
  return (
    <div
      data-location-index={index}
      draggable={!isMobile}
      onDragStart={onDragStart}
      onDragOver={onDragOver}
      onDrop={onDrop}
      onDragEnd={onDragEnd}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
      style={isMobile && isDragging ? {
        transform: `translateY(${touchOffset}px)`,
        zIndex: 50,
        position: 'relative'
      } : undefined}
      className={`relative w-full bg-gray-800 rounded-xl overflow-hidden transition-all ${
        isMobile ? '' : 'cursor-move'
      } ${
        isDragging ? 'opacity-75 scale-95 shadow-2xl z-50' : 'hover:bg-gray-700'
      }`}
    >
      {/* Drag Handle - positioned on the left */}
      <div className={`grip-handle absolute left-2 top-1/2 -translate-y-1/2 z-30 flex items-center justify-center p-2 rounded-full bg-black/50 ${
        isMobile ? 'bg-blue-500/70 active:bg-blue-600' : 'hover:bg-black/70'
      } text-gray-300 hover:text-white transition ${
        isMobile ? 'pointer-events-auto' : 'pointer-events-none'
      }`}>
        <GripVertical className="h-5 w-5" />
      </div>

      {/* Delete button positioned on top-right */}
      <button
        onClick={onRemove}
        className="absolute top-2 right-2 z-20 flex items-center justify-center p-2 rounded-full bg-black/50 hover:bg-black/70 text-red-400 hover:text-red-300 transition"
      >
        <Trash2 className="h-5 w-5" />
      </button>

      {/* Location Number Badge */}
      <div className="absolute top-2 left-12 z-20 bg-blue-500 text-white text-xs px-2 py-1 rounded-full font-bold">
        Location {index + 1}
      </div>

      <Link
        key={location.location.id}
        href={`/location/${location.location.slug}`}
        className="block rounded-xl overflow-hidden pointer-events-none"
        aria-label={`View details for ${location.location.name}`}
        onClick={(e) => {
          if (isMobile && isDragging) {
            e.preventDefault();
          }
        }}
      >
        <LocationCard
          name={location.location.name}
          address={location.location.address}
          image={location.location.images[0]?.file}
          credits={location.location.images[0]?.metadata?.credit}
        />
      </Link>
    </div>
  );
}
