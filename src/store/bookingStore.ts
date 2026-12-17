'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { City, Movie, Showtime, Theatre } from '@/data/movies';
import { SNACKS } from '@/data/snacks';

export type SeatCategory = 'Royal Recliner' | 'Balcony' | 'Prime' | 'Classic';

export interface SeatInfo {
  id: string; // e.g., "G7"
  row: string;
  number: number;
  category: SeatCategory;
  price: number;
  isCouple?: boolean;
}

export interface BookedTicket {
  ticketId: string;
  movieId: string;
  movieTitle: string;
  language: string;
  certificate: string;
  theatreName: string;
  area: string;
  day: string;
  time: string;
  format: string;
  seats: SeatInfo[];
  snacks: { name: string; qty: number; price: number }[];
  totalAmount: number;
  bookedAt: string;
}

interface BookingState {
  city: City;
  selectedDay: string;
  selectedMovie: Movie | null;
  selectedTheatre: Theatre | null;
  selectedShow: Showtime | null;
  selectedSeats: SeatInfo[];
  snacksCart: Record<string, number>;
  tickets: BookedTicket[];

  setCity: (city: City) => void;
  setSelectedDay: (day: string) => void;
  setBookingContext: (movie: Movie, theatre: Theatre, show: Showtime, day: string) => void;
  toggleSeat: (seat: SeatInfo, pairSeat?: SeatInfo) => void;
  setSeats: (seats: SeatInfo[]) => void;
  clearSeats: () => void;
  updateSnack: (snackId: string, delta: number) => void;
  completeBooking: () => BookedTicket | null;
  resetCurrentBooking: () => void;
}

export const useBookingStore = create<BookingState>()(
  persist(
    (set, get) => ({
      city: 'Chennai',
      selectedDay: 'Today, 29 Oct',
      selectedMovie: null,
      selectedTheatre: null,
      selectedShow: null,
      selectedSeats: [],
      snacksCart: {},
      tickets: [],

      setCity: (city) => set({ city }),
      setSelectedDay: (selectedDay) => set({ selectedDay }),

      setBookingContext: (movie, theatre, show, day) =>
        set({
          selectedMovie: movie,
          selectedTheatre: theatre,
          selectedShow: show,
          selectedDay: day,
          selectedSeats: [],
          snacksCart: {},
        }),

      toggleSeat: (seat, pairSeat) =>
        set((state) => {
          const exists = state.selectedSeats.some((s) => s.id === seat.id);
          if (exists) {
            const removeIds = new Set([seat.id, ...(pairSeat ? [pairSeat.id] : [])]);
            return {
              selectedSeats: state.selectedSeats.filter((s) => !removeIds.has(s.id)),
            };
          }
          const toAdd = pairSeat ? [seat, pairSeat] : [seat];
          if (state.selectedSeats.length + toAdd.length > 8) {
            return state; // max 8 seats
          }
          return {
            selectedSeats: [...state.selectedSeats, ...toAdd],
          };
        }),

      setSeats: (seats) => set({ selectedSeats: seats }),
      clearSeats: () => set({ selectedSeats: [] }),

      updateSnack: (snackId, delta) =>
        set((state) => {
          const current = state.snacksCart[snackId] || 0;
          const next = Math.max(0, Math.min(10, current + delta));
          const updated = { ...state.snacksCart };
          if (next === 0) {
            delete updated[snackId];
          } else {
            updated[snackId] = next;
          }
          return { snacksCart: updated };
        }),

      completeBooking: () => {
        const state = get();
        if (!state.selectedMovie || !state.selectedTheatre || !state.selectedShow || state.selectedSeats.length === 0) {
          return null;
        }
        const seatTotal = state.selectedSeats.reduce((sum, s) => sum + s.price, 0);
        const snacksList = Object.entries(state.snacksCart)
          .map(([id, qty]) => {
            const item = SNACKS.find((s) => s.id === id);
            return item ? { name: item.name, qty, price: item.price * qty } : null;
          })
          .filter(Boolean) as { name: string; qty: number; price: number }[];
        const snacksTotal = snacksList.reduce((sum, s) => sum + s.price, 0);
        const convenienceFee = Math.round(seatTotal * 0.12);
        const totalAmount = seatTotal + snacksTotal + convenienceFee;

        const ticket: BookedTicket = {
          ticketId: `CV-${Math.random().toString(36).substring(2, 6).toUpperCase()}-${Date.now().toString().slice(-4)}`,
          movieId: state.selectedMovie.id,
          movieTitle: state.selectedMovie.title,
          language: state.selectedShow.language,
          certificate: state.selectedMovie.certificate,
          theatreName: state.selectedTheatre.name,
          area: state.selectedTheatre.area,
          day: state.selectedDay,
          time: state.selectedShow.time,
          format: state.selectedShow.format,
          seats: state.selectedSeats,
          snacks: snacksList,
          totalAmount,
          bookedAt: new Date().toLocaleString(),
        };

        set((prev) => ({
          tickets: [ticket, ...prev.tickets],
        }));

        return ticket;
      },

      resetCurrentBooking: () =>
        set({
          selectedSeats: [],
          snacksCart: {},
        }),
    }),
    {
      name: 'cineverse-storage',
      partialize: (state) => ({
        city: state.city,
        tickets: state.tickets,
      }),
    }
  )
);
