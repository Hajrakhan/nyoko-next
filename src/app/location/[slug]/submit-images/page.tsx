"use client";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Upload, X, CheckCircle, AlertCircle, Camera } from "lucide-react";
import { showToast } from "@/lib/utils/toast";
import { AuthTokenService } from "@/lib/services/auth_service";
import { getLocationBySlug } from "@/lib/services/location-service";
import { ExploreLocation } from "@/types/location";
import NavBar from "@/lib/components/navigation/desktop/navbar";
import BottomBar from "@/lib/components/navigation/mobile/bottombar";
import envConsts from "@/lib/utils/constants/env";
import { useAuth } from "@/lib/services/auth-hook";

export interface UploadQueueItem {
  id: string;
  file: File;
  status: "pending" | "uploading" | "success" | "error";
  progress: number;
  error?: string;
}

export default function SubmitImagesPage() {
  const params = useParams();
  const router = useRouter();
  const slug = params.slug as string;

  const [location, setLocation] = useState<ExploreLocation | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [uploadQueue, setUploadQueue] = useState<UploadQueueItem[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const {isAuthenticated,}=useAuth();

  useEffect(() => {
    

    const fetchLocation = async () => {
      try {
        console.log("isAuthenticated", isAuthenticated);
    console.log("isAuthenticated", isAuthenticated);
    console.log("isAuthenticated", isAuthenticated);
    console.log("isAuthenticated", isAuthenticated);
        const locationData = await getLocationBySlug(slug,isAuthenticated);
        setLocation(locationData);
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
      } catch (error) {
        showToast.error("Failed to load location");
        router.push("/home");
      } finally {
        setIsLoading(false);
      }
    };
    

    fetchLocation();
  }, [slug, router,isAuthenticated]);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);

    const newItems: UploadQueueItem[] = files.map((file) => ({
      id: Math.random().toString(36).substr(2, 9),
      file,
      status: "pending",
      progress: 0,
    }));

    setUploadQueue((prev) => [...prev, ...newItems]);
  };

  const removeFromQueue = (id: string) => {
    setUploadQueue((prev) => prev.filter((item) => item.id !== id));
  };

  const uploadFile = async (
    item: UploadQueueItem
  ): Promise<{ file_id: string }> => {
    const formData = new FormData();
    formData.append("file", item.file);

    const response = await fetch(`${envConsts.BASE_URL}v1/files/upload-file/`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${AuthTokenService.getToken()}`,
      },
      body: formData,
    });

    if (!response.ok) {
      throw new Error("Failed to upload file");
    }

    const data = await response.json();
    return { file_id: data.id };
  };

  const submitToLocation = async (fileId: string) => {
    const response = await fetch(
      `${envConsts.BASE_URL}v1/files/map-location-image-submission/upload/`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${AuthTokenService.getToken()}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          file_id: fileId,
          location_id: location?.id,
        }),
      }
    );

    if (!response.ok) {
      throw new Error("Failed to submit image to location");
    }

    return response.json();
  };

  const processUploadQueue = async () => {
    if (uploadQueue.length === 0 || isUploading) return;

    setIsUploading(true);
    const pendingItems = uploadQueue.filter(
      (item) => item.status === "pending"
    );

    for (const item of pendingItems) {
      try {
        // Update status to uploading
        setUploadQueue((prev) =>
          prev.map((qItem) =>
            qItem.id === item.id
              ? { ...qItem, status: "uploading", progress: 0 }
              : qItem
          )
        );

        // Upload file first
        const { file_id } = await uploadFile(item);

        // Update progress
        setUploadQueue((prev) =>
          prev.map((qItem) =>
            qItem.id === item.id ? { ...qItem, progress: 50 } : qItem
          )
        );

        // Submit to location
        await submitToLocation(file_id);

        // Mark as success
        setUploadQueue((prev) =>
          prev.map((qItem) =>
            qItem.id === item.id
              ? { ...qItem, status: "success", progress: 100 }
              : qItem
          )
        );
      } catch (error) {
        console.error("Upload error:", error);
        setUploadQueue((prev) =>
          prev.map((qItem) =>
            qItem.id === item.id
              ? {
                  ...qItem,
                  status: "error",
                  error:
                    error instanceof Error ? error.message : "Upload failed",
                }
              : qItem
          )
        );
      }
    }

    setIsUploading(false);
  };

  useEffect(() => {
    if (uploadQueue.length > 0 && !isUploading) {
      processUploadQueue();
    }
  }, [uploadQueue, isUploading]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0A0A0A] text-white flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-green-500"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white" 
    style={{ fontFamily: 'var(--font-lato)' }}
    >
      <NavBar />

      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-4">
          <button
            onClick={() => router.back()}
            className="text-sm text-[#D1D5DB] hover:text-white font-medium mb-4 inline-block"
          >
            &lt; Back to {location?.name}
          </button>

          <h1 className="text-3xl font-bold mb-2">Submit Images</h1>
          <p className="text-[#D1D5DB] mb-4">
            Share your photos from{" "}
            <span className="text-[var(--kBlueColor)] font-semibold">
              {location?.name}
            </span>
          </p>

          <div className="bg-blue-900/20 border border-blue-500/30 rounded-lg p-4 mb-6">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-blue-400 mt-0.5 flex-shrink-0" />
              <div className="text-sm">
                <p className="font-semibold text-blue-300 mb-1">
                  Important Notice
                </p>
                <p className="text-blue-200">
                  All submitted images will be reviewed by our team before being
                  displayed on the map. This process typically takes 24-48
                  hours. We appreciate your patience!
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Upload Section */}
        <div className="bg-[#1A1A1A] rounded-2xl p-6 border border-white/10 mb-6">
          <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 bg-[var(--kBlueColor)]/20 rounded-lg flex items-center justify-center">
                        <Camera className="w-5 h-5 text-[var(--kBlueColor)]" />
                      </div>
            <h2 className="text-xl font-semibold">Select Images</h2>
          </div>

          <div className="border-2 border-dashed border-white/20 rounded-lg p-8 text-center hover:border-green-500/50 transition-colors">
            <input
              type="file"
              multiple
              accept="image/*"
              onChange={handleFileSelect}
              className="hidden"
              id="file-upload"
              disabled={isUploading}
            />
            <label
              htmlFor="file-upload"
              className="cursor-pointer flex flex-col items-center gap-4"
            >
              <Upload className="w-12 h-12 text-white/60" />
              <div>
                <p className="text-lg font-medium mb-2">
                  {isUploading ? "Uploading..." : "Click to select images"}
                </p>
                <p className="text-sm text-[#D1D5DB]">
                  Supported formats: JPG, PNG, WebP (Max 10MB per image)
                </p>
              </div>
            </label>
          </div>
        </div>

        {/* Upload Queue */}
        {uploadQueue.length > 0 && (
          <div className="bg-[#1A1A1A] rounded-2xl p-6 border border-white/10">
            <h3 className="text-lg font-semibold mb-4">Upload Queue</h3>
            <div className="space-y-3">
              {uploadQueue.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center gap-4 p-3 bg-[#232323] rounded-lg border border-white/5"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-sm font-medium truncate">
                        {item.file.name}
                      </p>
                      <div className="flex items-center gap-2">
                        {item.status === "pending" && (
                          <span className="text-yellow-400 text-xs">
                            Pending
                          </span>
                        )}
                        {item.status === "uploading" && (
                          <span className="text-blue-400 text-xs">
                            Uploading...
                          </span>
                        )}
                        {item.status === "success" && (
                          <CheckCircle className="w-4 h-4 text-green-500" />
                        )}
                        {item.status === "error" && (
                          <AlertCircle className="w-4 h-4 text-red-500" />
                        )}
                        <button
                          onClick={() => removeFromQueue(item.id)}
                          className="text-white/60 hover:text-white"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {item.status === "uploading" && (
                      <div className="w-full bg-white/10 rounded-full h-2">
                        <div
                          className="bg-green-500 h-2 rounded-full transition-all duration-300"
                          style={{ width: `${item.progress}%` }}
                        ></div>
                      </div>
                    )}

                    {item.status === "error" && (
                      <p className="text-red-400 text-xs mt-1">{item.error}</p>
                    )}

                    {item.status === "success" && (
                      <p className="text-green-400 text-xs mt-1">
                        Successfully submitted!
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Success Message */}
        {uploadQueue.length > 0 &&
          uploadQueue.every((item) => item.status === "success") && (
            <div className="bg-green-900/20 border border-green-500/30 rounded-lg p-4 mt-6">
              <div className="flex items-center gap-3">
                <CheckCircle className="w-6 h-6 text-green-400" />
                <div>
                  <p className="font-semibold text-green-300 mb-1">
                    All images submitted successfully!
                  </p>
                  <p className="text-green-200 text-sm">
                    Your images are now in our review queue. You&apos;ll be
                    notified once they&apos;re approved and added to the map.
                  </p>
                </div>
              </div>
            </div>
          )}
      </div>

      <BottomBar />
    </div>
  );
}
