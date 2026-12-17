'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { Navbar } from '@/components/Navbar';
import { LIVE_SHOWS, LiveShowItem } from '@/data/liveShows';
import { MOVIES } from '@/data/movies';
import { useBookingStore } from '@/store/bookingStore';
import { Calendar, MapPin, Sparkles } from 'lucide-react';
import { playClickFeedback } from '@/utils/feedback';

export function LiveCategoryPage({
  category,
  heading,
  subheading,
}: {
  category: 'events' | 'plays' | 'sports';
  heading: string;
  subheading: string;
}) {
  const router = useRouter();
  const { city, setBookingContext } = useBookingStore();
  const items = LIVE_SHOWS.filter((s) => s.category === category);

  const handleBook = (item: LiveShowItem) => {
    playClickFeedback();
    setBookingContext(
      MOVIES[0],
      {
        id: item.id,
        name: `${item.title} (${item.venue})`,
        area: city,
        distanceKm: 2.5,
        amenities: ['Dolby Atmos', '3D Hall'],
        shows: [],
      },
      {
        id: item.id,
        time: item.time,
        format: 'Atmos',
        language: 'Tamil',
        fillRatio: 0.35,
        priceMultiplier: 1,
      },
      item.date
    );
    router.push('/seats');
  };

  return (
    <div className="min-h-screen bg-[#08090d] text-white">
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex flex-col gap-2">
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-amber-400">
            <Sparkles className="h-3.5 w-3.5" /> Cineverse {category}
          </span>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight">{heading}</h1>
          <p className="text-sm text-zinc-400">{subheading} in {city}</p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
          {items.map((item) => (
            <div
              key={item.id}
              className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-white/10 bg-[#10121a] transition-all duration-300 hover:-translate-y-1 hover:border-amber-400/50"
            >
              <div className={`bg-gradient-to-br ${item.gradient} p-5`}>
                <span className="rounded-full bg-black/50 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-400">
                  {item.tag}
                </span>
                <h2 className="mt-4 text-xl font-black text-white">{item.title}</h2>
                <p className="mt-1 text-xs text-zinc-300">{item.subtitle}</p>
              </div>

              <div className="p-5 space-y-3">
                <div className="space-y-1 text-xs text-zinc-400">
                  <p className="flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-amber-400" /> {item.venue}
                  </p>
                  <p className="flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-amber-400" /> {item.date} · {item.time}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-white/10">
                  <span className="text-base font-black text-white">₹{item.price}</span>
                  <button
                    onClick={() => handleBook(item)}
                    className="rounded-xl bg-amber-400 px-4 py-2 text-xs font-bold text-black transition-transform group-hover:scale-105"
                  >
                    Pick 3D Seats →
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
