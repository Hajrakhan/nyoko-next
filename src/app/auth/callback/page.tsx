import { Suspense } from "react";
import AuthCallback from "./callback";

export default async function PackagePage() {
  return (
    <>
     
      <div className="">
        <Suspense fallback={<div>Loading...</div>}>
          <AuthCallback  />
        </Suspense>
      </div>
    </>
  );
}
