import { NextRequest, NextResponse } from 'next/server';
import { getStoreSettings, saveStoreSettings } from '@/lib/settings';

export async function GET() {
  const settings = await getStoreSettings();
  return NextResponse.json({ settings });
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const settings = await saveStoreSettings(body);
    return NextResponse.json({ settings });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to save settings';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
