import type { Metadata } from "next";
import { Lato, Inter } from "next/font/google";
import "./globals.css";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import { Toaster } from "sonner";
import Script from "next/script";
import { GoogleAnalytics } from "@next/third-parties/google";
import envConsts from "@/lib/utils/constants/env";
import Providers from "./provider";
import FacebookPixel from "@/lib/utils/FacebookPixel";
const lato = Lato({
  variable: "--font-lato",
  weight: ["100", "400", "700", "900"],
  subsets: ["latin"],
});

const inter = Inter({
  variable: "--font-inter",
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "QAP - Qatar's Map App",
  description:
    "Create personalized itineraries in minutes—whether you’re traveling, exploring a city, or organizing your day. QAP helps you plan smarter with tailored suggestions, clear schedules, and effortless organization. Turn ideas into perfectly planned experiences.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  // Watch the number of active toasts and control the backdrop

  return (
    <html lang="en">
      <head>
        <link rel="icon" type="image/jpeg" href="/favicon.jpg" />

        <Script
          src={`https://maps.googleapis.com/maps/api/js?key=${envConsts.GOOGLE_MAP_API_KEY}&libraries=places&language=en&components=country:qa`}
          strategy="afterInteractive"
        />
        <Script
          src="https://accounts.google.com/gsi/client"
          strategy="afterInteractive"
        />
        <Script
          id="zipy-conditional"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              if (window.location.hostname !== 'qap.qa') {
                const zipyScript = document.createElement('script');
                zipyScript.src = 'https://cdn.zipy.ai/sdk/v1.0/zipy.min.umd.js';
                zipyScript.crossOrigin = 'anonymous';
                zipyScript.onload = function() {
                  window.zipy && window.zipy.init('c5dc906e');
                };
                document.head.appendChild(zipyScript);
              }
            `,
          }}
        />
       
        <GoogleAnalytics gaId="G-1G39K8KC9J" />
      </head>
      <body className={`${inter.variable} ${lato.variable} antialiased`}>
        <FacebookPixel />
        <Providers>{children}</Providers>
        <Toaster
          position="top-right"
          theme="dark"
          className="!z-[99999]"
          toastOptions={{
            style: {
              background: "black",
              border: "1px solid rgba(255,255,255,0.1)",
              color: "white",
            },
          }}
        />
      </body>
    </html>
  );
}
