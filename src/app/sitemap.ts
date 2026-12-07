import { MetadataRoute } from 'next';
import envConsts from '@/lib/utils/constants/env';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = 'https://qap.qa';
  
  // Static routes
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1,
    },
    {
      url: `${baseUrl}/home`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/feed`,
      lastModified: new Date(),
      changeFrequency: 'hourly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/privacy-policy`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.3,
    },
    {
      url: `${baseUrl}/terms-and-conditions`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.3,
    },
  ];

  // Try to fetch locations for dynamic routes
  let locationRoutes: MetadataRoute.Sitemap = [];
  
  try {
    // Fetch popular locations (you may need to adjust this endpoint)
    const response = await fetch(
      `${envConsts.BASE_URL}v1/files/map-locations/?page_size=100`,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        // Cache for 24 hours
        next: { revalidate: 86400 },
      }
    );

    if (response.ok) {
      const data = await response.json();
      if (data.results && Array.isArray(data.results)) {
        locationRoutes = data.results.map((location: { slug: string; date_updated?: string }) => ({
          url: `${baseUrl}/location/${location.slug}`,
          lastModified: location.date_updated ? new Date(location.date_updated) : new Date(),
          changeFrequency: 'weekly' as const,
          priority: 0.7,
        }));
      }
    }
  } catch (error) {
    console.error('Error fetching locations for sitemap:', error);
    // Continue without location routes if fetch fails
  }

  return [...staticRoutes, ...locationRoutes];
}
