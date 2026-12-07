"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/lib/services/auth-hook";
import RecommendationScreenLoggedIn from "./itinary-list";
import CreateItineraryPage from "./create-itinerary";

interface Props {
  isWeb?: boolean;
}

export default function RecommendationScreen({ isWeb = false }: Props) {
  const { isAuthenticated } = useAuth();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Small delay to ensure auth state is properly initialized
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 100);

    return () => clearTimeout(timer);
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-400">Loading...</p>
        </div>
      </div>
    );
  }

  return isAuthenticated ? (
    <RecommendationScreenLoggedIn isWeb={isWeb} />
  ) : (
    <CreateItineraryPage  />
  );
}
