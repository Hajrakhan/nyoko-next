import { Suspense } from "react";
import AddScreen from "./addScreen";

export default function Page() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <AddScreen />
    </Suspense>
  );
}
