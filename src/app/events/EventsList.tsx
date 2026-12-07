import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { MapPin, Ticket } from "lucide-react";
import { Event, EventsResponse } from "@/types/event";
import { formatEventDateBadge, formatEventPrice } from "@/lib/utils/event-format";

const MOCK_EVENTS_RESPONSE: EventsResponse = {
  count: 2,
  next: null,
  previous: null,
  events: [
    {
      id: 9001,
      title: "Doha Sunset Rooftop Sessions",
      slug: "doha-sunset-rooftop-sessions",
      start_date: "2027-01-16T18:00:00+03:00",
      end_date: "2027-01-16T22:00:00+03:00",
      ticket_price: "120.00",
      total_capacity: 180,
      status: "published",
      location_id: 1,
      location: null,
      cover_image: { file: "/images/restaurant-outdoor.jpg" },
      location_name: "West Bay, Doha",
      tickets_available: 42,
      is_sold_out: false,
      created_at: "2026-12-01T10:00:00+03:00",
    },
    {
      id: 9002,
      title: "Mia Park Weekend Food Market",
      slug: "mia-park-weekend-food-market",
      start_date: "2027-02-06T15:00:00+03:00",
      end_date: "2027-02-06T21:00:00+03:00",
      ticket_price: "0",
      total_capacity: 500,
      status: "published",
      location_id: 2,
      location: null,
      cover_image: { file: "/images/mia-park.jpg" },
      location_name: "Mia Park, Doha",
      tickets_available: 216,
      is_sold_out: false,
      created_at: "2026-12-01T10:00:00+03:00",
    },
  ],
};

export default function EventsList() {
  const events: Event[] = MOCK_EVENTS_RESPONSE.events;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
      {events.map((event) => (
        <EventCard key={event.id} event={event} />
      ))}
    </div>
  );
}

function EventCard({ event }: { event: Event }) {
  const dateBadge = formatEventDateBadge(event.start_date);
  const priceLabel = formatEventPrice(event.ticket_price);

  return (
    <motion.div whileHover={{ y: -6 }} transition={{ type: "spring", stiffness: 300, damping: 22 }}>
      <Link
        href={`/event-detail/${event.id}`}
        className="group block rounded-3xl overflow-hidden bg-[var(--kCardsColor)] ring-1 ring-white/10 hover:ring-white/20 shadow-lg hover:shadow-2xl hover:shadow-black/40 transition-all"
      >
        <div className="relative w-full aspect-[16/10] bg-gray-900">
          {event.cover_image?.file && (
            <Image
              src={event.cover_image.file}
              alt={event.title}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-105"
              sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
            />
          )}

          {dateBadge && (
            <div className="absolute top-3 left-3 rounded-xl bg-white/90 backdrop-blur-md px-2.5 py-1.5 text-center shadow-lg leading-none">
              <div className="text-[10px] font-bold text-red-500 tracking-wide">{dateBadge.month}</div>
              <div className="text-base font-extrabold text-black">{dateBadge.day}</div>
            </div>
          )}

          {event.is_sold_out && (
            <div className="absolute top-3 right-3 rounded-full bg-black/70 backdrop-blur-md px-3 py-1 text-xs font-semibold text-white ring-1 ring-white/20">
              Sold Out
            </div>
          )}
        </div>

        <div className="p-4">
          <div className="inline-flex items-center gap-1 text-[var(--kBodyTextColor)] max-w-full">
            <MapPin className="w-3 h-3 shrink-0" />
            <span className="text-[11px] truncate">{event.location_name}</span>
          </div>
          <h3 className="text-white font-bold leading-snug line-clamp-2 mt-1 mb-3">{event.title}</h3>

          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-white">{priceLabel}</span>

            {!event.is_sold_out && (
              <span className="inline-flex items-center gap-1 text-xs text-[var(--kBodyTextColor)]">
                <Ticket className="w-3.5 h-3.5" />
                {event.tickets_available} left
              </span>
            )}

            <span className="text-xs font-semibold text-[var(--kBlueColor)] group-hover:underline">
              View Details
            </span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
