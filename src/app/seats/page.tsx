'use client';

import React, { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Eye, Lightbulb, Minus, Plus, Sparkles, Volume2, VolumeX, Zap } from 'lucide-react';
import { CinemaHall3D, CameraPreset, HallSeat } from '@/components/CinemaHall3D';
import { SeatCategory, useBookingStore } from '@/store/bookingStore';
import { MOVIES } from '@/data/movies';
import {
  playCameraWhooshFeedback,
  playClickFeedback,
  playSeatSelectFeedback,
  playSuccessFeedback,
} from '@/utils/feedback';

const ROW_CONFIG: { row: string; category: SeatCategory; price: number; isCouple?: boolean }[] = [
  { row: 'A', category: 'Classic', price: 160 },
  { row: 'B', category: 'Classic', price: 160 },
  { row: 'C', category: 'Classic', price: 160 },
  { row: 'D', category: 'Prime', price: 240 },
  { row: 'E', category: 'Prime', price: 240 },
  { row: 'F', category: 'Prime', price: 240 },
  { row: 'G', category: 'Prime', price: 240 },
  { row: 'H', category: 'Balcony', price: 320 },
  { row: 'I', category: 'Balcony', price: 320 },
  { row: 'J', category: 'Royal Recliner', price: 550, isCouple: true },
];

export default function SeatsPage() {
  const router = useRouter();
  const {
    selectedMovie,
    selectedTheatre,
    selectedShow,
    selectedDay,
    selectedSeats,
    toggleSeat,
    setSeats,
  } = useBookingStore();

  const movie = selectedMovie || MOVIES[0];
  const [preset, setPreset] = useState<CameraPreset>('overview');
  const [seatTarget, setSeatTarget] = useState<[number, number, number] | null>(null);
  const [houseLights, setHouseLights] = useState(true);
  const [rgbLights, setRgbLights] = useState(true);
  const [videoMuted, setVideoMuted] = useState(false);
  const [quickCount, setQuickCount] = useState(2);
  const [filterCategory, setFilterCategory] = useState<SeatCategory | null>(null);

  // Generate 3D hall seats deterministically (alphabet rows A-J, columns 1-14)
  const hallSeats: HallSeat[] = useMemo(() => {
    const seats: HallSeat[] = [];
    const fillRatio = selectedShow?.fillRatio ?? 0.32;

    ROW_CONFIG.forEach((cfg, rIdx) => {
      const z = -3.8 + rIdx * 1.15;
      const y = rIdx >= 7 ? 1.85 + (rIdx - 7) * 0.48 : rIdx * 0.22;
      const cols = cfg.isCouple ? 10 : 14;

      for (let c = 1; c <= cols; c++) {
        const offset = c <= cols / 2 ? -0.65 : 0.65;
        const x = (c - (cols + 1) / 2) * (cfg.isCouple ? 0.92 : 0.72) + offset;
        const hash = ((rIdx * 31 + c * 17) % 100) / 100;
        const isSold = hash < fillRatio * 0.75;
        const pairNum = cfg.isCouple ? (c % 2 === 1 ? c + 1 : c - 1) : undefined;

        seats.push({
          id: `${cfg.row}${c}`,
          row: cfg.row,
          number: c,
          category: cfg.category,
          price: cfg.price,
          isCouple: cfg.isCouple,
          pairId: pairNum ? `${cfg.row}${pairNum}` : undefined,
          x,
          y,
          z,
          isSold,
        });
      }
    });
    return seats;
  }, [selectedShow]);

  const selectedIds = useMemo(() => new Set(selectedSeats.map((s) => s.id)), [selectedSeats]);

  const handleSeatClick = (seat: HallSeat) => {
    const willSelect = !selectedIds.has(seat.id);
    playSeatSelectFeedback(willSelect);
    const pairSeat = seat.pairId ? hallSeats.find((s) => s.id === seat.pairId) : undefined;
    toggleSeat(seat, pairSeat);
    setSeatTarget([seat.x, seat.y, seat.z]);
  };

  const handlePresetChange = (next: CameraPreset) => {
    playCameraWhooshFeedback();
    setPreset(next);
  };

  const handleBestSeats = () => {
    let bestScore = Infinity;
    let bestWindow: HallSeat[] = [];

    ROW_CONFIG.forEach((cfg, rIdx) => {
      if (filterCategory && cfg.category !== filterCategory) return;
      const rowSeats = hallSeats.filter((s) => s.row === cfg.row);
      const cols = rowSeats.length;

      for (let i = 0; i <= cols - quickCount; i++) {
        const window = rowSeats.slice(i, i + quickCount);
        if (window.some((s) => s.isSold)) continue;
        const crossesAisle = window.some((s) => s.number <= cols / 2) && window.some((s) => s.number > cols / 2);
        if (crossesAisle) continue;
        if (cfg.isCouple && quickCount % 2 !== 0) continue;

        const avgX = window.reduce((sum, s) => sum + s.x, 0) / window.length;
        const distFromCentre = Math.abs(avgX);
        const sweetSpotRow = 5;
        const distFromSweetSpot = Math.abs(rIdx - sweetSpotRow) * (cfg.category === 'Balcony' ? 0.7 : 1);
        const score = distFromCentre * 1.2 + distFromSweetSpot;

        if (score < bestScore) {
          bestScore = score;
          bestWindow = window;
        }
      }
    });

    if (bestWindow.length > 0) {
      playSuccessFeedback();
      setSeats(bestWindow);
      setSeatTarget([bestWindow[0].x, bestWindow[0].y, bestWindow[0].z]);
      setPreset('seat');
    }
  };

  const seatTotal = selectedSeats.reduce((sum, s) => sum + s.price, 0);

  return (
    <div className="flex h-screen flex-col bg-[#08090d] text-white overflow-hidden">
      {/* Top Bar */}
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-white/10 bg-[#0c0e14] px-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              playClickFeedback();
              router.back();
            }}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/5 hover:bg-white/15"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div>
            <h1 className="text-sm font-black tracking-wide text-white">{movie.title}</h1>
            <p className="text-[11px] text-zinc-400">
              {selectedTheatre?.name || 'PVR: Palazzo'} · {selectedDay} · {selectedShow?.time || '06:30 PM'} ·{' '}
              {selectedShow?.format || '2D'}
            </p>
          </div>
        </div>
        <span className="rounded border border-white/15 px-2 py-0.5 text-[10px] font-semibold text-zinc-300">
          {movie.certificate}
        </span>
      </header>

      {/* Main Content */}
      <div className="flex flex-1 flex-col lg:flex-row overflow-hidden">
        {/* 3D Canvas Area */}
        <div className="relative flex-1 bg-black">
          {/* Camera Presets */}
          <div className="absolute left-4 top-4 z-10 flex flex-wrap gap-1.5 rounded-full border border-white/10 bg-black/70 p-1 backdrop-blur-md">
            {(
              [
                ['overview', 'Overview'],
                ['stage', 'From stage'],
                ['balcony', 'Balcony'],
                ['birdsEye', "Bird's eye"],
                ['tour', '▶ Tour'],
              ] as [CameraPreset, string][]
            ).map(([key, label]) => (
              <button
                key={key}
                onClick={() => handlePresetChange(key)}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                  preset === key ? 'bg-white text-black' : 'text-zinc-300 hover:bg-white/10'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Bottom Controls */}
          <div className="absolute bottom-4 right-4 z-10 flex flex-wrap items-center gap-2">
            {seatTarget && (
              <button
                onClick={() => handlePresetChange('seat')}
                className="flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-400/20 px-3 py-1.5 text-xs font-semibold text-amber-300 backdrop-blur-md hover:bg-amber-400/30"
              >
                <Eye className="h-3.5 w-3.5" /> View from seat
              </button>
            )}
            <button
              onClick={() => {
                playClickFeedback();
                setVideoMuted(!videoMuted);
              }}
              className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold backdrop-blur-md transition-colors ${
                !videoMuted
                  ? 'border-emerald-400/60 bg-emerald-500/20 text-emerald-300'
                  : 'border-white/15 bg-black/70 text-zinc-300'
              }`}
            >
              {videoMuted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
              {videoMuted ? 'Video Sound Off' : 'Video Sound On'}
            </button>
            <button
              onClick={() => {
                playClickFeedback();
                setRgbLights(!rgbLights);
              }}
              className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold backdrop-blur-md transition-colors ${
                rgbLights
                  ? 'border-sky-400/60 bg-sky-500/20 text-sky-300'
                  : 'border-white/15 bg-black/70 text-zinc-400'
              }`}
            >
              <Zap className="h-3.5 w-3.5" /> Auto RGB
            </button>
            <button
              onClick={() => {
                playClickFeedback();
                setHouseLights(!houseLights);
              }}
              className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold backdrop-blur-md transition-colors ${
                houseLights
                  ? 'border-white bg-white text-black'
                  : 'border-white/15 bg-black/70 text-zinc-300'
              }`}
            >
              <Lightbulb className="h-3.5 w-3.5" /> House lights
            </button>
          </div>

          <CinemaHall3D
            seats={hallSeats}
            selectedSeatIds={selectedIds}
            onSeatClick={handleSeatClick}
            preset={preset}
            seatTarget={seatTarget}
            houseLights={houseLights}
            rgbLights={rgbLights}
            videoMuted={videoMuted}
            showFanCelebration={movie.id === 'jailer-2'}
            screenColor={movie.accentColor}
            videoUrl={movie.trailerVideoUrl}
            youtubeId={movie.youtubeTrailerId}
          />
        </div>

        {/* Right Sidebar */}
        <aside className="flex w-full lg:w-88 shrink-0 flex-col justify-between border-t lg:border-t-0 lg:border-l border-white/10 bg-[#0c0e14] p-4 overflow-y-auto">
          <div className="space-y-4">
            <div>
              <h2 className="text-[11px] font-bold uppercase tracking-widest text-zinc-400">Seat Classes</h2>
              <div className="mt-2 space-y-2">
                {(
                  [
                    ['Royal Recliner', 550, 'border-amber-400', 'Rows J · Motorised recliners'],
                    ['Balcony', 320, 'border-purple-500', 'Rows H-I · Elevated centre view'],
                    ['Prime', 240, 'border-emerald-500', 'Rows D-G · Sound & picture sweet spot'],
                    ['Classic', 160, 'border-blue-500', 'Rows A-C · Big screen energy'],
                  ] as [SeatCategory, number, string, string][]
                ).map(([cat, price, borderCls, desc]) => (
                  <button
                    key={cat}
                    onClick={() => {
                      playClickFeedback();
                      setFilterCategory(filterCategory === cat ? null : cat);
                    }}
                    className={`flex w-full items-center justify-between rounded-xl border bg-white/[0.03] p-2.5 text-left transition-colors ${
                      filterCategory === cat ? 'border-amber-400 bg-amber-400/10' : 'border-white/10 hover:bg-white/5'
                    }`}
                  >
                    <div className={`border-l-2 pl-2.5 ${borderCls}`}>
                      <p className="text-xs font-bold text-white">{cat}</p>
                      <p className="text-[10px] text-zinc-400">{desc}</p>
                    </div>
                    <span className="text-xs font-bold text-white">₹{price}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Quick Pick */}
            <div>
              <h2 className="text-[11px] font-bold uppercase tracking-widest text-zinc-400">Quick Pick</h2>
              <div className="mt-2 flex items-center gap-2">
                <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-2.5 py-1.5">
                  <button
                    onClick={() => {
                      playClickFeedback();
                      setQuickCount(Math.max(1, quickCount - 1));
                    }}
                    className="text-zinc-400 hover:text-white"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-4 text-center text-xs font-bold">{quickCount}</span>
                  <button
                    onClick={() => {
                      playClickFeedback();
                      setQuickCount(Math.min(6, quickCount + 1));
                    }}
                    className="text-zinc-400 hover:text-white"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <button
                  onClick={handleBestSeats}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-white py-2 text-xs font-bold text-black transition-transform hover:scale-[1.02]"
                >
                  <Sparkles className="h-3.5 w-3.5" /> Best {quickCount} seats
                </button>
              </div>
            </div>

            {/* Selected Seats */}
            <div>
              <h2 className="text-[11px] font-bold uppercase tracking-widest text-zinc-400">Your Seats</h2>
              {selectedSeats.length === 0 ? (
                <p className="mt-2 rounded-xl border border-dashed border-white/10 p-3 text-center text-xs text-zinc-500">
                  Click any seat in the 3D hall, or let us pick the best ones.
                </p>
              ) : (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {selectedSeats.map((s) => (
                    <span
                      key={s.id}
                      className="rounded-lg bg-teal-400/15 border border-teal-400/40 px-2.5 py-1 text-xs font-bold text-teal-300"
                    >
                      {s.id} · ₹{s.price}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Checkout Footer */}
          <div className="mt-4 border-t border-white/10 pt-3">
            <div className="flex items-center justify-between text-xs text-zinc-400">
              <span>{selectedSeats.length} tickets</span>
              <span className="text-lg font-black text-white">₹{seatTotal}</span>
            </div>
            <button
              disabled={selectedSeats.length === 0}
              onClick={() => {
                playClickFeedback();
                router.push('/snacks');
              }}
              className="mt-3 w-full rounded-xl bg-amber-400 py-3 text-xs font-black uppercase tracking-wider text-black transition-all disabled:cursor-not-allowed disabled:bg-zinc-800 disabled:text-zinc-500 hover:bg-amber-300"
            >
              Continue · Add Snacks
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
