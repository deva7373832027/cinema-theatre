import { NextResponse } from 'next/server';
import { createSessionToken, hashPassword, readUsers, writeUsers } from '@/lib/auth';

export async function POST(req: Request) {
  try {
    const { name, email, password } = await req.json();
    const cleanEmail = String(email || '').trim().toLowerCase();
    const cleanName = String(name || '').trim();

    if (!cleanName || !cleanEmail.includes('@') || String(password || '').length < 6) {
      return NextResponse.json(
        { error: 'Please provide a valid name, email, and password (min 6 characters).' },
        { status: 400 }
      );
    }

    const users = readUsers();
    if (users.some((u) => u.email === cleanEmail)) {
      return NextResponse.json({ error: 'An account with this email already exists.' }, { status: 409 });
    }

    const newUser = {
      id: `usr_${Date.now()}`,
      name: cleanName,
      email: cleanEmail,
      passwordHash: hashPassword(password),
      createdAt: new Date().toISOString(),
    };

    users.push(newUser);
    writeUsers(users);

    const token = createSessionToken({ id: newUser.id, name: newUser.name, email: newUser.email });
    const res = NextResponse.json({ user: { id: newUser.id, name: newUser.name, email: newUser.email } });
    res.cookies.set('cineverse_session', token, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 7 * 24 * 60 * 60,
    });
    return res;
  } catch {
    return NextResponse.json({ error: 'Signup failed. Please try again.' }, { status: 500 });
  }
}
