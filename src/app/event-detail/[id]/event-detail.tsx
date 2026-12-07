"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Share2,
  MapPin,
  Calendar,
  Users,
  Ticket,
  AlertCircle,
  CalendarX,
} from "lucide-react";
import NavBar from "@/lib/components/navigation/desktop/navbar";
import BottomBar from "@/lib/components/navigation/mobile/bottombar";
import { getEventById } from "@/lib/services/event-service";
import { Event } from "@/types/event";
import { showToast } from "@/lib/utils/toast";
import { formatEventDateBadge, formatEventDateRange, formatEventPrice } from "@/lib/utils/event-format";

export default function EventDetailPage({ id }: { id: number }) {
  const router = useRouter();
  const [event, setEvent] = useState<Event | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadEvent = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await getEventById(id);
      setEvent(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load event");
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadEvent();
  }, [loadEvent]);

  const handleShare = async () => {
    if (!event) return;
    const url = `${window.location.origin}/event-detail/${event.id}`;

    try {
      if (navigator.share) {
        await navigator.share({ title: event.title, url });
      } else {
        await navigator.clipboard.writeText(url);
        showToast.success("Event link copied to clipboard");
      }
    } catch {
      // User cancelled the native share sheet - not an error worth surfacing.
    }
  };

  return (
    <div className="min-h-screen bg-black text-white">
      <NavBar />

      {isLoading ? (
        <LoadingState />
      ) : error ? (
        <ErrorState message={error} onRetry={loadEvent} />
      ) : !event ? (
        <EmptyState />
      ) : (
        <EventContent event={event} onBack={() => router.back()} onShare={handleShare} />
      )}

      <BottomBar />
    </div>
  );
}

function EventContent({
  event,
  onBack,
  onShare,
}: {
  event: Event;
  onBack: () => void;
  onShare: () => void;
}) {
  const dateBadge = formatEventDateBadge(event.start_date);
  const dateRange = formatEventDateRange(event.start_date, event.end_date);
  const priceLabel = formatEventPrice(event.ticket_price);
  const ticketsTaken = Math.max(event.total_capacity - event.tickets_available, 0);
  const percentClaimed = event.total_capacity > 0 ? Math.min((ticketsTaken / event.total_capacity) * 100, 100) : 0;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 pb-44 md:pb-16">
      <div className="flex items-center justify-between pt-4 pb-4">
        <button
          onClick={onBack}
          className="w-10 h-10 rounded-full bg-[var(--kCardsColor)] flex items-center justify-center hover:bg-white/10 transition-colors"
          aria-label="Back"
        >
          <ArrowLeft className="w-5 h-5 text-white" />
        </button>
        <button
          onClick={onShare}
          className="w-10 h-10 rounded-full bg-[var(--kCardsColor)] flex items-center justify-center hover:bg-white/10 transition-colors"
          aria-label="Share"
        >
          <Share2 className="w-4 h-4 text-white" />
        </button>
      </div>

      <div className="relative w-full max-w-xl mx-auto mb-9">
        <div className="relative aspect-[4/3] rounded-3xl overflow-hidden bg-gray-900">
          {event.cover_image?.file && (
            <Image
              src={event.cover_image.file}
              alt={event.title}
              fill
              priority
              className="object-cover"
              sizes="(max-width: 640px) 100vw, 576px"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />

          {event.is_sold_out && (
            <div className="absolute top-4 right-4 rounded-full bg-black/70 backdrop-blur-md px-3 py-1.5 text-xs font-semibold text-white ring-1 ring-white/20">
              Sold Out
            </div>
          )}
        </div>

        {dateBadge && (
          <div className="absolute -bottom-5 left-5 rounded-2xl bg-white shadow-xl px-4 py-2 text-center leading-none">
            <div className="text-[11px] font-bold text-red-500 tracking-wide">{dateBadge.month}</div>
            <div className="text-xl font-extrabold text-black">{dateBadge.day}</div>
          </div>
        )}
      </div>

      <div className="mt-2">
        <h1 className="text-2xl sm:text-3xl font-bold text-white leading-snug">{event.title}</h1>

        <div className="flex items-center gap-1.5 mt-3 text-sm text-[var(--kBodyTextColor)]">
          <MapPin className="w-4 h-4 shrink-0" />
          <span>{event.location?.address}</span>
        </div>

        <div className="flex flex-wrap items-center gap-2 mt-4">
          <span className="rounded-full bg-[var(--kBlueColor)]/15 text-[var(--kBlueColor)] text-sm font-bold px-3.5 py-1.5">
            {priceLabel}
          </span>
          {!event.is_sold_out && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--kCardsColor)] text-[var(--kBodyTextColor)] text-sm px-3.5 py-1.5">
              <Ticket className="w-3.5 h-3.5" />
              {event.tickets_available} tickets left
            </span>
          )}
        </div>

        <div className="mt-8 rounded-2xl bg-[var(--kCardsColor)] divide-y divide-white/10">
          <DetailRow icon={Calendar} label="Date & time" value={dateRange || "Not specified"} />
          <DetailRow icon={MapPin} label="Location" value={event.location?.address || "Not specified" } />
          <div className="flex items-center gap-3 p-4">
            <Users className="w-4 h-4 text-[var(--kBodyTextColor)] shrink-0" />
            <div className="flex-1">
              <div className="flex items-center justify-between text-sm mb-1.5">
                <span className="text-[var(--kBodyTextColor)]">Capacity</span>
                <span className="text-white font-medium">
                  {ticketsTaken}/{event.total_capacity} booked
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full rounded-full bg-[var(--kBlueColor)]"
                  style={{ width: `${percentClaimed}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="hidden md:flex items-center justify-between mt-8 rounded-2xl bg-[var(--kCardsColor)] p-5">
        <div>
          <p className="text-xs text-[var(--kBodyTextColor)]">Price</p>
          <p className="text-xl font-bold text-white">{priceLabel}</p>
        </div>
        <GetTicketsButton isSoldOut={event.is_sold_out} />
      </div>

      <div className="md:hidden fixed inset-x-0 bottom-16 z-40 px-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-4 rounded-2xl bg-[var(--kCardsColor)] ring-1 ring-white/10 shadow-2xl p-4">
          <div>
            <p className="text-[11px] text-[var(--kBodyTextColor)]">Price</p>
            <p className="text-lg font-bold text-white">{priceLabel}</p>
          </div>
          <GetTicketsButton isSoldOut={event.is_sold_out} />
        </div>
      </div>
    </div>
  );
}

function DetailRow({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Calendar;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-3 p-4">
      <Icon className="w-4 h-4 text-[var(--kBodyTextColor)] shrink-0" />
      <div className="flex-1 flex items-center justify-between gap-4">
        <span className="text-sm text-[var(--kBodyTextColor)]">{label}</span>
        <span className="text-sm text-white font-medium text-right">{value}</span>
      </div>
    </div>
  );
}

function GetTicketsButton({ isSoldOut }: { isSoldOut: boolean }) {
  return (
    <button
      disabled={isSoldOut}
      className="px-6 py-3 rounded-xl bg-[var(--kBlueColor)] text-white font-semibold hover:opacity-90 transition-opacity disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
    >
      {isSoldOut ? "Sold Out" : "Get Tickets"}
    </button>
  );
}

function LoadingState() {
  return (
    <div className="flex flex-col items-center justify-center py-24">
      <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[var(--kBlueColor)]" />
      <p className="text-[var(--kBodyTextColor)] mt-4">Loading event...</p>
    </div>
  );
}

function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-24 px-6 text-center">
      <AlertCircle className="w-14 h-14 text-red-400 mb-4" />
      <p className="text-lg font-semibold text-white mb-1">Error Loading Event</p>
      <p className="text-sm text-[var(--kBodyTextColor)] mb-6">{message}</p>
      <button
        onClick={onRetry}
        className="px-6 py-2.5 bg-[var(--kBlueColor)] text-white rounded-lg hover:opacity-90 transition-opacity font-semibold"
      >
        Retry
      </button>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-24 px-6 text-center">
      <CalendarX className="w-14 h-14 text-[var(--kBodyTextColor)] mb-4" />
      <p className="text-lg font-semibold text-white mb-1">Event Not Found</p>
      <p className="text-sm text-[var(--kBodyTextColor)]">
        The event you&apos;re looking for doesn&apos;t exist
      </p>
    </div>
  );
}
