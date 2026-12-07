import { Suspense } from "react";
import SavedLocationsScreenLoggedIn from "./recomeded-loggedin";

export default async function RecommendationPage() {
  
  return <Suspense fallback={<div>Loading...</div>}>
    <SavedLocationsScreenLoggedIn isWeb={true} />
  </Suspense>
}