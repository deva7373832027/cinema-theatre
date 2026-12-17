'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Navbar } from '@/components/Navbar';
import { SNACKS } from '@/data/snacks';
import { useBookingStore } from '@/store/bookingStore';
import { ArrowLeft, CheckCircle2, CreditCard, ShieldCheck, Smartphone, Wallet } from 'lucide-react';

export default function CheckoutPage() {
  const router = useRouter();
  const {
    selectedMovie,
    selectedTheatre,
    selectedShow,
    selectedDay,
    selectedSeats,
    snacksCart,
    completeBooking,
  } = useBookingStore();

  const [payMethod, setPayMethod] = useState<'upi' | 'card' | 'wallet'>('upi');
  const [paying, setPaying] = useState(false);

  const seatTotal = selectedSeats.reduce((sum, s) => sum + s.price, 0);
  const snacksList = Object.entries(snacksCart)
    .map(([id, qty]) => {
      const item = SNACKS.find((s) => s.id === id);
      return item ? { ...item, qty } : null;
    })
    .filter(Boolean) as (typeof SNACKS[number] & { qty: number })[];
  const snacksTotal = snacksList.reduce((sum, s) => sum + s.price * s.qty, 0);
  const convenienceFee = Math.round(seatTotal * 0.12);
  const grandTotal = seatTotal + snacksTotal + convenienceFee;

  const handlePay = () => {
    setPaying(true);
    setTimeout(() => {
      completeBooking();
      router.push('/tickets');
    }, 650);
  };

  if (!selectedMovie || selectedSeats.length === 0) {
    return (
      <div className="min-h-screen bg-[#08090d] text-white">
        <Navbar />
        <div className="mx-auto max-w-xl px-4 py-20 text-center">
          <p className="text-zinc-400">No active booking found.</p>
          <button
            onClick={() => router.push('/')}
            className="mt-4 rounded-full bg-amber-400 px-6 py-2.5 text-xs font-bold text-black"
          >
            Explore Movies
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#08090d] text-white">
      <Navbar />

      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        <div className="flex items-center gap-3">
          <button
            onClick={() => router.back()}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/5 hover:bg-white/15"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <h1 className="text-2xl font-black">Review & Pay</h1>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-5">
          {/* Payment Methods */}
          <div className="md:col-span-3 space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-widest text-zinc-400">Select Payment Method</h2>
            {(
              [
                ['upi', 'UPI (GPay, PhonePe, Paytm)', Smartphone],
                ['card', 'Credit / Debit Card', CreditCard],
                ['wallet', 'Cineverse Wallet', Wallet],
              ] as const
            ).map(([id, label, Icon]) => (
              <button
                key={id}
                onClick={() => setPayMethod(id)}
                className={`flex w-full items-center justify-between rounded-2xl border p-4 text-left transition-all ${
                  payMethod === id
                    ? 'border-amber-400 bg-amber-400/10'
                    : 'border-white/10 bg-[#10121a] hover:bg-white/5'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`h-5 w-5 ${payMethod === id ? 'text-amber-400' : 'text-zinc-400'}`} />
                  <span className="text-sm font-semibold text-white">{label}</span>
                </div>
                {payMethod === id && <CheckCircle2 className="h-5 w-5 text-amber-400" />}
              </button>
            ))}

            <div className="flex items-center gap-2 pt-2 text-xs text-zinc-500">
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
              <span>256-bit encrypted demo checkout · Instant QR ticket generation</span>
            </div>
          </div>

          {/* Order Summary */}
          <div className="md:col-span-2 rounded-2xl border border-white/10 bg-[#10121a] p-5">
            <h2 className="text-sm font-black text-white">{selectedMovie.title}</h2>
            <p className="mt-0.5 text-xs text-zinc-400">
              {selectedTheatre?.name} · {selectedDay} · {selectedShow?.time} ({selectedShow?.format})
            </p>

            <div className="mt-4 space-y-2 border-t border-white/10 pt-4 text-xs">
              <div className="flex justify-between">
                <span className="text-zinc-400">
                  Seats ({selectedSeats.map((s) => s.id).join(', ')})
                </span>
                <span className="font-semibold">₹{seatTotal}</span>
              </div>

              {snacksList.map((s) => (
                <div key={s.id} className="flex justify-between">
                  <span className="text-zinc-400">
                    {s.name} × {s.qty}
                  </span>
                  <span className="font-semibold">₹{s.price * s.qty}</span>
                </div>
              ))}

              <div className="flex justify-between">
                <span className="text-zinc-400">Convenience fee</span>
                <span className="font-semibold">₹{convenienceFee}</span>
              </div>

              <div className="flex justify-between border-t border-white/10 pt-3 text-base font-black text-white">
                <span>Total Payable</span>
                <span className="text-amber-400">₹{grandTotal}</span>
              </div>
            </div>

            <button
              onClick={handlePay}
              disabled={paying}
              className="mt-5 w-full rounded-xl bg-amber-400 py-3 text-xs font-black uppercase tracking-wider text-black transition-transform hover:scale-[1.02] disabled:opacity-60"
            >
              {paying ? 'Generating QR Ticket...' : `Pay ₹${grandTotal}`}
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
