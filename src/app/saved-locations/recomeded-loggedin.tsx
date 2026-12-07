"use client";

import { useState, useEffect } from "react";
import { MapPin, Plus, Edit2, Trash2, X, Bookmark } from "lucide-react";
import Link from "next/link";
import NavBar from "@/lib/components/navigation/desktop/navbar";
import BottomBar from "@/lib/components/navigation/mobile/bottombar";
import LocationCard from "@/lib/components/common-components/location-card";
import { ExploreLocation } from "@/types/location";
import { RecommendationService, Collection, SavedLocation } from "@/lib/services/recommendation-apis";
import { showToast } from "@/lib/utils/toast";
import { AuthTokenService } from "@/lib/services/auth_service";
import { useRouter } from "next/navigation";
import Image from "next/image";

interface Props {
  isWeb?: boolean;
}

export default function SavedLocationsScreenLoggedIn({ isWeb = false }: Props) {
  const router = useRouter();
  const [isMobile, setIsMobile] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [collections, setCollections] = useState<Collection[]>([]);
  const [recommendedLocations, setRecommendedLocations] = useState<ExploreLocation[]>([]);
  const [selectedCollection, setSelectedCollection] = useState<number | null>(null);
  const [collectionLocations, setCollectionLocations] = useState<SavedLocation[]>([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newCollectionName, setNewCollectionName] = useState("");
  const [editingCollection, setEditingCollection] = useState<Collection | null>(null);
  const [editCollectionName, setEditCollectionName] = useState("");


  // Check if mobile on mount and resize
  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 768);
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Fetch collections on mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = AuthTokenService.getToken();
        if (!token) {
          router.push("/login?redirect=saved-locations");
          return;
        }

        // Fetch collections
        const collectionsData = await RecommendationService.getCollections();
        setCollections(collectionsData || []);

        // Fetch recommended locations
        const recommendedResponse = await RecommendationService.getRecommendedLocations();
        setRecommendedLocations(recommendedResponse.locations || []);
      } catch (error) {
        console.error("Error fetching data:", error);
        showToast.error("Failed to load data");
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [router]);

  // Fetch collection locations when a collection is selected
  useEffect(() => {
    if (selectedCollection) {
      const fetchCollectionLocations = async () => {
        try {
          const response = await RecommendationService.getCollectionLocations(selectedCollection);
          setCollectionLocations(response.results || []);
        } catch (error) {
          console.error("Error fetching collection locations:", error);
          showToast.error("Failed to load collection locations");
        }
      };
      fetchCollectionLocations();
    }
  }, [selectedCollection]);

  const handleCreateCollection = async () => {
    if (!newCollectionName.trim()) {
      showToast.error("Collection name cannot be empty");
      return;
    }

    try {
      const newCollection = await RecommendationService.createCollection(newCollectionName.trim());
      setCollections([...collections, newCollection]);
      setNewCollectionName("");
      setShowCreateModal(false);
      showToast.success("Collection created successfully");
    } catch (error) {
      console.log(error)
      showToast.error("Failed to create collection");
    }
  };

  const handleUpdateCollection = async () => {
    if (!editingCollection || !editCollectionName.trim()) {
      return;
    }

    try {
      const updated = await RecommendationService.updateCollection(
        editingCollection.id,
        editCollectionName.trim()
      );
      setCollections(collections.map(c => c.id === updated.id ? updated : c));
      setEditingCollection(null);
      setEditCollectionName("");
      showToast.success("Collection updated successfully");
    } catch (error) {
      console.log(error)

      showToast.error( "Failed to update collection");
    }
  };

  const handleDeleteCollection = async (collection: Collection) => {
    if (collection.is_default) {
      showToast.error("Cannot delete the default collection");
      return;
    }

    if (!confirm(`Are you sure you want to delete "${collection.name}"?`)) {
      return;
    }

    try {
      await RecommendationService.deleteCollection(collection.id);
      setCollections(collections.filter(c => c.id !== collection.id));
      if (selectedCollection === collection.id) {
        setSelectedCollection(null);
        setCollectionLocations([]);
      }
      showToast.success("Collection deleted successfully");
    } catch (error) {
      console.log(error)

      showToast.error("Failed to delete collection");
    }
  };

  const handleBackToCollections = () => {
    setSelectedCollection(null);
    setCollectionLocations([]);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-400">Loading collections...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-950">
      {/* Navigation */}
      {isWeb && <NavBar />}
      {!isWeb && !isMobile && <NavBar />}
      
      <div className={`${
        isWeb 
          ? "px-[7%] py-8" 
          : isMobile 
            ? "px-5 pt-8 pb-20" 
            : "px-8 pt-8 pb-20"
      }`}>
        
        {selectedCollection ? (
          // Collection Detail View
          <CollectionDetailView
            collection={collections.find(c => c.id === selectedCollection)!}
            locations={collectionLocations}
            onBack={handleBackToCollections}
            isWeb={isWeb}
            isMobile={isMobile}
          />
        ) : (
          <>
            {/* Saved Collections Section */}
            <div className="mb-8">
              <div className="flex items-center justify-between mb-7">
                <h1 className="text-2xl font-bold text-white">Saved Locations</h1>
                <button
                  onClick={() => setShowCreateModal(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-[var(--kBlueColor)] hover:bg-blue-700 text-white rounded-lg transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span className="hidden sm:inline">New Collection</span>
                </button>
              </div>
              
              {collections.length === 0 ? (
                <div className="text-center py-12">
                  <Bookmark className="mx-auto h-16 w-16 text-gray-600 mb-4" />
                  <p className="text-gray-400 text-lg mb-2">No collections yet</p>
                  <p className="text-gray-500 text-sm">Create your first collection to start saving locations</p>
                </div>
              ) : (
                <CollectionsGrid
                  collections={collections}
                  onSelectCollection={setSelectedCollection}
                  onEditCollection={setEditingCollection}
                  onDeleteCollection={handleDeleteCollection}
                  setEditCollectionName={setEditCollectionName}
                  isWeb={isWeb}
                />
              )}
            </div>

            {/* Recommended Locations Section */}
            <div className="mb-8">
              <h1 className="text-2xl font-bold text-white pb-7">Recommended Locations</h1>
              <RecommendedLocationsSection 
                locations={recommendedLocations} 
                isWeb={isWeb}
                onSave={(locationId) => {
                  console.log(locationId)
                }}
              />
            </div>
          </>
        )}
      </div>

      {/* Create Collection Modal */}
      {showCreateModal && (
        <CreateCollectionModal
          collectionName={newCollectionName}
          setCollectionName={setNewCollectionName}
          onCreate={handleCreateCollection}
          onClose={() => {
            setShowCreateModal(false);
            setNewCollectionName("");
          }}
        />
      )}

      {/* Edit Collection Modal */}
      {editingCollection && (
        <EditCollectionModal
          collection={editingCollection}
          collectionName={editCollectionName}
          setCollectionName={setEditCollectionName}
          onUpdate={handleUpdateCollection}
          onClose={() => {
            setEditingCollection(null);
            setEditCollectionName("");
          }}
        />
      )}

      {/* Save to Collection Modal */}
     

      <BottomBar />
    </div>
  );
}

// Collections Grid Component (Instagram-like)
interface CollectionsGridProps {
  collections: Collection[];
  onSelectCollection: (id: number) => void;
  onEditCollection: (collection: Collection) => void;
  onDeleteCollection: (collection: Collection) => void;
  setEditCollectionName: (name: string) => void;
  isWeb: boolean;
}

function CollectionsGrid({
  collections,
  onSelectCollection,
  onEditCollection,
  onDeleteCollection,
  setEditCollectionName,
  isWeb,
}: CollectionsGridProps) {
  return (
    <div className={isWeb 
      ? "grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4"
      : "grid grid-cols-2 md:grid-cols-3 gap-4"
    }>
      {collections.map((collection) => (
        <CollectionCard
          key={collection.id}
          collection={collection}
          onSelect={() => onSelectCollection(collection.id)}
          onEdit={() => {
            setEditCollectionName(collection.name);
            onEditCollection(collection);
          }}
          onDelete={() => onDeleteCollection(collection)}
        />
      ))}
    </div>
  );
}

// Collection Card Component
interface CollectionCardProps {
  collection: Collection;
  onSelect: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

function CollectionCard({ collection, onSelect, onEdit, onDelete }: CollectionCardProps) {
  const [previewImages, setPreviewImages] = useState<string[]>([]);
  useEffect(() => {
    const fetchPreview = async () => {
      try {
        const response = await RecommendationService.getCollectionLocations(collection.id, 1, 4);
        const images = response.results
          .map(sl => sl.location.images?.[0]?.file)
          .filter(Boolean) as string[];
        setPreviewImages(images);
      } catch (error) {
        console.error("Error fetching preview:", error);
      }
    };
    fetchPreview();
  }, [collection.id]);

  return (
    <div className="group relative cursor-pointer" onClick={onSelect}>
      <div className="bg-gray-800 rounded-lg overflow-hidden aspect-square border-2 border-gray-700 hover:border-blue-500 transition-colors">
        {previewImages.length > 0 ? (
          <div className="grid grid-cols-2 h-full">
            {previewImages.slice(0, 4).map((img, idx) => (
              <div key={idx} className="relative">
                <Image
                  src={img}
                  alt={`Preview ${idx + 1}`}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 50vw, 25vw"
                />
              </div>
            ))}
            {previewImages.length < 4 && (
              Array.from({ length: 4 - previewImages.length }).map((_, idx) => (
                <div key={`empty-${idx}`} className="bg-gray-700" />
              ))
            )}
          </div>
        ) : (
          <div className="h-full flex items-center justify-center bg-gray-700">
            <Bookmark className="w-12 h-12 text-gray-500" />
          </div>
        )}
      </div>
      <div className="mt-2 flex items-center justify-between">
        <div className="flex-1 min-w-0">
          <h3 className="text-white font-semibold truncate">{collection.name}</h3>
          <p className="text-gray-400 text-sm">{collection.saved_locations_count} locations</p>
        </div>
        {!collection.is_default && (
          <div className="flex items-center gap-1 ml-2" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onEdit();
              }}
              className="p-1 text-gray-400 hover:text-blue-400 transition-colors"
            >
              <Edit2 className="w-4 h-4" />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDelete();
              }}
              className="p-1 text-gray-400 hover:text-red-400 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// Collection Detail View
interface CollectionDetailViewProps {
  collection: Collection;
  locations: SavedLocation[];
  onBack: () => void;
  isWeb: boolean;
  isMobile: boolean;
}

function CollectionDetailView({
  collection,
  locations,
  onBack,
  isWeb,
}: CollectionDetailViewProps) {
  return (
    <div>
      <button
        onClick={onBack}
        className="mb-6 text-gray-400 hover:text-white transition-colors flex items-center gap-2"
      >
        <X className="w-5 h-5" />
        <span>Back to Collections</span>
      </button>
      <h1 className="text-2xl font-bold text-white mb-7">{collection.name}</h1>
      {locations.length === 0 ? (
        <div className="text-center py-12">
          <MapPin className="mx-auto h-16 w-16 text-gray-600 mb-4" />
          <p className="text-gray-400 text-lg mb-2">No locations in this collection</p>
        </div>
      ) : (
        <RecommendedLocationsSection
          locations={locations.map(sl => sl.location)}
          isWeb={isWeb}
        />
      )}
    </div>
  );
}

// Recommended Locations Section Component
interface RecommendedLocationsSectionProps {
  locations: ExploreLocation[];
  isWeb: boolean;
  onSave?: (locationId: string | number) => void;
}

function RecommendedLocationsSection({
  locations,
  isWeb,
  onSave
}: RecommendedLocationsSectionProps) {
  const router = useRouter();

  if (locations.length === 0) {
    return (
      <div className="text-center py-12">
        <MapPin className="mx-auto h-16 w-16 text-gray-600 mb-4" />
        <p className="text-gray-400 text-lg mb-2">No locations yet</p>
      </div>
    );
  }

  return (
    <div>
      {isWeb ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {locations.map((location) => (
            <div
              key={location.id}
              className="relative group focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-2xl transition-shadow hover:shadow-xl"
            >
             
                <LocationCard
                  name={location.name}
                  address={location.address}
                  image={location.images?.[0]?.file || "/images/cover.jpg"}
                  credits={location.images?.[0]?.metadata?.credit}
                  locationId={location.id}
                  onSave={onSave}
                  showSaveButton={false}
                  onClick={() =>
                    router.push(`/location/${location.slug}?place_id=${location.google_places_id}`)
                  }
                />
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          {locations.map((location) => (
            <div
              key={location.id}
              className="relative group focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-2xl transition-shadow hover:shadow-xl"
            >
              <Link
                href={`/location/${location.slug}`}
                className="block"
                aria-label={`View details for ${location.name}`}
              >
                <LocationCard
                  name={location.name}
                  address={location.address}
                  image={location.images?.[0]?.file || "/images/cover.jpg"}
                  credits={location.images?.[0]?.metadata?.credit}
                  locationId={location.id}
                  onSave={onSave}
                  showSaveButton={!!onSave}
                />
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// Create Collection Modal
interface CreateCollectionModalProps {
  collectionName: string;
  setCollectionName: (name: string) => void;
  onCreate: () => void;
  onClose: () => void;
}

function CreateCollectionModal({
  collectionName,
  setCollectionName,
  onCreate,
  onClose,
}: CreateCollectionModalProps) {
  return (
    <div className="fixed inset-0 bg-[black/50] flex items-center justify-center z-50 p-4">
      <div className="bg-[var(--popupColor)] rounded-lg p-6 w-full max-w-md">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-white">Create New Collection</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <input
          type="text"
          value={collectionName}
          onChange={(e) => setCollectionName(e.target.value)}
          placeholder="Collection name"
          className="w-full px-4 py-2 bg-[var(--kInputFieldColor)] text-white rounded-lg mb-4 focus:outline-none focus:ring-2 focus:ring-[var(--kBlueColor)]"
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              onCreate();
            }
          }}
          autoFocus
        />
        <div className="flex gap-2 justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-400 hover:text-white transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onCreate}
            className="px-4 py-2 bg-[var(--kBlueColor)] hover:bg-blue-700 text-white rounded-lg transition-colors"
          >
            Create
          </button>
        </div>
      </div>
    </div>
  );
}

// Edit Collection Modal
interface EditCollectionModalProps {
  collection: Collection;
  collectionName: string;
  setCollectionName: (name: string) => void;
  onUpdate: () => void;
  onClose: () => void;
}

function EditCollectionModal({
  collectionName,
  setCollectionName,
  onUpdate,
  onClose,
}: EditCollectionModalProps) {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-800 rounded-lg p-6 w-full max-w-md">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-white">Edit Collection</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <input
          type="text"
          value={collectionName}
          onChange={(e) => setCollectionName(e.target.value)}
          placeholder="Collection name"
          className="w-full px-4 py-2 bg-gray-700 text-white rounded-lg mb-4 focus:outline-none focus:ring-2 focus:ring-blue-500"
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              onUpdate();
            }
          }}
          autoFocus
        />
        <div className="flex gap-2 justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-400 hover:text-white transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onUpdate}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
          >
            Update
          </button>
        </div>
      </div>
    </div>
  );
}
