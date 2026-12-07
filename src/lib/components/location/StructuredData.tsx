"use client";

import { useEffect } from "react";
import { ExploreLocation } from "@/types/location";

interface StructuredDataProps {
  location: ExploreLocation;
  url: string;
}

export default function StructuredData({ location, url }: StructuredDataProps) {
  useEffect(() => {
    // Create structured data for Place/Location
    const structuredData = {
      "@context": "https://schema.org",
      "@type": "Place",
      name: location.name,
      description: location.description || `Visit ${location.name} in ${location.address}`,
      address: {
        "@type": "PostalAddress",
        streetAddress: location.address,
        addressCountry: "QA",
      },
      geo: location.latitude && location.longitude ? {
        "@type": "GeoCoordinates",
        latitude: Number(location.latitude),
        longitude: Number(location.longitude),
      } : undefined,
      image: location.images?.map(img => img.file) || [],
      url: url,
      ...(location.google_rating && {
        aggregateRating: {
          "@type": "AggregateRating",
          ratingValue: location.google_rating,
          reviewCount: location.total_reviews || 0,
          bestRating: "5",
          worstRating: "1",
        },
      }),
    };

    // Remove undefined fields
    const cleanedData = JSON.parse(JSON.stringify(structuredData));

    // Create or update script tag
    const scriptId = "location-structured-data";
    let script = document.getElementById(scriptId) as HTMLScriptElement;

    if (!script) {
      script = document.createElement("script");
      script.id = scriptId;
      script.type = "application/ld+json";
      document.head.appendChild(script);
    }

    script.textContent = JSON.stringify(cleanedData);

    // Cleanup on unmount
    return () => {
      const scriptToRemove = document.getElementById(scriptId);
      if (scriptToRemove) {
        scriptToRemove.remove();
      }
    };
  }, [location, url]);

  return null;
}
