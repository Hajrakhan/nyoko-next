"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { MapPin, User, ChevronRight } from "lucide-react";
import NavBar from "@/lib/components/navigation/desktop/navbar";
import BottomBar from "@/lib/components/navigation/mobile/bottombar";
import SettingsDrawer from "./settings-drawer";
import { ApiService } from "@/lib/utils/functions/api_manager";
import { UserService } from "@/lib/services/user-apis";
import { ProfileModel } from "@/lib/models/profile-model";
import { MySubmissionsModel } from "@/lib/models/my-submissions";
import { getVisitedLocations } from "@/lib/services/location-service";
import { VisitedLocationModel } from "@/lib/models/visited-location";
import { ExploreLocation } from "@/types/location";
import LocationList from "@/app/home/LocationList";
import { AlbumGrid } from "@/lib/components/album-grid";
import React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { HomeTab } from "../home/HomeTabs";
import { VisitedLocationsTab } from "./visited-locations-tab";
import { encodeIds } from "@/lib/utils/functions/encryption";
import { useGeolocation } from "@/lib/hooks/useGeolocation";
import { showToast } from "@/lib/utils/toast";



function parseHomeTab(value: string | null): HomeTab {
  if (value === "list") return "list";
  return value === "upload" || value === "explore" ? "explore" : "map";
}
export default function UserProfile() {
  const [mySubmissions, setMySubmissions] = useState<MySubmissionsModel | null>(null);
  // const [myShoots, setMyShoots] = useState<MyShootsModel | null>(null);
  const [profile, setProfile] = useState<ProfileModel | null>(null);
  const router = useRouter();
  const [visitedLocations, setVisitedLocations] = useState<VisitedLocationModel[]>([]);
  const [isVisitedLoading, setIsVisitedLoading] = useState(false);
  const [visitedError, setVisitedError] = useState<string | null>(null);
  const searchParams = useSearchParams();
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
    const mapRef = React.useRef<{ navigateTo: (lat: number, lng: number) => void } | null>(null);
    
  
  const { 
    latitude, 
    longitude, 
    error: locationError, 
    getCurrentPosition, 
  } = useGeolocation();

      useEffect(() => {
        getCurrentPosition();
      }, [getCurrentPosition]);
  const [activeTab, setActiveTab] = useState<HomeTab>(() => parseHomeTab(searchParams.get("tab")));
    const [pendingUserCenter, setPendingUserCenter] = useState(false);
    useEffect(() => {
      if (locationError) {
        showToast.error(`Location error: ${locationError}`);
      }
    }, [locationError]);

  const visitedLocationList = useMemo(() => {
    const deduped = new Map<string, ExploreLocation>();
    visitedLocations.forEach((entry) => {
      if (!entry?.location) return;
      deduped.set(String(entry.location.id), entry.location);
    });
    return Array.from(deduped.values());
  }, [visitedLocations]);

  const fetchVisitedData = useCallback(async () => {
    setIsVisitedLoading(true);
    try {
      const data = await getVisitedLocations();
      setVisitedLocations(data);
      setVisitedError(null);
    } catch (error) {
      console.error("Failed to fetch visited locations:", error);
      setVisitedError("Unable to load visited locations right now.");
    } finally {
      setIsVisitedLoading(false);
    }
  }, []);

  useEffect(() => {
    const fetchProfile = async () => {
      const profile = await UserService.getProfile();
      setProfile(profile);
    };
    fetchProfile();

  }, []);
  const handleTabChange = useCallback((tab: HomeTab) => {
    setActiveTab(tab);

    // router.replace(`/explore?tab=${tab}`, { scroll: false });
  }, [router]);
  useEffect(() => {
    if (latitude !== null && longitude !== null) {
      setUserLocation({
        lat: latitude,
        lng: longitude,
      });
      console.log("ksjhgvfcgvhbjkljhbgvfcgvyj",latitude, longitude,userLocation);
    }
  }, [latitude, longitude]);

   useEffect(() => {
      if (latitude !== null && longitude !== null) {
        setUserLocation({ lat: latitude, lng: longitude });
  
        if (pendingUserCenter) {
          if (mapRef.current) {
            mapRef.current.navigateTo(latitude, longitude);
          }
  
         
          setPendingUserCenter(false);
        }
      }
    }, [latitude, longitude, pendingUserCenter]);
  const fetchSubmissions = useCallback(async () => {
    try {
      const location = await ApiService.fetchWithAuth(
        "/files/map-location-image-submission/my-submissions/",
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      const data: MySubmissionsModel = await location.json();
      setMySubmissions(data);
    } catch (error) {
      console.error("Failed to fetch submissions:", error);
    }
  }, []);

  useEffect(() => {
    fetchSubmissions();
  }, [fetchSubmissions]);

  const handleDeleteSubmission = useCallback((albumId: number) => {
    // Remove the deleted item from the local state
    setMySubmissions(prev => {
      if (!prev) return null;
      return {
        ...prev,
        submissions: prev.submissions?.filter(submission => submission.id !== albumId) ?? []
      };
    });
    // Optionally refresh the list from server
    // fetchSubmissions();
  }, []);

  useEffect(() => {
    fetchVisitedData();
  }, [fetchVisitedData]);

  return (
    <div>
      <NavBar />
      <div className="min-h-screen bg-black text-white sm:px-[8%] py-6 px-4 mb-1">
        {/* Header */}
        <div className="flex items-center justify-between mb-6 md:hidden px-1">
          {/* Logo */}
          <Image
            src="/app-icons/qap_icon.png"
            alt="App Logo"
            width={72}
            height={36}
            className="object-contain"
          />

          {/* Right side */}
         <div className="flex items-center gap-3">
  {/* Settings */}
 

  {/* Profile */}
  <button
    type="button"
    onClick={() => router.push(`/user-profile/profile/${encodeIds("1")}`)}
    className="
      w-9 h-9
      rounded-full
      overflow-hidden
      bg-gray-100
      border border-white/80
      shadow-sm
      hover:shadow-md
      transition-all
      duration-200
    "
    aria-label="Profile"
  >
    {profile?.profile_photo ? (
      <Image
        src={profile.profile_photo}
        alt="Profile"
        width={44}
        height={44}
        className="w-full h-full object-cover"
      />

    ) : (
      <div className="w-full h-full flex items-center justify-center">
        <User className="h-5 w-5 text-gray-500" />
      </div>
    )}

  </button>
   {profile && <SettingsDrawer profile={profile} />}
</div>
        </div>

        <div className="h-[calc(100dvh-64px-60px)] w-full px-1 sm:px-6 overflow-hidden">

          <div className="h-full flex flex-col pt-1">
            {/* Add action */}
            <div className="mb-3 flex shrink-0 justify-end md-hidden">
              <button
                type="button"
                aria-label="Add an image or location"
                title="Add an image or location"
                onClick={() => router.push("/my-submissions/")}
                className="flex px-3 py-1 items-center justify-center rounded-xl border border-white/20 bg-[var(--kCardsColor)] text-white transition-colors hover:bg-white/10"
              >

                <div className="text-[12px]">My Submissions </div><ChevronRight className="ml-1 w-4 h-4" />
              </button>
            </div>
            {/* MAIN CONTENT */}
            <div className="flex-1 min-h-0 w-full max-w-[1600px] mx-auto">

              {activeTab === "map" ? (
                <div className="relative h-full">
                  <VisitedLocationsTab
                    locations={visitedLocationList}
                    isLoading={isVisitedLoading}
                    error={visitedError}
                    onRetry={fetchVisitedData}
                    userLocation={userLocation}
                    mapRef={mapRef}
                  />
                  {!isVisitedLoading && !visitedError && visitedLocationList.length > 0 && (
                    <button
                      type="button"
                      onClick={() => handleTabChange("list")}
                      className="absolute md:hidden left-4 top-4 z-20 rounded-xl border border-white/15 bg-black/75 px-4 py-2 text-sm font-medium text-white shadow-lg backdrop-blur transition hover:bg-black"
                    >
                      View list
                    </button>
                  )}
                </div>

              ) : activeTab === "list" ? (
                <div className="relative h-full overflow-y-auto pb-24">
                  <button
                    type="button"
                    onClick={() => handleTabChange("map")}
                    className="mb-3 rounded-xl border border-white/20 bg-[var(--kCardsColor)] px-4 py-2 text-sm text-white transition hover:bg-white/10"
                  >
                    View map
                  </button>
                  {visitedLocationList.length == 0 ? (
                    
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
    
                  ) : (
                    <LocationList
                      locations={visitedLocationList}
                      className="pt-2"
                    />
                  )}
                </div>

              ) : (
                <div className="h-full overflow-y-auto pb-24">
                 <AlbumGrid 
            albums={mySubmissions?.submissions ?? []} 
            onDelete={handleDeleteSubmission}
          />

                </div>
              )}

            </div>


          </div>
        </div>
      </div>
      <BottomBar />
    </div>
  );
}
