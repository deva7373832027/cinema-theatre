'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { Navbar } from '@/components/Navbar';
import { SNACKS } from '@/data/snacks';
import { useBookingStore } from '@/store/bookingStore';
import { ArrowLeft, ArrowRight, Minus, Plus } from 'lucide-react';

export default function SnacksPage() {
  const router = useRouter();
  const { selectedSeats, snacksCart, updateSnack } = useBookingStore();

  const seatTotal = selectedSeats.reduce((sum, s) => sum + s.price, 0);
  const snacksTotal = Object.entries(snacksCart).reduce((sum, [id, qty]) => {
    const item = SNACKS.find((s) => s.id === id);
    return sum + (item ? item.price * qty : 0);
  }, 0);

  return (
    <div className="min-h-screen bg-[#08090d] text-white">
      <Navbar />

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => router.back()}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/5 hover:bg-white/15"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <div>
              <h1 className="text-2xl font-black">Grab a bite before the show</h1>
              <p className="text-xs text-zinc-400">Delivered right to your seat or ready for express pickup</p>
            </div>
          </div>

          <button
            onClick={() => router.push('/checkout')}
            className="text-xs font-semibold text-zinc-400 hover:text-white"
          >
            Skip snacks →
          </button>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {SNACKS.map((item) => {
            const qty = snacksCart[item.id] || 0;
            return (
              <div
                key={item.id}
                className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#10121a] p-4"
              >
                <div>
                  <div
                    className={`flex h-28 items-center justify-center rounded-xl bg-gradient-to-br ${item.gradient} text-5xl relative`}
                  >
                    {item.emoji}
                    {item.tag && (
                      <span className="absolute right-2 top-2 rounded-full bg-amber-400 px-2.5 py-0.5 text-[10px] font-bold text-black">
                        {item.tag}
                      </span>
                    )}
                  </div>
                  <h3 className="mt-3 text-sm font-bold text-white">{item.name}</h3>
                  <p className="mt-1 text-xs text-zinc-400">{item.description}</p>
                </div>

                <div className="mt-4 flex items-center justify-between">
                  <span className="text-sm font-black text-white">₹{item.price}</span>
                  {qty === 0 ? (
                    <button
                      onClick={() => updateSnack(item.id, 1)}
                      className="rounded-full border border-amber-400/50 bg-amber-400/10 px-4 py-1.5 text-xs font-bold text-amber-400 hover:bg-amber-400 hover:text-black transition-colors"
                    >
                      + Add
                    </button>
                  ) : (
                    <div className="flex items-center gap-2 rounded-full bg-amber-400 px-2.5 py-1 text-black">
                      <button onClick={() => updateSnack(item.id, -1)}>
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-4 text-center text-xs font-bold">{qty}</span>
                      <button onClick={() => updateSnack(item.id, 1)}>
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Sticky Bottom Bar */}
        <div className="mt-8 flex items-center justify-between rounded-2xl border border-white/15 bg-[#12141c] p-4">
          <div>
            <p className="text-xs text-zinc-400">
              Tickets: ₹{seatTotal} · Snacks: ₹{snacksTotal}
            </p>
            <p className="text-lg font-black text-white">Total: ₹{seatTotal + snacksTotal}</p>
          </div>
          <button
            onClick={() => router.push('/checkout')}
            className="flex items-center gap-2 rounded-xl bg-amber-400 px-6 py-3 text-xs font-black uppercase tracking-wider text-black hover:bg-amber-300"
          >
            Review & Pay <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </main>
    </div>
  );
}
