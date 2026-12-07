
import { ExploreLocation } from "@/types/location";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Heatmap, { Location } from "./location-map-new";
import LocationCard from "@/lib/components/common-components/location-card";
import { useAuth } from "@/lib/services/auth-hook";
import { useRouter } from "next/navigation";

interface ExploreMapPanelProps {
  locations: ExploreLocation[];
  selectedLocation: ExploreLocation | null;
  setSelectedLocation: (loc: ExploreLocation | null) => void;
  cardPosition: { x: number; y: number } | null;
  setCardPosition: (pos: { x: number; y: number } | null) => void;
  className?: string;
  onNavigateToLocation?: (lat: number, lng: number) => void;
  mapRef?: React.RefObject<{ navigateTo: (lat: number, lng: number) => void } | null>;
  userLocation?: { lat: number; lng: number } | null;
  showSingleLocationCard?: boolean;
  centerOnUserLocation?: boolean;
}

export default function ExploreMapPanel({
  locations,
  selectedLocation,
  setSelectedLocation,
  cardPosition: _cardPosition,
  setCardPosition,
  className = "",
  userLocation,
  mapRef,
  showSingleLocationCard = true,
  centerOnUserLocation = true,
}: ExploreMapPanelProps) {
  void _cardPosition;
  const [isFavorited, setIsFavorited] = useState(false);
  const [visibleLocations, setVisibleLocations] = useState<ExploreLocation[]>([]);
  const [markerSelectedLocationId, setMarkerSelectedLocationId] = useState<string | null>(null);
  const carouselRef = useRef<HTMLDivElement>(null);
  const { isAuthenticated } = useAuth();


  const router = useRouter();
  const handleSave = () => {
   setIsFavorited(!isFavorited);
    // Add your favorite/unfavorite API call here
  };

  const mapLocations = useMemo(
    () =>
      locations.map((loc) => ({
        id: loc.id,
        name: loc.name,
        address: loc.address,
        lat: Number(loc.latitude) || 0,
        lng: Number(loc.longitude) || 0,
        categoryIcon: `/map-icons/${loc.category.icon?.replace(/\.png$/i, ".svg")}`,
      })),
    [locations]
  );
  const handleVisibleLocationsChange = useCallback(
    (visible: Location[]) => {
      const mappedVisible = visible
        .map((visibleLocation) =>
          locations.find(
            (loc) => String(loc.id).trim() === String(visibleLocation.id).trim()
          )
        )
        .filter((loc): loc is ExploreLocation => Boolean(loc));
      setVisibleLocations(mappedVisible);
    },
    [locations]
  );
  const handleMarkerSelect = useCallback(
    (location: Location, position: { x: number; y: number }) => {
      const found = locations.find(
        (item) => String(item.id).trim() === String(location.id).trim()
      );
      if (found) {
        setMarkerSelectedLocationId(String(found.id).trim());
        setSelectedLocation(found);
        setCardPosition(position);
      } else {
        setMarkerSelectedLocationId(null);
        setSelectedLocation(null);
        setCardPosition(null);
      }
    },
    [locations, setCardPosition, setSelectedLocation]
  );
  const handleCloseCard = useCallback(() => {
    setMarkerSelectedLocationId(null);
    setSelectedLocation(null);
    setCardPosition(null);
  }, [setCardPosition, setSelectedLocation]);

  const hasMarkerSelectedLocation = Boolean(
    selectedLocation &&
      markerSelectedLocationId === String(selectedLocation.id).trim() &&
      locations.some(
        (location) =>
          String(location.id).trim() === markerSelectedLocationId
      )
  );
  const shouldShowLocationCards =
    (showSingleLocationCard && locations.length === 1) || hasMarkerSelectedLocation;

  const carouselLocations = useMemo(() => {
    if (showSingleLocationCard && locations.length === 1) return locations;
    if (!shouldShowLocationCards) return [];
    if (visibleLocations.length > 0) return visibleLocations;
    if (selectedLocation) return [selectedLocation];
    return [];
  }, [locations, showSingleLocationCard, shouldShowLocationCards, visibleLocations, selectedLocation]);

  useEffect(() => {
    if (!selectedLocation) return;
    const selectionIsCurrent = locations.some(
      (location) =>
        String(location.id).trim() === String(selectedLocation.id).trim()
    );
    if (!selectionIsCurrent) {
      setMarkerSelectedLocationId(null);
      setSelectedLocation(null);
      setCardPosition(null);
    }
  }, [locations, selectedLocation, setCardPosition, setSelectedLocation]);

  const getCombinedRating = (loc: ExploreLocation) => {
    const googleRating = Number(loc.google_rating ?? 0);
    const googleCount = googleRating === 0 ? 0 : 5; // fallback of 5 reviews when rating exists

    const appRating =
      Number((loc as unknown as { average_rating?: number })?.average_rating ?? 0) ||
      Number((loc as unknown as { averageRating?: number })?.averageRating ?? 0) ||
      0;
    const appCount =
      Number((loc as unknown as { total_reviews?: number })?.total_reviews ?? 0) ||
      Number((loc as unknown as { totalReview?: number })?.totalReview ?? 0) ||
      0;

    const totalReviews = googleCount + appCount;
    if (totalReviews === 0) {
      return { rating: 0, totalReviews: 0 };
    }

    const combined =
      (googleRating * googleCount + appRating * appCount) / totalReviews;

    return { rating: combined, totalReviews };
  };

  useEffect(() => {
    if (!selectedLocation || !carouselRef.current) return;
    const index = carouselLocations.findIndex(
      (loc) => String(loc.id).trim() === String(selectedLocation.id).trim()
    );
    if (index === -1) return;

    const card = carouselRef.current.children[index] as HTMLElement | undefined;
    if (card) {
      const cardLeft = card.offsetLeft;
      const cardWidth = card.clientWidth;
      const containerWidth = carouselRef.current.clientWidth;
      const scrollLeft = cardLeft - (containerWidth - cardWidth) / 2;
      carouselRef.current.scrollTo({
        left: scrollLeft,
        behavior: "smooth",
      });
    }
  }, [selectedLocation, carouselLocations]);

  return (
   <div
  className={`rounded-2xl overflow-hidden border border-white/10 bg-[#18181B] flex relative h-full min-h-0 ${className}`}
>
      <Heatmap 
        userLocation={userLocation}
        centerOnUserLocation={centerOnUserLocation}
        locations={mapLocations}
        center={
          (centerOnUserLocation ? userLocation : null) ??
          (selectedLocation
            ? {
                lat: Number(selectedLocation.latitude),
                lng: Number(selectedLocation.longitude),
              }
            : locations[0]
            ? {
                lat: Number(locations[0].latitude),
                lng: Number(locations[0].longitude),
              }
            : {
                lat: Number(25.281997503328135),
                lng: Number(51.5314921608459),
              })
        }
        mapRef={mapRef}
        onVisibleLocationsChange={handleVisibleLocationsChange}
        onMarkerSelectWithPosition={handleMarkerSelect}
      />
      
      {shouldShowLocationCards && carouselLocations.length > 0 && (
        <>
          <div className="map-bottom-carousel">
            <div className="carousel-container" ref={carouselRef}>
              {carouselLocations.map((location) => {
               
                return (
                  <button
                    key={location.id}
                    className={`carousel-card `}
                    onClick={() => setSelectedLocation(location)}
                  >
                    {/* <MapHoverCard2
                      name={location.name}
                      address={location.address}
                      images={location.images?.map((img) => img.file) || []}
                      photographerName={location.name || ""}
                      isFavorited={isFavorited}
                      onFavorite={handleFavorite}
                      onClose={handleCloseCard}
                    /> */}
                    {(() => {
                      const { rating, totalReviews } = getCombinedRating(location);
                      return (
                    <LocationCard
                name={location.name}
                address={location.address}
                          rating={rating}
                          totalReviews={totalReviews}
                image={location.images[0]?.file}
                credits={location.images[0]?.metadata?.credit}
                locationId={location.id}
                onSave={handleSave}
                showSaveButton={isAuthenticated}
                smallCard={true}
                onClose={handleCloseCard}
                onClick={() =>
                  router.push(`/location/${location.slug}?place_id=${location.google_places_id}`)
                }
              />
                      );
                    })()}
                  </button>
                );
              })}
            </div>
          </div>
          <style jsx>{`
            .map-bottom-carousel {
              position: fixed;
              left: 50%;
              bottom: 5vh;
              transform: translateX(-50%);
              width: 95vw;
              max-width: 1200px;
              z-index: 50;
              padding: 12px 0;
            }
            .carousel-container {
              display: flex;
              gap: 12px;
              overflow-x: auto;
              scroll-snap-type: x proximity;
              padding: 0 12px;
              -webkit-overflow-scrolling: touch;
            }
            .carousel-container::-webkit-scrollbar {
              height: 6px;
            }
            .carousel-container::-webkit-scrollbar-thumb {
              background: rgba(255, 255, 255, 0.2);
              border-radius: 999px;
            }
            .carousel-card {
              scroll-snap-align: center;
              min-width: 280px;
              max-width: 320px;
              border: 2px solid transparent;
              border-radius: 20px;
              transition: border-color 0.2s ease;
            }
            .carousel-card.active {
              border-color: #66fff4;
            }
            @media (min-width: 769px) {
              .map-bottom-carousel {
                position: absolute;
                bottom: 24px;
                width: 80%;
              }
              .carousel-card {
                min-width: 320px;
                max-width: 360px;
              }
            }
          `}</style>
        </>
      )}
     
    </div>
    
  );
}
