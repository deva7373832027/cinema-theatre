import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'CINEVERSE · Next-Gen 3D Movie Ticket Booking',
  description: '3D panorama hero, real-time 3D cinema hall seat picker, and instant QR tickets.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="bg-[#08090d] text-white antialiased">{children}</body>
    </html>
  );
}
