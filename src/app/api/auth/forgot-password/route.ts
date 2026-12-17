import { NextResponse } from 'next/server';
import { hashPassword, readUsers, writeUsers } from '@/lib/auth';

export async function POST(req: Request) {
  try {
    const { email, newPassword } = await req.json();
    const cleanEmail = String(email || '').trim().toLowerCase();

    if (!cleanEmail.includes('@') || String(newPassword || '').length < 6) {
      return NextResponse.json(
        { error: 'Provide a valid email and a new password (min 6 characters).' },
        { status: 400 }
      );
    }

    const users = readUsers();
    const idx = users.findIndex((u) => u.email === cleanEmail);
    if (idx === -1) {
      return NextResponse.json({ error: 'No account found with that email address.' }, { status: 404 });
    }

    users[idx].passwordHash = hashPassword(newPassword);
    writeUsers(users);

    return NextResponse.json({ message: 'Password reset successful. You can now sign in.' });
  } catch {
    return NextResponse.json({ error: 'Password reset failed.' }, { status: 500 });
  }
}
