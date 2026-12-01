import { NextRequest, NextResponse } from 'next/server';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const ALLOWED_EXTENSIONS = new Set([
  '.jpg',
  '.jpeg',
  '.png',
  '.webp',
  '.gif',
  '.svg',
  '.avif',
  '.ico',
]);

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const folderRaw = String(formData.get('folder') || 'products');
    const folder =
      folderRaw === 'icons' ? 'icons' : folderRaw === 'banners' ? 'banners' : 'products';

    const files = formData.getAll('files').filter((f): f is File => f instanceof File);
    if (files.length === 0) {
      return NextResponse.json({ error: 'No image files selected.' }, { status: 400 });
    }

    const baseUploadDir =
      process.env.UPLOAD_DIR || path.join(process.cwd(), 'public', 'uploads');
    const uploadDir = path.join(baseUploadDir, folder);
    await mkdir(uploadDir, { recursive: true });

    const urls: string[] = [];

    for (const file of files) {
      if (file.size > 10 * 1024 * 1024) {
        return NextResponse.json(
          { error: `File "${file.name}" exceeds the 10MB limit.` },
          { status: 400 }
        );
      }

      const ext = path.extname(file.name).toLowerCase() || '.png';
      if (!ALLOWED_EXTENSIONS.has(ext)) {
        return NextResponse.json(
          { error: `Unsupported image type "${ext}". Use PNG, JPG, WEBP, SVG, GIF, or AVIF.` },
          { status: 400 }
        );
      }

      const baseName = path
        .basename(file.name, ext)
        .toLowerCase()
        .replace(/[^a-z0-9_-]+/g, '-')
        .replace(/(^-|-$)/g, '')
        .slice(0, 40);

      const uniqueName = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}-${
        baseName || 'img'
      }${ext}`;

      const buffer = Buffer.from(await file.arrayBuffer());
      await writeFile(path.join(uploadDir, uniqueName), buffer);
      urls.push(`/api/uploads/${folder}/${uniqueName}`);
    }

    return NextResponse.json({ urls }, { status: 201 });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Image upload failed.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
