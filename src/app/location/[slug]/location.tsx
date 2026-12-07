"use client";
import { useParams, useSearchParams } from "next/navigation";
import LocationMap from "@/lib/components/common-components/LocationMap";
import NavBar from "@/lib/components/navigation/desktop/navbar";
import Link from "next/link";
import { ExploreLocation, locationResponse } from "@/types/location";
import { EqualApproximately, Camera, Upload, CheckCircle, Flag, Bookmark, Navigation, ArrowLeft, Star } from "lucide-react";
import { useEffect, useState, useCallback } from "react";
import BottomBar from "@/lib/components/navigation/mobile/bottombar";
import { useRouter } from "next/navigation";
import FooterComponent from "@/lib/components/navigation/footer";
import { LocationOn } from "@mui/icons-material";
import Image from "next/image";
import ReviewSection from "@/lib/components/location/ReviewSection";
import envConsts from "@/lib/utils/constants/env";
import { useAuth } from "@/lib/services/auth-hook";
import { addViewToLocation, deleteLocationVisited, markLocationVisited } from "@/lib/services/location-service";
import { showToast } from "@/lib/utils/toast";
import ImageGallery from "@/lib/components/common-components/image-gallery";
import StructuredData from "@/lib/components/location/StructuredData";
import { useGeolocation } from "@/lib/hooks/useGeolocation";
import SaveToCollectionModal from "@/lib/components/common-components/save-to-collection-modal";
import { VideoPlayer } from "@/lib/components/album-grid/video-player";
import { ReviewService } from "@/lib/services/review-service";
import { LocationReview, LocationReviewSummary } from "@/lib/models/review";
import { ApiService } from "@/lib/utils/functions/api_manager";


function isFiniteLatLng(lat: number, lng: number): boolean {
  return (
    typeof lat === "number" &&
    typeof lng === "number" &&
    isFinite(lat) &&
    isFinite(lng)
  );
}

export default function LocationDetailPage() {
  const { slug } = useParams();
  const { isAuthenticated } = useAuth();

  const searchParams = useSearchParams();
  const google_places_id = searchParams.get("place_id") ?? "";
  const [location, setLocation] = useState<ExploreLocation | null>(null);
  const [isMobile, setIsMobile] = useState(false);
  const [isVisited, setIsVisited] = useState(false);
  const [isMarkingVisited, setIsMarkingVisited] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [isSaveModalOpen, setIsSaveModalOpen] = useState(false);
  const [distanceLabel, setDistanceLabel] = useState<string | null>(null);
  const [distanceError, setDistanceError] = useState<string | null>(null);
  const [isDistanceLoading, setIsDistanceLoading] = useState(false);
  const [selectedVideo, setSelectedVideo] = useState<{ url: string; title: string } | null>(null);
  const router = useRouter();
  
  // Review state - reviews are fetched and available for use throughout the component
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [reviews, setReviews] = useState<LocationReview[]>([]);
  const [reviewSummary, setReviewSummary] = useState<LocationReviewSummary | null>(null);
  const [isLoadingReviews, setIsLoadingReviews] = useState(false);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [reviewError, setReviewError] = useState<string | null>(null);
  
  // Reviews are now available for use: reviews, reviewSummary, isLoadingReviews, reviewError
  
  // Geolocation hook
  const { 
    latitude: userLat, 
    longitude: userLng, 
    getCurrentPosition,
    hasLocation 
  } = useGeolocation();
  



  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 768);
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);



  useEffect(() => {
    const fetchLocation = async () => {
      if (!slug) return;
      try {
        const queryString = google_places_id
          ? `?google_places_id=${google_places_id}`
          : "";
  const fetcher = isAuthenticated ? ApiService.fetchWithAuth : ApiService.fetchWithoutAuth;

        const location1 = await fetcher(
          `/files/map-locations/${slug}/${queryString}`,
          {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
            },
          }
        );

        if (!location1.ok) {
          throw new Error(`Failed to fetch location: ${location1.status}`);
        }
        const data: locationResponse = await location1.json();
        const loc = data.location;
        setLocation(loc);
        // Check if location has visited property
        setIsVisited((loc as ExploreLocation & { is_visited?: boolean; saved?: boolean }).is_visited || false);
        setIsSaved((loc as ExploreLocation & { is_saved?: boolean }).is_saved || false);
        addViewToLocation(Number(loc.id),isAuthenticated)
        // Calculate distance if location is available - will be done in useEffect
      } catch (error) {
        console.error("Error fetching location:", error);
        // You can add error state handling here if needed
      }
    };

    fetchLocation();
  }, [slug, google_places_id, isAuthenticated, router]);

  const calculateDistance = useCallback(async (destLat: number, destLng: number) => {
    setIsDistanceLoading(true);
    setDistanceError(null);
    setDistanceLabel(null);

    try {
      // Get user's current position
      if (!hasLocation) {
        getCurrentPosition();
        // Wait a bit for location to be fetched
        await new Promise(resolve => setTimeout(resolve, 1000));
      }

      if (userLat === null || userLng === null) {
        setDistanceError("Enable location");
        setIsDistanceLoading(false);
        return;
      }

      // Calculate distance using Haversine formula
      const R = 6371e3; // Earth's radius in meters
      const φ1 = (userLat * Math.PI) / 180;
      const φ2 = (destLat * Math.PI) / 180;
      const Δφ = ((destLat - userLat) * Math.PI) / 180;
      const Δλ = ((destLng - userLng) * Math.PI) / 180;

      const a =
        Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
        Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

      const distanceMeters = R * c;
      const formatted = formatDistance(distanceMeters);
      setDistanceLabel(formatted);
    } catch {
      setDistanceError("Distance unavailable");
    } finally {
      setIsDistanceLoading(false);
    }
  }, [userLat, userLng, hasLocation, getCurrentPosition]);

  // Calculate distance when location and user position are available
  useEffect(() => {
    if (location && isFiniteLatLng(Number(location.latitude), Number(location.longitude))) {
      if (hasLocation && userLat !== null && userLng !== null) {
        calculateDistance(Number(location.latitude), Number(location.longitude));
      } else {
        getCurrentPosition();
      }
    }
  }, [location, hasLocation, userLat, userLng, calculateDistance, getCurrentPosition]);

  // Fetch reviews when location is available
  const fetchReviews = useCallback(async () => {
    if (!location?.id) return;
    
    setIsLoadingReviews(true);
    setReviewError(null);
    
    try {
      const { reviews: fetchedReviews, summary } = await ReviewService.fetchAllReviews(
        location.id.toString(),
        location.google_places_id
      );
      
      setReviews(fetchedReviews);
      setReviewSummary(summary);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "An error occurred while fetching reviews";
      setReviewError(errorMessage);
      console.error("Error fetching reviews:", err);
    } finally {
      setIsLoadingReviews(false);
    }
  }, [location]);

  useEffect(() => {
    if (location?.id) {
      fetchReviews();
    }
  }, [location?.id, location?.google_places_id, fetchReviews]);

  const formatDistance = (meters: number): string => {
    if (meters >= 1000) {
      const km = meters / 1000;
      const precision = km >= 10 ? 0 : 1;
      return `${km.toFixed(precision)} km`;
    }
    return `${meters.toFixed(0)} m`;
  };


  const handleMarkLocationVisited = async () => 
    {
      console.log("kjhgfcghjikojhugyftdfgyhujihug")
    if (  isMarkingVisited || !location) return;


    if (!isAuthenticated) {
      const query = google_places_id ? `?place_id=${google_places_id}` : "";
                    const currentUrl = `/location/${slug}${query}`;
                    const redirectUrl = encodeURIComponent(currentUrl);
                    router.push(`/login?redirect=${redirectUrl}`);
      showToast.error("Please sign in to mark a place as visited");
      return;
    }

    setIsMarkingVisited(true);
    try 
    {
      let success = false;
      console.log("isvisteedddddd",isVisited)
      if(!isVisited){
       success = await markLocationVisited(location.id);
      }
      else{
       success = await deleteLocationVisited(location.id);
      }
      console.log("success.   dsdsds",success)
      if (success) {
        setIsVisited(isVisited ? false : true);
        setLocation({ ...location, is_visited: isVisited ? false : true } as ExploreLocation);
        if(!isVisited){
        showToast.success("Location marked as visited");
        }
        else{
        
        }
      } else {
        showToast.error("Unable to mark as visited. Try again.");
      }
    } catch {
      showToast.error("Unable to mark as visited. Try again.");
    } finally {
      setIsMarkingVisited(false);
    }
  };

  const handleSaveClick = () => {
    if (!isAuthenticated) {


        const query = google_places_id ? `?place_id=${google_places_id}` : "";
                      const currentUrl = `/location/${slug}${query}`;
                      const redirectUrl = encodeURIComponent(currentUrl);
                      router.push(`/login?redirect=${redirectUrl}`);
      showToast.error("Please sign in to save locations");
      return;
    }
    setIsSaveModalOpen(true);
  };

  const handleTakeMeThere = () => {
    if (!location) return;
    const googleUrl = `https://www.google.com/maps/search/?api=1&query=${location.latitude},${location.longitude}`;
    window.open(googleUrl, "_blank", "noopener,noreferrer");
  };

  const handleSubmitImages = () => {
    // Navigate to the submit images page
    router.push(`/location/${slug}/submit-images`);
  };

  

  if (!location) return <LocationDetailSkeleton isMobile={isMobile} />;
  console.log("location11111111",location)
  const currentUrl = `https://qap.qa/location/${slug}?place_id=${google_places_id ? `${google_places_id}` : '12'}`;

  return (
    <>
      <StructuredData location={location} url={currentUrl} />
      <NavBar />
      <div className="min-h-screen relative">
        {/* Sticky Floating Buttons - Mobile */}
        {isMobile && (
          <div className="fixed top-4 left-4 right-4 z-50 flex items-start justify-between pointer-events-none">
            {/* Back Button */}
            <button
              onClick={() => router.back()}
              className="pointer-events-auto w-10 h-10 rounded-full bg-black/60 backdrop-blur-sm flex items-center justify-center shadow-lg hover:bg-black/80 transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-white" />
            </button>

            {/* Action Buttons */}
             
              <div className="flex flex-col gap-2 pointer-events-auto items-end">
                <button
                  onClick={handleSaveClick}
                  className={`w-fit
                    px-3.5 py-2 rounded-full text-sm font-semibold flex items-center gap-1.5 transition-all
                     ${
                    isSaved
                      ? "bg-[var(--kBlueColor)]/90 text-white"
                      : "bg-black/55 text-white hover:bg-black/70"
                  }`}
                >
                  <Bookmark className={`w-4 h-4 ${isSaved ? "fill-current" : ""}`} />
                  {isSaved ? "Saved" : "Save"}
                </button>
                <button
                  onClick={handleMarkLocationVisited}
                  // disabled={isVisited || isMarkingVisited}
                  className={`w-fit px-3.5 py-2 rounded-full text-sm font-semibold flex items-center gap-1.5 transition-all ${
                    isVisited
                      ? "bg-[var(--kBlueColor)]/90 text-white"
                      : "bg-black/55 text-white hover:bg-black/70"
                  } ${isMarkingVisited ? "opacity-70" : ""}`}
                >
                  {isMarkingVisited ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      {isVisited ? (
                        <CheckCircle className="w-4 h-4" />
                      ) : (
                        <Flag className="w-4 h-4" />
                      )}
                      <span>{isVisited ? "Visited" : "Mark visited"}</span>
                    </>
                  )}
                </button>
                <button
                  onClick={handleTakeMeThere}
                  className="px-3.5 py-2 rounded-full text-sm font-semibold flex items-center gap-1.5 bg-black/55 text-white hover:bg-black/70 transition-all"
                >
                  <Navigation className="w-4 h-4" />
                  Take me there
                </button>
              </div>
                      </div>
        )}

        {/* Sticky Floating Buttons - Desktop */}
        {!isMobile  && (
          <div className="pt-20 fixed top-8 right-8 z-50 flex flex-col gap-3">
            <button
              onClick={handleSaveClick}
              className={`px-4 py-2 rounded-full text-sm font-semibold flex items-center gap-1.5 transition-all shadow-lg ${
                isSaved
                  ? "bg-[var(--kBlueColor)]/90 text-white"
                  : "bg-black/60 text-white hover:bg-black/80"
              }`}
            >
              <Bookmark className={`w-4 h-4 ${isSaved ? "fill-current" : ""}`} />
              {isSaved ? "Saved" : "Save to collection"}
            </button>
            <button
              onClick={handleMarkLocationVisited}
              className={`px-4 py-2 rounded-full text-sm font-semibold flex items-center gap-1.5 transition-all shadow-lg ${
                isVisited
                  ? "bg-[var(--kBlueColor)]/90 text-white"
                  : "bg-black/60 text-white hover:bg-black/80"
              } ${isMarkingVisited ? "opacity-70" : ""}`}
            >
              {isMarkingVisited ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  {isVisited ? (
                    <CheckCircle className="w-4 h-4" />
                  ) : (
                    <Flag className="w-4 h-4" />
                  )}
                  <span>{isVisited ? "Visited" : "Mark visited"}</span>
                </>
              )}
            </button>
            <button
              onClick={handleTakeMeThere}
              className="px-4 py-2 rounded-full text-sm font-semibold flex items-center gap-1.5 bg-black/60 text-white hover:bg-black/80 transition-all shadow-lg"
            >
              <Navigation className="w-4 h-4" />
              Take me there
            </button>
          </div>
        )}

        {/* Hero Section with Image Gallery */}
        <section className="relative">
          <div className="max-w-7xl mx-auto px-4 md:px-8 py-6">
            <div className="overflow-hidden rounded-3xl shadow-2xl">
              {location?.images?.length && location?.images?.length > 0 ? (
                <ImageGallery
                  images={location.images
                    .filter((img) => img.type != "video")
                    .map((img) => img.file)
                  }
                  files={location.images}
                  credits={location.images.map(
                    (img) => img.metadata?.credit || undefined
                  )}
                />
              ) : (
                <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-3xl p-12 text-center border border-white/10 shadow-xl">
                  <div className="max-w-md mx-auto">
                    <div className="w-20 h-20 mx-auto mb-6 bg-white/10 rounded-full flex items-center justify-center">
                      <EqualApproximately className="w-10 h-10 text-white/60" />
                    </div>
                    <h3 className="text-xl font-semibold text-white mb-2">No Images Available</h3>
                    <p className="text-gray-400">
                      Be the first to share photos of this beautiful location
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
       

        
        </section>

        {/* Main Content */}
        <div className="max-w-7xl mx-auto px-4 md:px-8 pb-8">
          {/* Metrics Summary */}
          <section className="py-4 md:py-6">
            <MetricsSummary
            location={location}
              distanceLabel={distanceLabel}
              distanceError={distanceError}
              isDistanceLoading={isDistanceLoading}
              onRetryDistance={() => {
                if (location) {
                  calculateDistance(Number(location.latitude), Number(location.longitude));
                }
              }}
              viewsCount={(location as ExploreLocation & { viewsCount?: number; views_count?: number })?.viewsCount || (location as ExploreLocation & { viewsCount?: number; views_count?: number })?.views_count || 0}
              isTablet={!isMobile}
              reviewSummary={reviewSummary}
              isLoadingReviews={isLoadingReviews}
            />
          </section>

          {/* Location Details Section */}
          <section className="py-1 md:py-2">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-8">
              {/* Main Details */}
              <div className="lg:col-span-2 space-y-4">
                <div className="space-y-2">
                  <h1 className={`${isMobile ? "text-2xl" : "text-3xl"} font-bold text-white leading-tight`}>
                    {location?.name}
                  </h1>
                  
                  <div className="flex items-start gap-1 text-[var(--kBodyTextColor)]/70">
                    <LocationOn className="w-5 h-5 text-red-400 mt-0.5 flex-shrink-0" />
                    <p className={`${isMobile ? "text-base" : "text-lg"} leading-relaxed`}>{location?.address}</p>
                  </div>
                </div>

                {location?.description && (
                  <div className=" rounded-xl p-6 border border-white/10">
                    <h2 className="text-lg font-semibold text-white mb-2">About This Location</h2>
                    <p className="text-[var(--kBodyTextColor)] leading-relaxed text-[16px]">
                      {location.description}
                    </p>
                  </div>
                )}

                {/* Reviews Section - Compact Version */}
                {location && (
                  <div className="rounded-xl sm:p-6 sm:border border-white/10">
                    <ReviewSection 
                      locationId={location.id} 
                      googlePlacesId={location.google_places_id}
                      isTablet={!isMobile}
                    />
                  </div>
                )}
              </div>

              {/* Location & Directions Sidebar */}
              <div className="lg:col-span-1">
                <div className="sticky top-8 space-y-6">
                  {/* Map & Directions Card */}
                  <div className="bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10 shadow-xl overflow-hidden">
                    <div className="p-4 border-b border-white/10">
                      <h3 className="text-lg font-semibold text-white">Location & Directions</h3>
                      <p className="text-gray-400 text-sm">Find your way to this location</p>
                    </div>
                    
                    {location &&
                      isFiniteLatLng(
                        Number(location.latitude),
                        Number(location.longitude)
                      ) && (
                        <div className="h-[300px] relative">
                          <LocationMap
                            locations={[
                              {
                                id: location.id,
                                name: location.name,
                                address: location.address,
                                lat: Number(location.latitude),
                                lng: Number(location.longitude),
                              },
                            ]}
                            center={{
                              lat: Number(location.latitude),
                              lng: Number(location.longitude),
                            }}
                            onMarkerSelectWithPosition={() => {}}
                          />
                          {/* Compact Map Overlay */}
                          <div className="absolute bottom-2 left-2 right-2 bg-black/90 backdrop-blur-sm rounded-xl p-3 border border-white/20">
                            <div className="flex items-center gap-2">
                              <LocationOn className="w-4 h-4 text-green-400 flex-shrink-0" />
                              <div className="flex-1 min-w-0">
                                <p className="text-white text-sm font-medium truncate">{location.name}</p>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                    
                    {location &&
                      !isFiniteLatLng(
                        Number(location.latitude),
                        Number(location.longitude)
                      ) && (
                        <div className="h-[300px] bg-gradient-to-br from-gray-800 to-gray-900 flex items-center justify-center">
                          <div className="text-center">
                            <EqualApproximately className="w-12 h-12 text-white/60 mx-auto mb-3" />
                            <p className="text-white font-medium mb-1">Location Unavailable</p>
                            <p className="text-gray-400 text-sm">Map coordinates not available</p>
                          </div>
                        </div>
                      )}
                    
                    {/* Directions Button */}
                    <div className="p-4">
                      <Link
                        href={`https://www.google.com/maps/search/?api=1&query=${location.latitude},${location.longitude}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full flex items-center justify-center gap-1 bg-[var(--kBlueColor)]  text-white font-semibold py-2 px-2 rounded-xl transition-all duration-200 shadow-lg hover:shadow-xl"
                      >
                        <LocationOn className="w-3 h-3" />
                        Get Directions
                      </Link>
                    </div>
                  </div>

                 
                </div>
              </div>
            </div>
          </section>

          {/* Images Gallery & Nearby Locations Section */}
          {location && (
            <section className="py-8 md:py-12">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-8">
                {/* Images Gallery - Left Side */}
                <div className="lg:col-span-2">
                  <div className="mb-8">
                    <h2 className="text-2xl md:text-3xl font-bold text-white mb-4">All Photos</h2>
                    <p className="text-gray-400">
                      Explore all the beautiful images captured at this location
                    </p>
                  </div>
                  
                  {location?.images?.length && location?.images?.length > 0 ? (
                    <ImageMasonryGrid images={location.images} />
                  ) : (
                    <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl p-12 text-center border border-white/10">
                      <div className="max-w-md mx-auto">
                        <div className="w-16 h-16 mx-auto mb-4 bg-white/10 rounded-full flex items-center justify-center">
                          <Camera className="w-8 h-8 text-white/60" />
                        </div>
                        <h3 className="text-lg font-semibold text-white mb-2">No Photos Yet</h3>
                        <p className="text-gray-400 mb-4">
                          Be the first to share photos of this location
                        </p>
                        <button
                          onClick={handleSubmitImages}
                          className="inline-flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition-colors"
                        >
                          <Upload className="w-4 h-4" />
                          Submit Photos
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Nearby Locations - Right Side */}
                <div className="lg:col-span-1">
                  <div className="sticky top-8">
                   
                   { 
                   ( String( location?.id).includes("google") )? <NearbyLocationsCompact 
                    lat={location.latitude?.toString()}
                    long={location.longitude?.toString()}
                    /> : <NearbyLocationsCompact id={location.id}
                    />
                  }
                  </div>
                </div>
              </div>
            </section>
          )}
        </div>
        
        {/* Mobile Bottom Actions */}
        {isMobile && (
          <>
         
            <BottomBar />
          </>
        )}
        
        <FooterComponent />
      </div>

      {/* Save to Collection Modal */}
      {location && (
      <SaveToCollectionModal
      onSaveLocation={(isSaved) => {
        console.log("Save callback:", isSaved);
        setIsSaved(isSaved);
        setLocation((prev) =>
          prev ? { ...prev, is_saved: isSaved } : prev
        );
        setIsSaveModalOpen(false);
      }}
      isOpen={isSaveModalOpen}
      onClose={() => setIsSaveModalOpen(false)}
      locationId={location.id}
      locationName={location.name}
    />
      )}

      {/* Video Player */}
      {selectedVideo && (
        <VideoPlayer
          videoUrl={selectedVideo.url}
          title={selectedVideo.title}
          onClose={() => setSelectedVideo(null)}
        />
      )}
    </>
  );
}

// Metrics Summary Component
interface MetricsSummaryProps {
  distanceLabel: string | null;
  distanceError: string | null;
  isDistanceLoading: boolean;
  onRetryDistance: () => void;
  viewsCount: number;
  isTablet: boolean;
  location:ExploreLocation;
  reviewSummary: LocationReviewSummary | null;
  isLoadingReviews: boolean;
}

function MetricsSummary({
  distanceLabel,
  location,
  distanceError,
  isDistanceLoading,
  onRetryDistance,
  viewsCount,
  isTablet,
  reviewSummary,
  isLoadingReviews,
}: MetricsSummaryProps) {
  const formatCount = (value: number): string => {
    if (value >= 1000000) {
      const formatted = value / 1000000;
      return `${formatted.toFixed(formatted >= 10 ? 0 : 1)}M`;
    }
    if (value >= 1000) {
      const formatted = value / 1000;
      return `${formatted.toFixed(formatted >= 10 ? 0 : 1)}K`;
    }
    return value % 1 === 0 ? value.toFixed(0) : value.toFixed(1);
  };

  return (
    <div className="w-full bg-[var(--kCardsColor)]/95 rounded-3xl p-4 md:p-6 border border-white/10 shadow-lg">
      <div className="flex gap-2 md:gap-3">
        {/* Reviews Metric */}
        <div className="flex-1 bg-white/5 rounded-2xl p-3 md:p-4 text-center">
          <div className="text-2xl md:text-3xl font-bold text-white mb-1">
            {isLoadingReviews ? (
              <div className="flex justify-center">
                <div className="w-6 h-6 border-2 border-amber-400 border-t-transparent rounded-full animate-spin" />
              </div>
            ) : (
              <div className="flex items-center justify-center gap-2">
                <Star size={isTablet ? 20 : 16} className="fill-amber-400 text-amber-400" />
                <span className={`font-bold text-white ${isTablet ? 'text-lg' : 'text-base'}`}>
                  {reviewSummary?.averageRating?.toFixed(1) || location.google_rating || "0.0"}
                </span>
                <span className={`text-[#D1D5DB] ${isTablet ? 'text-base' : 'text-sm'}`}>
                  ({reviewSummary?.totalReviews || location.total_reviews || 0})
                </span>
              </div>
            )}
          </div>
          <p className="text-xs md:text-sm font-semibold text-[var(--kBodyTextColor)]">Reviews</p>
        </div>

        {/* Distance Metric */}
        <div 
          className={`flex-1 bg-white/5 rounded-2xl p-3 md:p-4 text-center ${distanceError ? "cursor-pointer" : ""}`}
          onClick={distanceError ? onRetryDistance : undefined}
        >
          {isDistanceLoading ? (
            <div className="flex justify-center mb-1">
              <div className="w-6 h-6 md:w-8 md:h-8 border-2 border-[var(--kBodyTextColor)] border-t-transparent rounded-full animate-spin" />
            </div>
          ) : (
            <div className={`${isTablet ? "text-2xl md:text-3xl" : "text-xl md:text-2xl"} font-bold text-white mb-1`}>
              {distanceLabel || "--"}
            </div>
          )}
          {distanceError && (
            <p className={`${isTablet ? "text-lg md:text-xl" : "text-base md:text-lg"} font-bold text-white mb-1`}>
              {distanceError}
            </p>
          )}
          <p className="text-xs md:text-sm font-semibold text-[var(--kBodyTextColor)]">Distance</p>
        </div>

        {/* Views Metric */}
        <div className="flex-1 bg-white/5 rounded-2xl p-3 md:p-4 text-center">
          <div className={`${isTablet ? "text-2xl md:text-3xl" : "text-xl md:text-2xl"} font-bold text-white mb-1`}>
            {formatCount(viewsCount)}
          </div>
          <p className="text-xs md:text-sm font-semibold text-[var(--kBodyTextColor)]">Views</p>
        </div>
      </div>
    </div>
  );
}




// Image Masonry Grid Component
interface ImageData {
  file: string;
  metadata?: {
    credit?: string;
  };
}

function ImageMasonryGrid({ images }: { images: ImageData[] }) {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  return (
    <>
      <div className="columns-1 sm:columns-2 md:columns-3 gap-4 space-y-4">
        {images.map((image, index) => (
          <div
            key={index}
            className="relative break-inside-avoid group cursor-pointer rounded-xl overflow-hidden border border-white/10 bg-white/5 backdrop-blur-sm hover:border-green-500/30 transition-all duration-300"
            onClick={() => setSelectedImage(image.file)}
          >
            <Image
              src={image.file}
              alt={`Location photo ${index + 1}`}
              width={400}
              height={300}
              className="w-full h-auto object-cover transition-transform duration-500 group-hover:scale-105"
              loading="lazy"
            />
            
            {/* Credit overlay */}
            {image.metadata?.credit && (
              <div className="absolute bottom-2 left-2 bg-black/70 text-white px-2 py-1 rounded-lg text-xs font-medium backdrop-blur-sm flex items-center gap-1">
                <Camera className="w-3 h-3" />
                <span>{image.metadata.credit}</span>
              </div>
            )}
            
            {/* Hover overlay */}
            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-center justify-center backdrop-blur-sm">
              <div className="text-white text-center">
                <Camera className="w-8 h-8 mx-auto mb-2" />
                <p className="text-sm font-medium">View Image</p>
              </div>
            </div>
          </div>
        ))}
      </div>
      
      {/* Image Viewer Modal */}
      {selectedImage && (
        <div className="fixed inset-0 z-[100] bg-black/90 flex items-center justify-center p-4">
          <div className="relative max-w-7xl max-h-full">
            <button
              onClick={() => setSelectedImage(null)}
              className="absolute top-4 right-4 z-10 w-10 h-10 flex items-center justify-center rounded-full bg-black/50 text-white hover:bg-black/70 transition-all duration-200"
            >
              <EqualApproximately className="w-5 h-5 rotate-45" />
            </button>
            <Image
              src={selectedImage}
              alt="Full size image"
              width={1200}
              height={800}
              className="max-w-full max-h-full object-contain rounded-lg"
            />
          </div>
        </div>
      )}
    </>
  );
}

// Compact Nearby Locations Component
function NearbyLocationsCompact({ id ,lat,long}: { id?: string ,lat?: string,long?: string}) {
  const [nearby, setNearby] = useState<ExploreLocation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    const fetchNearby = async () => {
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams();
        if (lat && long) {
          params.append("latitude", lat);
          params.append("longitude", long);
        }
        if (id) {
          params.append("id", id);
        }
        const queryString = params.toString();
        const url = queryString
          ? `${envConsts.BASE_URL}v1/files/map-locations/nearby/?${queryString}`
          : `${envConsts.BASE_URL}v1/files/map-locations/nearby/`;
        const res = await fetch(url, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
        });

        // const res = await fetch(
        //   `/api/location/${id}/nearby`,

        //   {
        //     method: "GET",
        //     headers: {
        //       "Content-Type": "application/json",
        //     },
        //   }
        // );
        if (!res.ok) throw new Error("Failed to fetch nearby locations");
        const data: ExploreLocation[] = await res.json();
        if (isMounted) setNearby(data);
      } catch (err: unknown) {
        if (err instanceof Error) {
          setError(err.message);
        } else {
          setError("An unknown error occurred");
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    fetchNearby();
    return () => {
      isMounted = false;
    };
  }, [id, lat, long]);

  if (loading) {
    return (
      <div className="bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10 p-6">
        <div className="h-6 w-40 bg-gray-800 rounded-lg mb-4 animate-pulse" />
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="flex gap-3 animate-pulse">
              <div className="w-16 h-16 bg-gray-800 rounded-lg flex-shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="h-4 w-full bg-gray-800 rounded" />
                <div className="h-3 w-2/3 bg-gray-800 rounded" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10 p-6">
        <h3 className="text-lg font-semibold text-white mb-4">Nearby Locations</h3>
        <div className="text-red-400 text-sm">
          Error loading nearby locations: {error}
        </div>
      </div>
    );
  }

  if (!nearby.length) {
    return (
      <div className="bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10 p-6">
        <h3 className="text-lg font-semibold text-white mb-4">Nearby Locations</h3>
        <div className="text-gray-400 text-sm">
          No nearby locations found.
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10 p-6">
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-white mb-2">Nearby Locations</h3>
        <p className="text-gray-400 text-sm">Discover more amazing spots</p>
      </div>
      
      <div className="space-y-4">
        {nearby.slice(0, 6).map((loc: ExploreLocation) => (
          <Link
            key={loc.id}
            href={`/location/${loc.slug}`}
            className="block group focus:outline-none focus-visible:ring-2 focus-visible:ring-green-500 rounded-lg transition-all duration-300 hover:bg-white/5"
          >
            <div className="flex gap-3 p-2 rounded-lg">
              <div className="relative w-16 h-16 flex-shrink-0 rounded-lg overflow-hidden bg-gray-800">
                {loc.images?.[0]?.file ? (
                  <Image
                    src={loc.images[0].file}
                    alt={loc.name}
                    width={64}
                    height={64}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-gray-700 to-gray-800 flex items-center justify-center">
                    <Camera className="w-6 h-6 text-gray-500" />
                  </div>
                )}
              </div>
              
              <div className="flex-1 min-w-0">
                <h4 className="text-white font-medium text-sm mb-1 truncate group-hover:text-green-400 transition-colors">
                  {loc.name}
                </h4>
                <p className="text-gray-400 text-xs leading-relaxed line-clamp-2">
                  {loc.address}
                </p>
              </div>
            </div>
          </Link>
        ))}
      </div>
      
      {nearby.length > 6 && (
        <div className="mt-4 pt-4 border-t border-white/10">
          <p className="text-gray-400 text-xs text-center">
            +{nearby.length - 6} more locations nearby
          </p>
        </div>
      )}
    </div>
  );
}


function LocationDetailSkeleton({ isMobile = false }: { isMobile?: boolean }) {
  return (
    <>
      <NavBar />
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900">
        {/* Mobile Back Button Skeleton */}
        <div className="md:hidden px-4 pt-4">
          <div className="h-6 w-32 bg-gray-800 rounded animate-pulse" />
        </div>

        {/* Hero Section Skeleton */}
        <section className="relative">
          <div className="max-w-7xl mx-auto px-4 md:px-8 py-6">
            <div className="overflow-hidden rounded-3xl shadow-2xl">
              <div className="bg-gray-800 h-[300px] md:h-[500px] w-full animate-pulse" />
            </div>
          </div>
        </section>

        {/* Main Content */}
        <div className="max-w-7xl mx-auto px-4 md:px-8 pb-8">
          {/* Location Details Section Skeleton */}
          <section className="py-8 md:py-12">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12">
              {/* Main Details */}
              <div className="lg:col-span-2 space-y-6">
                <div className="space-y-4">
                  <div className="h-12 w-3/4 bg-gray-800 rounded-lg animate-pulse" />
                  <div className="h-6 w-full bg-gray-800 rounded-lg animate-pulse" />
                </div>
                <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
                  <div className="h-6 w-48 bg-gray-800 rounded-lg mb-4 animate-pulse" />
                  <div className="space-y-3">
                    <div className="h-4 w-full bg-gray-800 rounded animate-pulse" />
                    <div className="h-4 w-5/6 bg-gray-800 rounded animate-pulse" />
                    <div className="h-4 w-4/6 bg-gray-800 rounded animate-pulse" />
                  </div>
                </div>
                {/* Reviews Section Skeleton */}
                <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
                  <div className="h-6 w-32 bg-gray-800 rounded-lg mb-4 animate-pulse" />
                  <div className="space-y-4">
                    {Array.from({ length: 2 }).map((_, index) => (
                      <div key={index} className="flex gap-4 animate-pulse">
                        <div className="w-10 h-10 bg-gray-800 rounded-full" />
                        <div className="flex-1 space-y-2">
                          <div className="h-3 w-24 bg-gray-800 rounded" />
                          <div className="h-3 w-full bg-gray-800 rounded" />
                          <div className="h-3 w-2/3 bg-gray-800 rounded" />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Sidebar Skeleton */}
              <div className="lg:col-span-1">
                <div className="sticky top-8 space-y-6">
                  {/* Map & Directions Skeleton */}
                  <div className="bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10 shadow-xl overflow-hidden">
                    <div className="p-4 border-b border-white/10">
                      <div className="h-5 w-40 bg-gray-800 rounded mb-2 animate-pulse" />
                      <div className="h-3 w-32 bg-gray-800 rounded animate-pulse" />
                    </div>
                    <div className="h-[300px] bg-gray-800 animate-pulse" />
                    <div className="p-4">
                      <div className="h-12 w-full bg-gray-800 rounded-xl animate-pulse" />
                    </div>
                  </div>
                  
                  {/* Submit Images Skeleton */}
                  <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-4 border border-white/10">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-8 h-8 bg-gray-800 rounded-lg animate-pulse" />
                      <div className="space-y-1">
                        <div className="h-4 w-20 bg-gray-800 rounded animate-pulse" />
                        <div className="h-3 w-24 bg-gray-800 rounded animate-pulse" />
                      </div>
                    </div>
                    <div className="h-8 w-full bg-gray-800 rounded-lg animate-pulse" />
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Images Gallery & Nearby Locations Skeleton */}
          <section className="py-8 md:py-12">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-8">
              {/* Images Gallery Skeleton */}
              <div className="lg:col-span-2">
                <div className="mb-8">
                  <div className="h-8 w-48 bg-gray-800 rounded-lg mb-4 animate-pulse" />
                  <div className="h-4 w-96 bg-gray-800 rounded-lg animate-pulse" />
                </div>
                <div className="columns-1 sm:columns-2 md:columns-3 gap-4 space-y-4">
                  {Array.from({ length: 6 }).map((_, index) => (
                    <div
                      key={index}
                      className="relative break-inside-avoid bg-gray-800 rounded-xl animate-pulse"
                      style={{ height: `${Math.floor(Math.random() * 200) + 150}px` }}
                    />
                  ))}
                </div>
              </div>
              
              {/* Nearby Locations Skeleton */}
              <div className="lg:col-span-1">
                <div className="bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10 p-6">
                  <div className="h-6 w-40 bg-gray-800 rounded-lg mb-4 animate-pulse" />
                  <div className="space-y-4">
                    {Array.from({ length: 3 }).map((_, index) => (
                      <div key={index} className="flex gap-3 animate-pulse">
                        <div className="w-16 h-16 bg-gray-800 rounded-lg flex-shrink-0" />
                        <div className="flex-1 space-y-2">
                          <div className="h-4 w-full bg-gray-800 rounded" />
                          <div className="h-3 w-2/3 bg-gray-800 rounded" />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>
        
        {isMobile && <BottomBar />}
      </div>
    </>
  );
}
