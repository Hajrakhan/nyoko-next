"use client";

import { useCallback, useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import NavBar from "@/lib/components/navigation/desktop/navbar";
import BottomBar from "@/lib/components/navigation/mobile/bottombar";
import { AlbumGrid } from "@/lib/components/album-grid";
import { MySubmissionsModel } from "@/lib/models/my-submissions";
import { ApiService } from "@/lib/utils/functions/api_manager";

export default function UploadPhotoPage() {
  const router = useRouter();
  const [submissions, setSubmissions] = useState<MySubmissionsModel | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSubmissions = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await ApiService.fetchWithAuth(
        "/files/map-location-image-submission/my-submissions/",
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      if (!response.ok) {
        throw new Error("Unable to load your uploads.");
      }

      const data: MySubmissionsModel = await response.json();
      setSubmissions(data);
    } catch (fetchError) {
      console.error("Failed to fetch submissions:", fetchError);
      setError("Unable to load your uploads right now.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchSubmissions();
  }, [fetchSubmissions]);

  const handleDeleteSubmission = useCallback((albumId: number) => {
    setSubmissions((previous) => {
      if (!previous) return null;
      return {
        ...previous,
        submissions: previous.submissions?.filter(
          (submission) => submission.id !== albumId
        ) ?? [],
      };
    });
  }, []);

  return (
    <div>
      <NavBar />
      <main className="min-h-screen bg-black px-4 py-6 text-white sm:px-[8%]">
        <div className="mb-6 flex items-center gap-3">
          <button
            type="button"
            onClick={() => router.push("/user-profile")}
            aria-label="Back to profile"
          >
            <ArrowLeft className="h-4 w-4" />
           
          </button>
          <h1 className="text-lg font-semibold">My Submissions</h1>
        </div>

        {isLoading ? (
          <div className="py-16 text-center text-sm text-gray-400">
            Loading your uploads...
          </div>
        ) : error ? (
          <div className="flex flex-col items-center gap-3 py-16 text-center">
            <p className="text-sm text-red-400">{error}</p>
            <button
              type="button"
              onClick={() => void fetchSubmissions()}
              className="rounded-lg border border-white/20 px-4 py-2 text-sm transition hover:bg-white/10"
            >
              Try again
            </button>
          </div>
        ) : (
          <AlbumGrid
            albums={submissions?.submissions ?? []}
            onDelete={handleDeleteSubmission}
          />
        )}
      </main>
      <BottomBar />
    </div>
  );
}
