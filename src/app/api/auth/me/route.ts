import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { verifySessionToken } from '@/lib/auth';

export async function GET() {
  const cookieStore = await cookies();
  const token = cookieStore.get('cineverse_session')?.value;
  if (!token) {
    return NextResponse.json({ user: null });
  }
  const user = verifySessionToken(token);
  return NextResponse.json({ user });
}
