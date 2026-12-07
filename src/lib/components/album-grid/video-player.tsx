"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { X, Play, Loader2, AlertCircle } from "lucide-react";
import { AuthTokenService } from "@/lib/services/auth_service";

interface VideoPlayerProps {
  videoUrl: string;
  title: string;
  onClose: () => void;
}

export function VideoPlayer({ videoUrl, title, onClose }: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const blobUrlRef = useRef<string | null>(null);
  const handlersRef = useRef<{
    handleLoadedMetadata: () => void;
    handleCanPlay: () => void;
    handlePlay: () => void;
    handlePause: () => void;
    handleEnded: () => void;
    handleError: (e: Event) => void;
  } | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const initializeVideo = useCallback(async () => {
    const video = videoRef.current;
    if (!video) return;

    // Reset state
    setIsLoading(true);
    setIsInitialized(false);
    setErrorMessage(null);
    setIsPlaying(false);

    // Dynamically determine URL type
    const isS3Url = videoUrl.includes("s3.") || videoUrl.includes("amazonaws.com");
    const isPublicWebUrl = (videoUrl.startsWith("http://") || videoUrl.startsWith("https://")) && 
                           !isS3Url && 
                           !videoUrl.includes("localhost") && 
                           !videoUrl.includes("127.0.0.1") &&
                           !videoUrl.match(/\/api\//); // Not an internal API endpoint

    console.log("Initializing video with URL:", videoUrl);
    console.log("URL Type - S3:", isS3Url, "Public Web:", isPublicWebUrl);

    // Set up event listeners
    const handleLoadedMetadata = () => {
      console.log("Video metadata loaded, readyState:", video.readyState);
      if (video.readyState >= 2) {
        setIsInitialized(true);
        setIsLoading(false);
        setIsPlaying(!video.paused);
      }
    };

    const handleCanPlay = () => {
      console.log("Video can play, readyState:", video.readyState);
      setIsInitialized(true);
      setIsLoading(false);
    };

    const handleLoadedData = () => {
      console.log("Video data loaded, readyState:", video.readyState);
      setIsInitialized(true);
      setIsLoading(false);
    };

    const handlePlay = () => {
      setIsPlaying(true);
    };

    const handlePause = () => {
      setIsPlaying(false);
    };

    const handleEnded = () => {
      setIsPlaying(false);
    };

    const handleError = (e: Event) => {
      const videoError = (e.target as HTMLVideoElement)?.error;
      let errorMsg = "Failed to load video";
      
      if (videoError) {
        switch (videoError.code) {
          case MediaError.MEDIA_ERR_ABORTED:
            errorMsg = "Video loading was aborted";
            break;
          case MediaError.MEDIA_ERR_NETWORK:
            errorMsg = "Network error while loading video";
            break;
          case MediaError.MEDIA_ERR_DECODE:
            errorMsg = "Video decoding error";
            break;
          case MediaError.MEDIA_ERR_SRC_NOT_SUPPORTED:
            errorMsg = "Video format not supported";
            break;
          default:
            errorMsg = `Failed to load video (Error code: ${videoError.code})`;
        }
      }
      
      console.error("Video initialization error:", videoError, "URL:", videoUrl);
      setIsLoading(false);
      setErrorMessage(errorMsg);
    };

    // Store handlers in ref for cleanup
    handlersRef.current = {
      handleLoadedMetadata,
      handleCanPlay,
      handlePlay,
      handlePause,
      handleEnded,
      handleError,
    };

    // Add event listeners BEFORE setting src
    video.addEventListener("loadedmetadata", handleLoadedMetadata);
    video.addEventListener("canplay", handleCanPlay);
    video.addEventListener("loadeddata", handleLoadedData);
    video.addEventListener("play", handlePlay);
    video.addEventListener("pause", handlePause);
    video.addEventListener("ended", handleEnded);
    video.addEventListener("error", handleError);

    try {
      // Load video source dynamically based on URL type
      if (isPublicWebUrl) {
        // For public web URLs, use directly with CORS support
        video.crossOrigin = "anonymous";
        video.src = videoUrl;
        console.log("Video src set to public web URL, readyState:", video.readyState);
        
        // Check if video is already ready
        if (video.readyState >= 2) {
          console.log("Video already ready, initializing");
          setIsInitialized(true);
          setIsLoading(false);
        }
      } else if (isS3Url) {
        // For S3 URLs (signed URLs), use directly
        video.src = videoUrl;
        console.log("Video src set to S3 URL, readyState:", video.readyState);
        
        // Check if video is already ready
        if (video.readyState >= 2) {
          console.log("Video already ready, initializing");
          setIsInitialized(true);
          setIsLoading(false);
        }
      } else {
        // For internal API URLs, fetch with authentication headers and create blob URL
        const token = AuthTokenService.getToken();
        const headers: HeadersInit = {
          "Accept": "video/*",
        };
        
        if (token) {
          headers["Authorization"] = `Bearer ${token}`;
        }

        console.log("Fetching video with auth headers");
        const response = await fetch(videoUrl, {
          method: "GET",
          headers,
        });

        if (!response.ok) {
          throw new Error(`Failed to fetch video: ${response.status} ${response.statusText}`);
        }

        const blob = await response.blob();
        const blobUrl = URL.createObjectURL(blob);
        blobUrlRef.current = blobUrl;
        video.src = blobUrl;
        console.log("Video src set to blob URL, readyState:", video.readyState);
        
        // Check if video is already ready
        if (video.readyState >= 2) {
          console.log("Video already ready, initializing");
          setIsInitialized(true);
          setIsLoading(false);
        }
      }

      // Set a timeout as fallback
      const timeout = setTimeout(() => {
        console.warn("Video loading timeout, current readyState:", video.readyState);
        setIsLoading(false);
        if (video.readyState >= 2) {
          // Video is actually ready, just initialize it
          setIsInitialized(true);
        } else {
          setErrorMessage("Video is taking too long to load. Please check your connection.");
        }
      }, 30000);

      // Check periodically if video is ready (fallback in case events don't fire)
      const checkInterval = setInterval(() => {
        if (video.readyState >= 2) {
          console.log("Video ready detected via polling, readyState:", video.readyState);
          setIsInitialized(true);
          setIsLoading(false);
          clearTimeout(timeout);
          clearInterval(checkInterval);
        }
      }, 500);

      // Cleanup interval after 30 seconds
      setTimeout(() => {
        clearInterval(checkInterval);
      }, 30000);

    } catch (e) {
      console.error("Video initialization error:", e);
      setIsLoading(false);
      setErrorMessage(`Failed to load video: ${e instanceof Error ? e.message : String(e)}`);
    }
  }, [videoUrl]);

  useEffect(() => {
    const video = videoRef.current;
    // Small delay to ensure video element is in DOM
    const timer = setTimeout(() => {
      initializeVideo();
    }, 100);

    return () => {
      clearTimeout(timer);
      // Cleanup blob URL
      if (blobUrlRef.current) {
        URL.revokeObjectURL(blobUrlRef.current);
        blobUrlRef.current = null;
      }
      // Cleanup event listeners
      const handlers = handlersRef.current;
      if (video && handlers) {
        video.removeEventListener("loadedmetadata", handlers.handleLoadedMetadata);
        video.removeEventListener("canplay", handlers.handleCanPlay);
        video.removeEventListener("loadeddata", handlers.handleLoadedMetadata);
        video.removeEventListener("play", handlers.handlePlay);
        video.removeEventListener("pause", handlers.handlePause);
        video.removeEventListener("ended", handlers.handleEnded);
        video.removeEventListener("error", handlers.handleError);
      }
    };
  }, [initializeVideo]);

  const togglePlayPause = () => {
    const video = videoRef.current;
    if (!video || !isInitialized) return;

    if (isPlaying) {
      video.pause();
    } else {
      video.play();
    }
  };

  const handleRetry = () => {
    setErrorMessage(null);
    setIsLoading(true);
    setIsInitialized(false);
    initializeVideo();
  };

  return (
    <div className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      {/* Video player container */}
      <div className="relative w-full max-w-3xl max-h-[90vh] bg-black rounded-xl overflow-hidden shadow-2xl flex flex-col">
        {/* Top bar */}
        <div className="relative flex items-center px-6 py-3 bg-black/90 border-b border-white/10">
          <div className="flex-1 text-white text-sm font-bold truncate pr-4">
            {title}
          </div>
          <button
            onClick={onClose}
            className="flex-shrink-0 z-[101] w-7 h-7 flex items-center justify-center rounded-full bg-black/50 text-white hover:bg-black/70 transition-all duration-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Video player body */}
        <div className="relative flex-1 flex items-center justify-center min-h-0 aspect-video" style={{ maxHeight: 'calc(90vh - 60px)' }}>
          {/* Always render video element (hidden when loading/error) so we can initialize it */}
          <video
            ref={videoRef}
            className={`w-full h-full object-contain ${isInitialized && !errorMessage ? 'block' : 'hidden'}`}
            playsInline
            style={{ maxWidth: '100%', maxHeight: '100%' }}
          />
          
          {isLoading && (
            <div className="absolute inset-0 flex items-center justify-center bg-black">
              <Loader2 className="w-12 h-12 text-white animate-spin" />
            </div>
          )}

          {errorMessage && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 px-4 bg-black">
              <AlertCircle className="w-12 h-12 text-red-500" />
              <p className="text-white text-center max-w-md">{errorMessage}</p>
              <button
                onClick={handleRetry}
                className="px-4 py-2 bg-white text-black rounded-lg hover:bg-gray-200 transition-colors"
              >
                Retry
              </button>
            </div>
          )}

          {isInitialized && !errorMessage && (
            <>
              {/* Play/Pause overlay */}
              <button
                onClick={togglePlayPause}
                className="absolute inset-0 flex items-center justify-center bg-transparent hover:bg-black/10 transition-colors z-10"
              >
                {isPlaying ? (
                  <div className="w-0 h-0" />
                ) : (
                  <Play className="w-20 h-20 text-white" />
                )}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

