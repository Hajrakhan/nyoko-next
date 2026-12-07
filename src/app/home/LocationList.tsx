"use client";

import LocationCard from "@/lib/components/common-components/location-card";
import { ExploreLocation } from "@/types/location";
import { useRouter } from "next/navigation";

interface LocationListProps {
  locations: ExploreLocation[];
  className?: string;
}

export default function LocationList({
  locations,
  className = "",
}: LocationListProps) {
  console.log(locations)

  const router = useRouter();
  

 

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

  return (
    <>
      <div className={`grid grid-cols-1 md:grid-cols-3 gap-5 ${className}`}>
        {locations.map((loc) => (
          <div
            key={loc.id}
            className="relative group focus:outline-none focus-visible:ring-2 focus-visible:ring-green-500 rounded-2xl transition-shadow hover:shadow-xl"
          >
            {/* <Link
              href={`/location/${loc.slug}?place_id=${loc.google_places_id}`}
              className="block"
              aria-label={`View details for ${loc.name}`}
            > */}
              {(() => {
                const { rating, totalReviews } = getCombinedRating(loc);
                return (
              <LocationCard
                name={loc.name}
                    totalReviews={totalReviews}
                    rating={rating}
                address={loc.address}
                image={loc.images[0]?.file}
                credits={loc.images[0]?.metadata?.credit}
                locationId={loc.id}
                onSave={()=>{}}
                showSaveButton={false}
                onClick={() =>
                  router.push(`/location/${loc.slug}?place_id=${loc.google_places_id}`)
                }
              />
                );
              })()}
            {/* </Link> */}
          </div>
        ))}
      </div>

    
    </>
  );
}
