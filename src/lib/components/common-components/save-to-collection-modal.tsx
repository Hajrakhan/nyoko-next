"use client";

import { useState, useEffect } from "react";
import { X, Plus, Bookmark } from "lucide-react";
import { RecommendationService, Collection } from "@/lib/services/recommendation-apis";
import { showToast } from "@/lib/utils/toast";
import InputField from "./InputField";

interface SaveToCollectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  locationId: string | number;
  locationName?: string;
  onSaveLocation:(isSaved:boolean)=>void
}

export default function SaveToCollectionModal({
  isOpen,
  onClose,
  locationId,
  locationName,
  onSaveLocation
}: SaveToCollectionModalProps) {
  const [collections, setCollections] = useState<Collection[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState<number | null>(null);
  const [savedInCollections, setSavedInCollections] = useState<Set<number>>(new Set());
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newCollectionName, setNewCollectionName] = useState("");

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    let isMounted = true;

    const loadCollections = async () => {
      try {
        setLoading(true);
        const data = await RecommendationService.getCollections();
        if (!isMounted) {
          return;
        }

        const list = data || [];
        setCollections(list);

        const saved = new Set<number>();
        for (const collection of list) {
          try {
            const response = await RecommendationService.getCollectionLocations(collection.id, 1, 100);
            const hasLocation = response.results.some(
              (savedLocation) => String(savedLocation.location.id) === String(locationId)
            );
            if (hasLocation) {
              saved.add(collection.id);
            }
          } catch {
            // Ignore collections that fail to load locations
          }
        }

        if (isMounted) {
          setSavedInCollections(saved);
        }
      } catch (error) {
        console.error("Error fetching collections:", error);
        showToast.error("Failed to load collections");
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadCollections();

    return () => {
      isMounted = false;
    };
  }, [isOpen, locationId]);

  const handleSaveToCollection = async (collectionId: number) => {
    const isSaved = savedInCollections.has(collectionId);
    
    try {
      setSaving(collectionId);
      await RecommendationService.saveLocation({
        location_id: Number(locationId),
        collection_id: collectionId,
        action: isSaved ? "unsave" : "save",
      });
      onSaveLocation(!isSaved);

      // Update saved collections set
      const newSaved = new Set(savedInCollections);
      if (isSaved) {
        newSaved.delete(collectionId);
      } else {
        newSaved.add(collectionId);
      }
      setSavedInCollections(newSaved);

      // Update collection count
      const updatedCollections = collections.map((c) => {
        if (c.id === collectionId) {
          return {
            ...c,
            saved_locations_count: isSaved
              ? c.saved_locations_count - 1
              : c.saved_locations_count + 1,
          };
        }
        return c;
      });
      setCollections(updatedCollections);

      showToast.success(
        isSaved
          ? "Location removed from collection"
          : "Location saved to collection"
      );
    } catch (error: unknown) {
      console.error("Error saving location:", error);
      const message = error instanceof Error ? error.message : "Failed to save location";
      showToast.error(message);
    } finally {
      setSaving(null);
    }
  };

  const handleCreateCollection = async () => {
    if (!newCollectionName.trim()) {
      showToast.error("Collection name cannot be empty");
      return;
    }

    try {
      const newCollection = await RecommendationService.createCollection(
        newCollectionName.trim()
      );
      setCollections([...collections, newCollection]);
      setNewCollectionName("");
      setShowCreateModal(false);
      showToast.success("Collection created successfully");
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Failed to create collection";
      showToast.error(message);
    }
  };

  if (!isOpen) return null;

  return (
    <>
      <div className="flex items-center justify-center p-6 fixed inset-0 z-50 bg-[var(--modalOverlay)]">
        <div className="bg-[var(--kBackgroundColor)] rounded-lg w-full max-w-md max-h-[80vh] flex flex-col">
          <div className="flex items-center justify-between p-4 border-b border-white/10">
            <h2 className="text-xl font-bold text-white ">Save to Collection</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {locationName && (
            <div className="px-4 pt-4">
              <span className="text-xs uppercase tracking-[0.18em] text-[var(--kBodyTextColor)]">Location</span>
              <p className="mt-1 text-sm font-bold text-[var(--kHeadingsAndLogosColor)] line-clamp-2">
                {locationName}
              </p>
            </div>
          )}

          <div className="flex-1 overflow-y-auto p-4">
            {loading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[var(--kHeadingsAndLogosColor)] mx-auto mb-4"></div>
                <p className="text-[var(--kBodyTextColor)]">Loading collections...</p>
              </div>
            ) : collections.length === 0 ? (
              <div className="text-center py-8">
                <Bookmark className="mx-auto h-12 w-12 text-[var(--kBodyTextColor)] mb-4" />
                <p className="text-[var(--kTextColor)] mb-2 text-[16px]">No collections yet</p>
                <p className="text-[var(--kBodyTextColor)] text-[14px] mb-4">
                  Create your first collection to save locations
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {collections.map((collection) => {
                  const isSaved = savedInCollections.has(collection.id);
                  const isSaving = saving === collection.id;

                  return (
                    <button
                      key={collection.id}
                      onClick={() => handleSaveToCollection(collection.id)}
                      disabled={isSaving}
                      className={`group relative overflow-hidden rounded-2xl border text-left transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[var(--purple)] focus-visible:ring-offset-[var(--kBackgroundColor)] 
                        border-white/15 bg-[var(--kCardsColor)] text-[var(--kHeadingsAndLogosColor)] hover:border-white/30 hover:bg-[var(--kCardHoverColor)]"
                       ${
                        isSaving ? "opacity-60 cursor-not-allowed" : ""
                      }`}
                    >
                      <div
                        className={`absolute inset-0 pointer-events-none transition-opacity duration-200 ${
                          isSaved
                            ? "opacity-100 bg-[radial-gradient(circle_at_top,rgba(15,23,42,0.12),transparent_65%)]"
                            : "opacity-0 group-hover:opacity-100 bg-[radial-gradient(circle_at_top_right,var(--collectionCardGlow),transparent_65%)]"
                        }`}
                      />

                      <div className="relative z-[1] flex flex-col gap-4 p-4">
                        <div className="flex items-center justify-between">
                          <div
                            className={`flex h-10 w-10 items-center justify-center rounded-xl border 
                             border-white/10 bg-white/10 text-white
                            `}
                          >
                            {isSaved ? (
                              <Bookmark className="w-5 h-5 text-white fill-current" />

                            ) : (
                              <Bookmark className="w-5 h-5" />
                            )}
                          </div>

                          {isSaving && (
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current"></div>
                          )}
                        </div>

                        <div>
                          
                          <h3
                            className={`mt-[2px] line-clamp-1 text-[14px] md:text-[16px] font-semibold ${
                              "text-[var(--kHeadingsAndLogosColor)]"
                            }`}
                          >
                            {collection.name}
                          </h3>
                          <p
                            className={` text-[11px] md:text-[12px] ${
                             "text-[var(--kBodyTextColor)]"
                            }`}
                          >
                            {collection.saved_locations_count} saved location
                            {collection.saved_locations_count === 1 ? "" : "s"}
                          </p>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="p-4 border-t border-white/10">
            <button
              onClick={() => setShowCreateModal(true)}
              className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-[var(--kHeadingsAndLogosColor)] hover:bg-white text-black font-bold rounded-lg transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>New Collection</span>
            </button>
          </div>
        </div>
      </div>

      {showCreateModal && (
        <div className="fixed inset-0 bg-[var(--modalOverlay)] flex items-center justify-center z-[60] p-4">
          <div className="sm:bg-[#232323] rounded-lg p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-[16px] font-bold text-[var(--kTextColor)]">Create New Collection</h3>
              <button
                onClick={() => {
                  setShowCreateModal(false);
                  setNewCollectionName("");
                }}
                className="text-gray-400 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mb-4">
              <InputField
                type="text"
                label="Collection Name"
                value={newCollectionName}
                onChange={(value) => setNewCollectionName(value)}
                required
                errorText=""
              />
            </div>

            <div className="flex gap-2 justify-end">
              <button
                onClick={() => {
                  setShowCreateModal(false);
                  setNewCollectionName("");
                }}
                className="px-4 py-2 text-gray-400 hover:text-white transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateCollection}
                className="px-4 py-2 bg-[var(--kHeadingsAndLogosColor)] hover:bg-white text-black font-bold rounded-lg transition-colors"
              >
                Create
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}