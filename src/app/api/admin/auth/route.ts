import { NextRequest, NextResponse } from 'next/server';
import {
  ADMIN_COOKIE_NAME,
  createAdminSessionToken,
  hashPassword,
  verifyAdminSessionToken,
} from '@/lib/admin-auth';
import { getAdminCredentials, updateAdminCredentials } from '@/lib/settings';

export async function GET(req: NextRequest) {
  const token = req.cookies.get(ADMIN_COOKIE_NAME)?.value;
  const session = await verifyAdminSessionToken(token);
  if (!session.valid) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }
  const creds = await getAdminCredentials();
  return NextResponse.json({ authenticated: true, email: creds.email });
}

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json();
    if (!email || !password) {
      return NextResponse.json(
        { error: 'Please enter both email and password.' },
        { status: 400 }
      );
    }

    const creds = await getAdminCredentials();
    const inputHash = await hashPassword(String(password));

    if (
      String(email).trim().toLowerCase() !== creds.email.toLowerCase() ||
      inputHash !== creds.passwordHash
    ) {
      return NextResponse.json(
        { error: 'Invalid admin email or password.' },
        { status: 401 }
      );
    }

    const token = await createAdminSessionToken(creds.email);
    const res = NextResponse.json({ ok: true, email: creds.email });
    res.cookies.set(ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 7 * 24 * 3600,
    });
    return res;
  } catch {
    return NextResponse.json({ error: 'Authentication failed.' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  const token = req.cookies.get(ADMIN_COOKIE_NAME)?.value;
  const session = await verifyAdminSessionToken(token);
  if (!session.valid) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { currentPassword, newEmail, newPassword } = await req.json();
    const creds = await getAdminCredentials();
    const currentHash = await hashPassword(String(currentPassword || ''));

    if (currentHash !== creds.passwordHash) {
      return NextResponse.json(
        { error: 'Current password is incorrect.' },
        { status: 400 }
      );
    }
    if (!newPassword || String(newPassword).length < 6) {
      return NextResponse.json(
        { error: 'New password must be at least 6 characters.' },
        { status: 400 }
      );
    }

    const updated = await updateAdminCredentials(
      newEmail || creds.email,
      String(newPassword)
    );
    const freshToken = await createAdminSessionToken(updated.email);
    const res = NextResponse.json({ ok: true, email: updated.email });
    res.cookies.set(ADMIN_COOKIE_NAME, freshToken, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 7 * 24 * 3600,
    });
    return res;
  } catch {
    return NextResponse.json(
      { error: 'Failed to update admin credentials.' },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(ADMIN_COOKIE_NAME, '', {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  });
  return res;
}
