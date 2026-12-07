"use client";

import { useState, useEffect } from "react";
import { Plus, Star } from "lucide-react";
import Link from "next/link";
import NavBar from "@/lib/components/navigation/desktop/navbar";
import BottomBar from "@/lib/components/navigation/mobile/bottombar";
import { Itinerary } from "@/lib/models/itinerary";
import { RecommendationService } from "@/lib/services/recommendation-apis";
import { showToast } from "@/lib/utils/toast";
import { AuthTokenService } from "@/lib/services/auth_service";
import { useRouter } from "next/navigation";
import Image from 'next/image';

interface Props {
  isWeb?: boolean;
}

export default function MyItinerariesPage({ isWeb = false }: Props) {
  const router = useRouter();
  const [isMobile, setIsMobile] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [itineraries, setItineraries] = useState<Itinerary[]>([]);

  // Check if mobile on mount and resize
  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 768);
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Fetch itineraries on mount
  useEffect(() => {
    const fetchItineraries = async () => {
      try {
        // Check if user is authenticated
        const token = AuthTokenService.getToken();
        if (!token) {
          router.push("/auth/login");
          return;
        }

        // Fetch user's itineraries
        const response = await RecommendationService.getItinerary();
        setItineraries(response.itineraries || []);
      } catch (error) {
        console.error("Error fetching itineraries:", error);
        showToast.error("Failed to load itineraries");
      } finally {
        setIsLoading(false);
      }
    };

    fetchItineraries();
  }, [router]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
          <p className="text-[var(--kBlueColor)]">Loading itineraries...</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <NavBar />
    <div className="min-h-screen bg-black sm:px-22 px-0"
    >
      
      <div className="px-5 pt-8 pb-20">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-white">My Itineraries</h1>
        </div>

        {/* Itineraries List */}
        <div className={isWeb || !isMobile ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" : "space-y-4"}>
          {itineraries.length === 0 ? (
            <div className="text-center py-12 col-span-full">
              <div className="w-16 h-16 bg-[var(--kCardsColor)] rounded-full flex items-center justify-center mx-auto mb-4">
                <Star className="h-8 w-8 text-gray-400" />
              </div>
              <p className="text-gray-400 text-lg mb-2">No itineraries yet</p>
              <p className="text-gray-500 text-sm">
                Create your first itinerary to get started
              </p>
            </div>
          ) : (
            itineraries.map((itinerary, index) => (
              <ItineraryCard 
                key={itinerary.id} 
                itinerary={itinerary} 
                index={index + 1}
                isWeb={isWeb}
                isMobile={isMobile}
               
                
              />
            ))
          )}
        </div>
      </div>

      {/* Floating Action Buttons */}
      <div className="fixed bottom-20 right-5 z-50">
       
        
        {/* Main FAB (Plus button) */}
        <Link href="/create-itinerary">
          <button className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-lg hover:bg-gray-100 transition-colors">
            <Plus className="h-6 w-6 text-black" />
          </button>
        </Link>
      </div>

      {/* Bottom Navigation for Mobile */}
    </div>
    <BottomBar />

    </div>
  );
}

// Itinerary Card Component
interface ItineraryCardProps {
  itinerary: Itinerary;
  index: number;
  isWeb?: boolean;
  isMobile?: boolean;
}

function ItineraryCard({ itinerary, index, isWeb = false, isMobile = false,  }: ItineraryCardProps) {
  const router = useRouter();
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  const getBudgetLabel = (budget: string) => {
    switch (budget.toLowerCase()) {
      case 'low': return 'Budget Low';
      case 'medium': return 'Budget Mid';
      case 'high': return 'Budget High';
      default: return `Budget ${budget}`;
    }
  };



  const getDurationText = (duration: number) => {
    return `${duration} ${duration === 1 ? 'Hour' : 'Hours'}`;
  };

  // Calculate end date (assuming same day for now)
  const startDate = new Date(itinerary.date_created);
  const endDate = new Date(startDate);
  endDate.setDate(startDate.getDate() + 3); // 3 days later

  const isGridLayout = isWeb || !isMobile;

  const handleCardClick = (e: React.MouseEvent) => {
    // Don't navigate if delete button was clicked
    if ((e.target as HTMLElement).closest('.delete-button')) {
      return;
    }
    router.push(`/view-itinerary/${itinerary.id}`);
  };



  return (
    <div 
      onClick={handleCardClick}
      className={`bg-[var(--kCardsColor)] rounded-2xl  cursor-pointer hover:bg-gray-800 transition-colors relative ${
        isGridLayout 
          ? "flex flex-col space-y-4" 
          : "flex items-center space-x-4"
      } `}
    >
      {/* Delete Button */}
     
      {/* Image */}
      {itinerary.locations.length > 0 && itinerary.locations[0].location.images.length > 0 ? (
        <div className={`relative bg-[var(--kBodyTextColor)] rounded-xl overflow-hidden flex items-center justify-center ${
          isGridLayout 
            ? "w-full h-35" 
            : "w-1/3 h-24 flex-shrink-0"
        }`}>
          <Image
            src={itinerary.locations[0].location.images[0].file}
            alt={itinerary.locations[0].location.name}
            fill
            className="object-cover transition group-hover:brightness-100"
            sizes={isGridLayout ? "(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" : "(max-width: 12px) 4vw, 10vw"}
          />
        </div>
      ) : (
        <div className={`flex flex-col items-center justify-center text-gray-400 bg-[var(--darkGrey)] rounded-xl overflow-hidden ${
          isGridLayout 
            ? "w-full h-35" 
            : "w-1/3 h-24 flex-shrink-0"
        }`}>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-8 w-8 mb-2"
            fill="none"
            viewBox="0 0 24 24"
            stroke="var(--kTextColor)"
            strokeWidth={1.5}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M3 4a2 2 0 012-2h14a2 2 0 012 2v16a2 2 0 01-2 2H5a2 2 0 01-2-2V4zm16 14l-4-4-3 3-2-2-3 3"
            />
          </svg>
          <span className="text-[12px] text-[var(--kTextColor)]">No image</span>
        </div>
      )}

      {/* Content */}
      <div className="px-4 pb-4">
      <div className={isGridLayout ? "flex-1 " : "flex-1 min-w-0"}>
        <h3 className="text-white font-bold text-lg mb-1">
          Trip Number {index}
        </h3>
        <p className="text-[var(--kBodyTextColor)] text-[12px] mb-2">
          {itinerary.category_name} | {getDurationText(itinerary.duration)} | {getBudgetLabel(itinerary.budget)}
        </p>
        <div className="rounded-full px-3 inline-block border border-[var(--kBodyTextColor)] border-[0.5px]">
          <span className="text-[var(--kHeadingsAndLogosColor)] text-[11px]">
            {formatDate(itinerary.date_created)} - {formatDate(endDate.toISOString())}
          </span>
        </div>
      </div>
      </div>
    </div>
  );
}
