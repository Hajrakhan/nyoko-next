import React, { useState } from "react";
import Image from "next/image";
import { Camera, X } from "lucide-react";
import { AlbumGrid } from "../album-grid";
import { FileModel } from "@/lib/models/category_images";

interface ImageGalleryProps {
  images: string[];
  files:FileModel[];
  height?: string;
  credits?: (string | undefined)[];
  showUploadButton?: boolean;
}



// The 4-image grid
const  GalleryGrid: React.FC<{
  images: string[];
  height?: string;
  openModal: (idx: number) => void;
  credits?: (string | undefined)[];
}> = ({ images, height = "400px", openModal, credits }) => {
  const showImages = images.slice(0, 4);
  const hasMore = images.length > 4;
  const moreCount = images.length - 4;
  return (
    <div
      className="w-full flex rounded-xl overflow-hidden gap-1 md:gap-2  shadow-xl"
      style={{ minHeight: height, position: "relative" }}
    >
      {/* Left: Tall image */}
      <div
        className="relative cursor-pointer group flex-shrink-0"
        style={{
          borderRadius: "1.25rem",
          overflow: "hidden",
          background: "#232323",
          minHeight: 140,
          width: "60%",
          display: "flex",
          flexDirection: "column",
        }}
        onClick={() => openModal(0)}
      >
        {showImages[0] ? (
          <>
            <Image
              src={showImages[0]}
              alt="Gallery image 1"
              fill
              className={`object-cover w-full h-full transition-transform duration-200 group-hover:scale-105`}
              sizes="(max-width: 768px) 50vw, 33vw"
              priority
              placeholder="blur"
              blurDataURL="data:image/svg+xml,%3Csvg width='10' height='10' xmlns='http://www.w3.org/2000/svg'%3E%3Crect width='10' height='10' fill='%23e5e7eb'/%3E%3C/svg%3E"
              onLoad={() => {}}
            />
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition" />
            {/* Credits overlay for first image */}
            {credits && credits[0] && (
              <div className="absolute bottom-2 right-2 bg-black/70 backdrop-blur-sm text-white px-2 py-1 rounded-lg text-xs font-medium flex items-center gap-1 shadow-lg border border-white/10">
                <Camera className="w-3 h-3" />
                <span className="truncate max-w-[80px]">{credits[0]}</span>
              </div>
            )}
          </>
        ) : (
          <div className="w-full h-full bg-gray-300" />
        )}
      </div>
      {/* Right: 3 images stacked vertically */}
      <div
        className="flex flex-col flex-1 gap-1 md:gap-2"
        style={{ width: "40%", minHeight: 140 }}
      >
        {/* Top right */}
        <div
          className="relative cursor-pointer group flex-1"
          style={{
            borderRadius: "1.25rem",
            overflow: "hidden",
            background: "#232323",
            minHeight: 70,
            display: "flex",
          }}
          onClick={() => openModal(1)}
        >
          {showImages[1] ? (
            <>
              <Image
                src={showImages[1]}
                alt="Gallery image 2"
                fill
                className={`object-cover w-full h-full transition-transform duration-200 group-hover:scale-105`}
                sizes="(max-width: 768px) 50vw, 33vw"
                placeholder="blur"
                blurDataURL="data:image/svg+xml,%3Csvg width='10' height='10' xmlns='http://www.w3.org/2000/svg'%3E%3Crect width='10' height='10' fill='%23e5e7eb'/%3E%3C/svg%3E"
                onLoad={() => {}}
              />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition" />
              {/* Credits overlay for second image */}
              {credits && credits[1] && (
                <div className="absolute bottom-1 right-1 bg-black/70 backdrop-blur-sm text-white px-1.5 py-0.5 rounded text-xs font-medium flex items-center gap-1 shadow-lg border border-white/10">
                  <Camera className="w-2.5 h-2.5" />
                  <span className="truncate max-w-[60px]">{credits[1]}</span>
                </div>
              )}
            </>
          ) : (
            <div className="w-full h-full bg-gray-300" />
          )}
        </div>
        {/* Bottom right: two images side by side */}
        <div className="flex flex-1 gap-2 md:gap-4 min-h-[70px]">
          {/* Left half */}
          <div
            className="relative cursor-pointer group flex-1"
            style={{
              borderRadius: "1.25rem",
              overflow: "hidden",
              background: "#232323",
              minHeight: 70,
              display: "flex",
            }}
            onClick={() => openModal(2)}
          >
            {showImages[2] ? (
              <>
                <Image
                  src={showImages[2]}
                  alt="Gallery image 3"
                  fill
                  className={`object-cover w-full h-full transition-transform duration-200 group-hover:scale-105`}
                  sizes="(max-width: 768px) 25vw, 16vw"
                  placeholder="blur"
                  blurDataURL="data:image/svg+xml,%3Csvg width='10' height='10' xmlns='http://www.w3.org/2000/svg'%3E%3Crect width='10' height='10' fill='%23e5e7eb'/%3E%3C/svg%3E"
                  onLoad={() => {}}
                />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition" />
                {/* Credits overlay for third image */}
                {credits && credits[2] && (
                  <div className="absolute bottom-1 right-1 bg-black/70 backdrop-blur-sm text-white px-1.5 py-0.5 rounded text-xs font-medium flex items-center gap-1 shadow-lg border border-white/10">
                    <Camera className="w-2.5 h-2.5" />
                    <span className="truncate max-w-[60px]">{credits[2]}</span>
                  </div>
                )}
              </>
            ) : (
              <div className="w-full h-full bg-gray-300" />
            )}
          </div>
          {/* Right half (View More or 4th image) */}
          <div
            className="relative flex items-center justify-center cursor-pointer group flex-1"
            style={{
              borderRadius: "1.25rem",
              overflow: "hidden",
              background: "#232323",
              minHeight: 70,
              display: "flex",
            }}
            onClick={() => openModal(3)}
          >
            {showImages[3] && !hasMore && (
              <>
                <Image
                  src={showImages[3]}
                  alt="Gallery image 4"
                  fill
                  className={`object-cover w-full h-full transition-transform duration-200 group-hover:scale-105`}
                  sizes="(max-width: 768px) 25vw, 16vw"
                  placeholder="blur"
                  blurDataURL="data:image/svg+xml,%3Csvg width='10' height='10' xmlns='http://www.w3.org/2000/svg'%3E%3Crect width='10' height='10' fill='%23e5e7eb'/%3E%3C/svg%3E"
                  onLoad={() => {}}
                />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition" />
                {/* Credits overlay for fourth image */}
                {credits && credits[3] && (
                  <div className="absolute bottom-1 right-1 bg-black/70 backdrop-blur-sm text-white px-1.5 py-0.5 rounded text-xs font-medium flex items-center gap-1 shadow-lg border border-white/10">
                    <Camera className="w-2.5 h-2.5" />
                    <span className="truncate max-w-[60px]">{credits[3]}</span>
                  </div>
                )}
              </>
            )}
            {showImages[3] && hasMore && (
              <>
                <Image
                  src={showImages[3]}
                  alt="Gallery image 4"
                  fill
                  className={`object-cover w-full h-full opacity-60 group-hover:opacity-80 transition`}
                  sizes="(max-width: 768px) 25vw, 16vw"
                  placeholder="blur"
                  blurDataURL="data:image/svg+xml,%3Csvg width='10' height='10' xmlns='http://www.w3.org/2000/svg'%3E%3Crect width='10' height='10' fill='%23e5e7eb'/%3E%3C/svg%3E"
                  onLoad={() => {}}
                />
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/60">
                  <span className="text-white text-2xl font-bold mb-1 drop-shadow-lg">
                    +{moreCount}
                  </span>
                  <span className="text-white text-xs font-medium drop-shadow-lg tracking-wide">
                    View More
                  </span>
                </div>
                {/* Credits overlay for fourth image (even with view more overlay) */}
                {credits && credits[3] && (
                  <div className="absolute bottom-1 right-1 bg-black/70 backdrop-blur-sm text-white px-1.5 py-0.5 rounded text-xs font-medium flex items-center gap-1 shadow-lg border border-white/10 z-10">
                    <Camera className="w-2.5 h-2.5" />
                    <span className="truncate max-w-[60px]">{credits[3]}</span>
                  </div>
                )}
              </>
            )}
            {!showImages[3] && <div className="w-full h-full bg-gray-300" />}
          </div>
        </div>
      </div>
    </div>
  );
};



// Mobile view: single image with View More overlay
const GalleryMobile: React.FC<{
  images: string[];
  credits?: (string | undefined)[];
  openModal: (idx: number) => void;
}> = ({ images, credits, openModal }) => {
  const hasMore = images.length > 1;
  return (
    <div className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden bg-[#232323]">
      {images[0] ? (
        <>
          <Image
            src={images[0]}
            alt="Gallery image 1"
            fill
            className="object-cover w-full h-full"
            sizes="100vw"
            priority
            placeholder="blur"
            blurDataURL="data:image/svg+xml,%3Csvg width='10' height='10' xmlns='http://www.w3.org/2000/svg'%3E%3Crect width='10' height='10' fill='%23e5e7eb'/%3E%3C/svg%3E"
            onLoad={() => {}}
          />
          {hasMore && (
            <button
              className="absolute bottom-4 right-4 bg-black/50 hover:bg-black/70 text-white px-4 py-2 rounded-full text-sm font-semibold shadow-lg backdrop-blur-md transition"
              onClick={() => openModal(0)}
              aria-label="View More Images"
            >
              View More
            </button>
          )}
          {credits && credits[0] && (
            <div className="absolute bottom-4 left-4 bg-black/50 text-white px-3 py-1 rounded-full text-xs font-medium shadow-lg backdrop-blur-md flex items-center gap-1">
              <Camera className="w-3 h-3" />
              <span>{credits[0]}</span>
            </div>
          )}
        </>
      ) : (
        <div className="w-full h-full bg-gray-300" />
      )}
    </div>
  );
};

const ImageGallery: React.FC<ImageGalleryProps> = ({ images, files, credits, showUploadButton = false }) => {
  const [modalOpen, setModalOpen] = useState(false);
  

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const openModal = (_idx: number) => {
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
  };
  console.log("images.length")


  console.log(images.length)
 
  return (
    <>
      {/* Desktop/tablet grid */}
      <div className="hidden md:block">
        <GalleryGrid images={images} openModal={openModal} credits={credits} />
      </div>
      {/* Mobile single image */}
      <div className="block md:hidden">
        <GalleryMobile
          images={images}
          credits={credits}
          openModal={openModal}
        />
      </div>
      {modalOpen && (
        <div className="fixed inset-0 z-[100] bg-black flex flex-col">
          {/* Top bar with close button */}
          <div className="relative flex items-center justify-end px-6 py-3 bg-black/90">
            <button
              onClick={closeModal}
              className="z-[101] w-10 h-10 flex items-center justify-center rounded-full bg-black/50 text-white hover:bg-black/70 transition-all duration-200"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          
          {/* Album Grid Content */}
          <div className="flex-1 overflow-y-auto px-4 pb-4">
            <AlbumGrid 
              albums={files.map((file) => {
                return {
                  file: file,
                  id: file.id,
                  location_name: file.location_name,
                  created_at: file.date_created,
                  updated_at: file.date_updated,
                  video_file: file.video_file,
                  video_url: file.video_url,
                  duration: file.duration,
                  file_size: file.file_size,
                  is_active: file.is_active,
                  location: file.location,
                  location_id: file.location_id,
                  status: file.status,
                  thumbnail: file.thumbnail,
                  thumbnail_url: file.thumbnail_url,
                  title: file.title,
                  type: file.type,
                  description: file.description,
                  date_created: file.date_created,
                  date_updated: file.date_updated,
                }
              })}
              showUploadButton={showUploadButton}
            />
          </div>
        </div>
      )}
    </>
  );
};

export default ImageGallery;
