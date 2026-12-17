'use client';

import React from 'react';
import Link from 'next/link';
import { QRCodeSVG } from 'qrcode.react';
import { Navbar } from '@/components/Navbar';
import { useBookingStore } from '@/store/bookingStore';
import { Calendar, MapPin, Ticket } from 'lucide-react';

export default function TicketsPage() {
  const { tickets } = useBookingStore();

  return (
    <div className="min-h-screen bg-[#08090d] text-white">
      <Navbar />

      <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black">My Tickets</h1>
            <p className="mt-1 text-xs text-zinc-400">Show your QR code at the theatre entrance</p>
          </div>
          <Link
            href="/"
            className="rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-white hover:bg-white/10"
          >
            Book another movie
          </Link>
        </div>

        {tickets.length === 0 ? (
          <div className="mt-12 rounded-2xl border border-dashed border-white/15 bg-[#10121a] p-12 text-center">
            <Ticket className="mx-auto h-10 w-10 text-zinc-600" />
            <h2 className="mt-3 text-lg font-bold text-white">No tickets yet</h2>
            <p className="mt-1 text-xs text-zinc-400">
              Pick a movie from the 3D panorama hero and book your seats!
            </p>
            <Link
              href="/"
              className="mt-5 inline-block rounded-full bg-amber-400 px-6 py-2.5 text-xs font-bold text-black"
            >
              Explore Now Showing
            </Link>
          </div>
        ) : (
          <div className="mt-8 space-y-6">
            {tickets.map((t) => (
              <div
                key={t.ticketId}
                className="flex flex-col sm:flex-row items-center justify-between gap-6 rounded-2xl border border-white/15 bg-[#10121a] p-6 shadow-2xl"
              >
                <div className="flex-1 space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-amber-400/15 px-2 py-0.5 text-[10px] font-bold text-amber-400">
                      CONFIRMED
                    </span>
                    <span className="font-mono text-xs text-zinc-400">{t.ticketId}</span>
                  </div>

                  <h2 className="text-2xl font-black text-white">{t.movieTitle}</h2>
                  <p className="text-xs text-zinc-300">
                    {t.language} · {t.format} · {t.certificate}
                  </p>

                  <div className="pt-2 space-y-1 text-xs text-zinc-400">
                    <p className="flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-amber-400" /> {t.theatreName} ({t.area})
                    </p>
                    <p className="flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-amber-400" /> {t.day} · {t.time}
                    </p>
                  </div>

                  <div className="pt-2 flex flex-wrap gap-1.5">
                    {t.seats.map((s) => (
                      <span
                        key={s.id}
                        className="rounded-md bg-white/10 px-2 py-0.5 text-xs font-bold text-white"
                      >
                        {s.id}
                      </span>
                    ))}
                  </div>

                  {t.snacks.length > 0 && (
                    <p className="text-[11px] text-zinc-400">
                      Snacks: {t.snacks.map((s) => `${s.name} (×${s.qty})`).join(', ')}
                    </p>
                  )}

                  <p className="pt-1 text-sm font-black text-amber-400">Paid: ₹{t.totalAmount}</p>
                </div>

                {/* QR Code */}
                <div className="flex flex-col items-center rounded-2xl bg-white p-4 text-black">
                  <QRCodeSVG
                    value={JSON.stringify({
                      id: t.ticketId,
                      movie: t.movieTitle,
                      seats: t.seats.map((s) => s.id),
                      time: t.time,
                    })}
                    size={128}
                  />
                  <span className="mt-2 font-mono text-[10px] font-bold tracking-wider text-zinc-700">
                    SCAN AT ENTRY
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
