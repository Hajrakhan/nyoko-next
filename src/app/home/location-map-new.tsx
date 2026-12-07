"use client";
import React, { useEffect, useRef, useState } from "react";
import { MarkerClusterer } from "@googlemaps/markerclusterer";
declare global {
  interface Window {
    initMap: () => void;
  }
}

export interface Location {
  id: string | number;
  name: string;
  address: string;
  lat: number;
  lng: number;
  slug?: string;
  categoryIcon?: string;
}

const Heatmap: React.FC<{
  locations: Location[];
  center: { lat: number; lng: number };
  userLocation?: { lat: number; lng: number } | null;
  centerOnUserLocation?: boolean;
  onMarkerSelectWithPosition?: (
    location: Location,
    pixel: { x: number; y: number }
  ) => void;
  mapRef?: React.RefObject<{ navigateTo: (lat: number, lng: number) => void } | null>;
  onVisibleLocationsChange?: (locations: Location[]) => void;
}> = ({
  locations,
  onMarkerSelectWithPosition,
  center,
  userLocation,
  centerOnUserLocation = true,
  mapRef: externalMapRef,
  onVisibleLocationsChange,
}) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<google.maps.Map | null>(null);
  const isInitialized = useRef(false);
  const [mapReady, setMapReady] = useState(false);
  const overlaysRef = useRef<google.maps.OverlayView[]>([]);
  const markersRef = useRef<google.maps.Marker[]>([]);
  const heatmapRef = useRef<google.maps.visualization.HeatmapLayer | null>(null);
  const userMarkerRef = useRef<google.maps.Marker | null>(null);
  const hasCenteredOnUserLocationRef = useRef(false);
  const clustererRef = useRef<MarkerClusterer | null>(null);
  const centerRef = useRef(center);
  centerRef.current = center;

  useEffect(() => {
    if (!mapRef.current || isInitialized.current) return;

    // Check if Google Maps is already loaded
    const isGoogleMapsLoaded = () => {
      return typeof window.google !== 'undefined' && 
             typeof window.google.maps !== 'undefined' &&
             typeof window.google.maps.Map !== 'undefined';
    };

    // Check if visualization library is loaded
    const isVisualizationLoaded = () => {
      return isGoogleMapsLoaded() && 
             typeof window.google.maps.visualization !== 'undefined' &&
             typeof window.google.maps.visualization.HeatmapLayer !== 'undefined';
    };

    const darkMapStyle: google.maps.MapTypeStyle[] = [
      { elementType: "geometry", stylers: [{ color: "#000000" }] },
      { elementType: "labels.text.stroke", stylers: [{ color: "#000000" }] },
      { elementType: "labels.text.fill", stylers: [{ color: "#ffffff" }] },
      { featureType: "road", elementType: "geometry", stylers: [{ color: "#111111" }] },
      { featureType: "road", elementType: "labels", stylers: [{ visibility: "off" }] },
      { featureType: "road.local", elementType: "labels", stylers: [{ visibility: "off" }] },
      { featureType: "road.highway", elementType: "labels", stylers: [{ visibility: "off" }] },
      { featureType: "road.arterial", elementType: "labels", stylers: [{ visibility: "off" }] },
      { featureType: "water", elementType: "geometry", stylers: [{ color: "#0a0a0a" }] },
      { featureType: "poi", stylers: [{ visibility: "off" }] },
      { featureType: "transit", stylers: [{ visibility: "off" }] },
      { featureType: "administrative", elementType: "labels.text.fill", stylers: [{ color: "#666666" }] },
    ];

    const initializeMap = () => {
      if (!mapRef.current || !isGoogleMapsLoaded() || isInitialized.current) return;
      
      // Mark as initialized to prevent re-initialization
      isInitialized.current = true;
      
      // If visualization library is not loaded, we can't create heatmap
      // but we can still show the map
      if (!isVisualizationLoaded()) {
        console.warn('Visualization library not loaded, map will show without heatmap');
      }

      const map = new google.maps.Map(mapRef.current, {
        zoom: 12,
        styles: darkMapStyle,
        center: centerRef.current,
        mapTypeId: "roadmap",
        gestureHandling: "greedy",
        zoomControl: true,
        streetViewControl: false,
        fullscreenControl: false,
        mapTypeControl: false,
        keyboardShortcuts: false,
        clickableIcons: false,
      });
      mapInstanceRef.current = map;

      // Expose navigateTo method via external ref
      if (externalMapRef && 'current' in externalMapRef) {
        externalMapRef.current = {
          navigateTo: (lat: number, lng: number) => {
            map.panTo({ lat, lng });
            map.setZoom(15);
          },
        };
      }
      setMapReady(true);
    };

    // Check if Google Maps is already loaded
    if (isGoogleMapsLoaded()) {
      // If loaded but visualization missing, try to load it
      if (!isVisualizationLoaded()) {
        // Check if script is already being loaded
        const existingScript = document.querySelector('script[src*="maps.googleapis.com"]');
        if (!existingScript || !existingScript.getAttribute('src')?.includes('visualization')) {
          const script = document.createElement("script");
          script.src = `https://maps.googleapis.com/maps/api/js?key=AIzaSyBPeksKlYPwV5r7Xp84EifVReCnqvG6VAE&libraries=visualization&callback=initMap`;
          script.async = true;
          script.id = 'google-maps-visualization-loader';
          
          window.initMap = () => {
            initializeMap();
          };
          
          document.head.appendChild(script);
        } else {
          // Wait a bit and try again
          setTimeout(() => {
            if (isVisualizationLoaded()) {
              initializeMap();
            }
          }, 100);
        }
      } else {
        // Everything is loaded, initialize immediately
        initializeMap();
      }
    } else {
      // Google Maps not loaded, load it with visualization
      const script = document.createElement("script");
      script.src = `https://maps.googleapis.com/maps/api/js?key=AIzaSyBPeksKlYPwV5r7Xp84EifVReCnqvG6VAE&libraries=visualization&callback=initMap`;
      script.async = true;
      script.id = 'google-maps-loader';
      
      window.initMap = () => {
        initializeMap();
      };
      
      document.head.appendChild(script);
    }

    return () => {
      
      // Cleanup: remove script if it was added by this component
      const script = document.getElementById('google-maps-loader') || document.getElementById('google-maps-visualization-loader');
      if (script && script.parentNode) {
        script.parentNode.removeChild(script);
      }
      // Clear the callback only if it was set by this component
      if (window.initMap && (script)) {
        // @ts-expect-error: deleting potentially added global function
        delete window.initMap;
      }
      isInitialized.current = false;
      hasCenteredOnUserLocationRef.current = false;
      clustererRef.current?.clearMarkers();
      clustererRef.current?.setMap(null);
      clustererRef.current = null;
      mapInstanceRef.current = null;
      if (userMarkerRef.current) {
        userMarkerRef.current.setMap(null);
        userMarkerRef.current = null;
      }
      overlaysRef.current.forEach((overlay) => overlay.setMap(null));
      overlaysRef.current = [];
      markersRef.current.forEach((marker) => marker.setMap(null));
      markersRef.current = [];
      if (heatmapRef.current) {
        heatmapRef.current.setMap(null);
        heatmapRef.current = null;
      }
      if (externalMapRef && 'current' in externalMapRef) {
        externalMapRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Empty deps - only run once on mount

  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!mapReady || !map) return;

    class IconLabelOverlay extends google.maps.OverlayView {
      private div: HTMLDivElement | null = null;

      constructor(
        private readonly location: Location,
        private readonly iconUrl: string,
        private readonly onClickCallback?: (
          location: Location,
          pixel: { x: number; y: number }
        ) => void
      ) {
        super();
      }

      onAdd(): void {
        const div = document.createElement("div");
        div.style.position = "absolute";
        div.style.display = "flex";
        div.style.alignItems = "center";
        div.style.gap = "6px";
        div.style.color = "#fff";
        div.style.padding = "3px 8px";
        div.style.borderRadius = "8px";
        div.style.fontSize = "12px";
        div.style.whiteSpace = "nowrap";
        div.style.transform = "translate(-50%, -100%)";
        div.style.pointerEvents = "auto";
        div.style.cursor = "pointer";
        div.style.userSelect = "none";
        div.style.zIndex = "1000";
        div.style.backgroundColor = "rgba(0, 0, 0, 0.6)";
        div.addEventListener("click", (event: MouseEvent) => {
          event.stopPropagation();
          event.preventDefault();
          this.onClickCallback?.(this.location, {
            x: event.clientX,
            y: event.clientY,
          });
        });
        div.addEventListener("mousedown", (event: MouseEvent) => {
          event.stopPropagation();
        });

        const icon = document.createElement("img");
        icon.src = this.iconUrl;
        icon.style.width = "20px";
        icon.style.height = "20px";
        icon.style.objectFit = "contain";
        icon.style.pointerEvents = "none";
        icon.draggable = false;

        const span = document.createElement("span");
        span.innerText = this.location.name;
        span.style.pointerEvents = "none";
        div.append(icon, span);

        const panes = this.getPanes();
        if (panes?.overlayMouseTarget) {
          panes.overlayMouseTarget.appendChild(div);
        } else {
          panes?.overlayLayer?.appendChild(div);
        }
        this.div = div;
      }

      draw(): void {
        const position = this.getProjection()?.fromLatLngToDivPixel(
          new google.maps.LatLng(this.location.lat, this.location.lng)
        );
        if (position && this.div) {
          this.div.style.left = `${position.x}px`;
          this.div.style.top = `${position.y}px`;
        }
      }

      onRemove(): void {
        this.div?.remove();
        this.div = null;
      }
    }

    const markers = locations.map((location) => {
      const marker = new google.maps.Marker({
        position: { lat: location.lat, lng: location.lng },
        map: null,
        title: location.name,
        icon: location.categoryIcon
          ? {
              url: location.categoryIcon.endsWith(".svg")
                ? location.categoryIcon
                : `${location.categoryIcon}.svg`,
              scaledSize: new google.maps.Size(20, 20),
            }
          : {
              url: "https://maps.gstatic.com/mapfiles/api-3/images/spotlight-poi2_hdpi.png",
            },
        optimized: true,
      });
      marker.addListener("click", (event: google.maps.MapMouseEvent) => {
        if (onMarkerSelectWithPosition && event.domEvent) {
          onMarkerSelectWithPosition(location, {
            x: location.lat,
            y: location.lng,
          });
        }
      });
      return marker;
    });

    const overlays = locations.map((location) => {
      const overlay = new IconLabelOverlay(
        location,
        location.categoryIcon
          ? location.categoryIcon.endsWith(".svg")
            ? location.categoryIcon
            : `${location.categoryIcon}.svg`
          : "https://maps.gstatic.com/mapfiles/api-3/images/spotlight-poi2_hdpi.png",
        onMarkerSelectWithPosition
      );
      return overlay;
    });

    markersRef.current = markers;
    overlaysRef.current = overlays;

    const updateVisibility = () => {
      const zoom = map.getZoom() ?? 0;
      if (zoom > 15) {
        clustererRef.current?.clearMarkers();
        clustererRef.current?.setMap(null);
        clustererRef.current = null;
        markers.forEach((marker) => marker.setMap(null));
        overlays.forEach((overlay) => overlay.setMap(map));
      } else if (zoom > 13) {
        clustererRef.current?.clearMarkers();
        clustererRef.current?.setMap(null);
        clustererRef.current = null;
        overlays.forEach((overlay) => overlay.setMap(null));
        markers.forEach((marker) => marker.setMap(map));
      } else {
        overlays.forEach((overlay) => overlay.setMap(null));
        markers.forEach((marker) => marker.setMap(null));
        if (!clustererRef.current) {
          clustererRef.current = new MarkerClusterer({ map, markers });
        }
      }

      const bounds = map.getBounds();
      const visibleLocations = bounds
        ? locations.filter((location) =>
            bounds.contains({ lat: location.lat, lng: location.lng })
          )
        : [];
      onVisibleLocationsChange?.(visibleLocations);
    };

    const zoomListener = map.addListener("zoom_changed", updateVisibility);
    const idleListener = map.addListener("idle", updateVisibility);
    updateVisibility();

    if (locations.length > 0) {
      const bounds = new google.maps.LatLngBounds();
      locations.forEach(({ lat, lng }) => bounds.extend({ lat, lng }));
      if (locations.length === 1) {
        map.setCenter({ lat: locations[0].lat, lng: locations[0].lng });
        map.setZoom(15);
      } else {
        map.fitBounds(bounds);
      }
    }

    return () => {
      zoomListener.remove();
      idleListener.remove();
      clustererRef.current?.clearMarkers();
      clustererRef.current?.setMap(null);
      clustererRef.current = null;
      markers.forEach((marker) => {
        google.maps.event.clearInstanceListeners(marker);
        marker.setMap(null);
      });
      overlays.forEach((overlay) => overlay.setMap(null));
      markersRef.current = [];
      overlaysRef.current = [];
    };
  }, [
    locations,
    mapReady,
    onMarkerSelectWithPosition,
    onVisibleLocationsChange,
  ]);

  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!mapReady || !map) return;

    if (!userLocation) {
      if (userMarkerRef.current) {
        userMarkerRef.current.setMap(null);
        userMarkerRef.current = null;
      }
      return;
    }

    if (centerOnUserLocation && !hasCenteredOnUserLocationRef.current) {
      map.setCenter(userLocation);
      map.setZoom(12);
      hasCenteredOnUserLocationRef.current = true;
    }

    if (!userMarkerRef.current) {
      userMarkerRef.current = new google.maps.Marker({
        position: userLocation,
        map,
        zIndex: 2000,
        icon: {
          path: google.maps.SymbolPath.CIRCLE,
          scale: 7,
          fillColor: "#4C8BF5",
          fillOpacity: 1,
          strokeColor: "#FFFFFF",
          strokeWeight: 2,
        },
      });
    } else {
      userMarkerRef.current.setPosition(userLocation);
      userMarkerRef.current.setMap(map);
    }
  }, [userLocation, mapReady, centerOnUserLocation]);

  return <div ref={mapRef} id="map" style={{ width: "100%",  }} />;
};

export default Heatmap;