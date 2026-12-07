import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/api/',
          '/auth/',
          '/account/',
          '/user-profile/',
          '/my-itineraries/',
          '/saved-locations/',
          '/create-itinerary/',
          '/edit-itinerary/',
          '/view-proposal/',
          '/add-photo/',
          '/feedback/',
          '/send-invite/',
          '/get-in-touch/',
        ],
      },
      {
        userAgent: 'Googlebot',
        allow: '/',
        disallow: [
          '/api/',
          '/auth/',
          '/account/',
          '/user-profile/',
          '/my-itineraries/',
          '/saved-locations/',
          '/create-itinerary/',
          '/edit-itinerary/',
          '/add-photo/',
          '/feedback/',
          '/send-invite/',
          '/get-in-touch/',
        ],
      },
    ],
    sitemap: 'https://qap.qa/sitemap.xml',
  };
}
