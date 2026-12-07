import { Suspense } from "react";
import { Metadata } from "next";
import LocationDetailPage from "./location";
import envConsts from "@/lib/utils/constants/env";
import { locationResponse } from "@/types/location";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ place_id?: string }>;
};

export async function generateMetadata(
  { params, searchParams }: Props
): Promise<Metadata> {
  const { slug } = await params;
  const { place_id } = await searchParams;
  
  try {
    const queryString = place_id
      ? `?google_places_id=${place_id}`
      : "";
    
    const response = await fetch(
      `${envConsts.BASE_URL}v1/files/map-locations/${slug}/${queryString}`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
        // Cache for 1 hour
        next: { revalidate: 3600 },
      }
    );

    if (!response.ok) {
      return {
        title: "Location | QAP",
        description: "Discover amazing locations in Qatar",
      };
    }

    const data: locationResponse = await response.json();
    const location = data.location;
    
    const title = `${location.name} | QAP`;
    const description = location.description 
      ? `${location.description.substring(0, 155)}...`
      : `Discover ${location.name} in ${location.address}. Plan your visit with QAP - Qatar's Map App.`;
    
    const imageUrl = location.images?.[0]?.file || "/og-image.jpg";
    const url = `https://qap.qa/location/${slug}?${place_id ? `place_id=${place_id}` : 'place_id=12'}`;

    return {
      title,
      description,
      openGraph: {
        title,
        description,
        url,
        siteName: "QAP - Qatar's Map App",
        images: [
          {
            url: imageUrl,
            width: 1200,
            height: 630,
            alt: location.name,
          },
        ],
        locale: "en_US",
        type: "website",
      },
      twitter: {
        card: "summary_large_image",
        title,
        description,
        images: [imageUrl],
      },
      alternates: {
        canonical: url,
      },
    };
  } catch (error) {
    console.error("Error generating metadata:", error);
    return {
      title: "Location | QAP",
      description: "Discover amazing locations in Qatar",
    };
  }
}

export default async function LocationPage({  }: Props) {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <LocationDetailPage />
    </Suspense>
  );
} 