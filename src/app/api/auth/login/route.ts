import { NextResponse } from 'next/server';
import { createSessionToken, readUsers, verifyPassword } from '@/lib/auth';

export async function POST(req: Request) {
  try {
    const { email, password, rememberMe } = await req.json();
    const cleanEmail = String(email || '').trim().toLowerCase();

    if (!cleanEmail.includes('@') || !password) {
      return NextResponse.json({ error: 'Please enter both email and password.' }, { status: 400 });
    }

    const users = readUsers();
    const user = users.find((u) => u.email === cleanEmail);
    if (!user || !verifyPassword(password, user.passwordHash)) {
      return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 });
    }

    const token = createSessionToken({ id: user.id, name: user.name, email: user.email });
    const res = NextResponse.json({ user: { id: user.id, name: user.name, email: user.email } });
    res.cookies.set('cineverse_session', token, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: rememberMe ? 30 * 24 * 60 * 60 : 24 * 60 * 60,
    });
    return res;
  } catch {
    return NextResponse.json({ error: 'Login failed. Please try again.' }, { status: 500 });
  }
}
