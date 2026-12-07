import NavBar from "@/lib/components/navigation/desktop/navbar";
import BottomBar from "@/lib/components/navigation/mobile/bottombar";
import React, { Suspense } from "react";
import AppBarWithNotification from "@/lib/components/navigation/appbarwithnotification";
import MapViewPage from "../home/map-view";
export default function Page() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center text-white">
          Loading...
        </div>
      }
    >
      <NavBar/>
      <AppBarWithNotification/>
      <div className="min-h-screen bg-[var(--kBackgroundColor)] mb-8 sm:px-[8%] pt-8">
      <MapViewPage />
        
      </div>
      <BottomBar/>
    </Suspense>
  );
}
