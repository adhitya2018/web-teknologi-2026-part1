import sharp from 'sharp';
import crypto from 'crypto';
import path from 'path';
import { mkdir, writeFile } from 'fs/promises';

export const MAX_IMAGE_SIZE_BYTES = 500 * 1024; // 500 KB
const TARGET_MAX_BYTES = 490 * 1024; // Buffer aman agar pasti < 500 KB

const ALLOWED_IMAGE_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/avif',
]);

export type UploadedPhotoResult = {
  url: string;
  sizeBytes: number;
};

/**
 * Validasi file gambar, resize & kompres hingga < 500KB menggunakan sharp,
 * lalu simpan ke folder public/<subDir> (default: public/customers/photo).
 */
export async function processAndSaveProfilePhoto(
  file: File,
  subDir: string = 'customers/photo',
): Promise<UploadedPhotoResult> {
  if (!file || file.size === 0) {
    throw new Error('File foto profil tidak boleh kosong.');
  }

  // 1. Validasi MIME type gambar
  if (!file.type || !ALLOWED_IMAGE_MIME_TYPES.has(file.type.toLowerCase())) {
    throw new Error(
      'Format file tidak valid. Upload harus berupa format gambar (JPG, PNG, WEBP, GIF, atau AVIF).',
    );
  }

  const arrayBuffer = await file.arrayBuffer();
  const inputBuffer = Buffer.from(arrayBuffer);

  // 2. Validasi isi file secara real menggunakan sharp metadata (mencegah file non-gambar yang direname)
  let metadata;
  try {
    metadata = await sharp(inputBuffer).metadata();
  } catch {
    throw new Error(
      'File yang diunggah bukan file gambar yang valid atau rusak.',
    );
  }

  if (!metadata.format) {
    throw new Error('Format gambar tidak dikenali.');
  }

  // 3. Resize & kompres bertahap hingga ukuran output < 500KB
  let maxDimension = 1000;
  let quality = 85;
  let outputBuffer: Buffer = await sharp(inputBuffer)
    .rotate() // Auto-orient sesuai EXIF
    .resize({
      width: maxDimension,
      height: maxDimension,
      fit: 'inside',
      withoutEnlargement: true,
    })
    .jpeg({ quality, mozjpeg: true })
    .toBuffer();

  while (outputBuffer.length >= TARGET_MAX_BYTES) {
    if (quality > 35) {
      quality -= 10;
    } else if (maxDimension > 320) {
      maxDimension = Math.round(maxDimension * 0.75);
      quality = 55;
    } else {
      break;
    }

    outputBuffer = await sharp(inputBuffer)
      .rotate()
      .resize({
        width: maxDimension,
        height: maxDimension,
        fit: 'inside',
        withoutEnlargement: true,
      })
      .jpeg({ quality, mozjpeg: true })
      .toBuffer();
  }

  if (outputBuffer.length >= MAX_IMAGE_SIZE_BYTES) {
    throw new Error(
      'Ukuran gambar terlalu besar untuk dikompresi di bawah 500KB. Silakan pilih gambar lain.',
    );
  }

  // 4. Simpan ke public/<subDir>
  const normalizedSubDir = subDir.replace(/^\/+|\/+$/g, '');
  const uploadDir = path.join(process.cwd(), 'public', ...normalizedSubDir.split('/'));
  await mkdir(uploadDir, { recursive: true });

  const uniqueName = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}.jpg`;
  const filePath = path.join(uploadDir, uniqueName);
  await writeFile(filePath, outputBuffer);

  return {
    url: `/${normalizedSubDir}/${uniqueName}`,
    sizeBytes: outputBuffer.length,
  };
}
