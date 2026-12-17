import React, { Suspense } from 'react';
import { MovieDetailClient } from '@/components/MovieDetailClient';

async function MovieDetailLoader({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <MovieDetailClient id={id} />;
}

export default function MovieDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#08090d]" />}>
      <MovieDetailLoader params={params} />
    </Suspense>
  );
}
