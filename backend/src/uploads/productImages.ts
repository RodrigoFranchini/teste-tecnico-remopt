import { randomUUID } from 'node:crypto';
import { mkdir, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import type { RequestHandler } from 'express';
import multer from 'multer';
import { config } from '../config/env';
import { ValidationError } from '../errors/AppError';

export const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
export const PUBLIC_PREFIX = '/uploads/products/';

export type ImageType = 'jpg' | 'png' | 'webp';

const productsDir = () => path.join(config.uploadDir, 'products');

/**
 * Descobre o formato pelos primeiros bytes do arquivo. O nome e o Content-Type vêm
 * do cliente e podem mentir; a assinatura do arquivo não.
 */
export function detectImageType(data: Buffer): ImageType | null {
  if (data.length >= 3 && data[0] === 0xff && data[1] === 0xd8 && data[2] === 0xff) {
    return 'jpg';
  }
  if (data.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) {
    return 'png';
  }
  if (
    data.length >= 12 &&
    data.toString('ascii', 0, 4) === 'RIFF' &&
    data.toString('ascii', 8, 12) === 'WEBP'
  ) {
    return 'webp';
  }
  return null;
}

/** Grava a foto com um nome novo e aleatório e devolve o caminho público dela. */
export async function saveProductImage(data: Buffer, type: ImageType): Promise<string> {
  const fileName = `${randomUUID()}.${type}`;
  await mkdir(productsDir(), { recursive: true });
  await writeFile(path.join(productsDir(), fileName), data);
  return `${PUBLIC_PREFIX}${fileName}`;
}

/** Apaga uma foto enviada antes. Fotos do seed (/images/...) nunca são apagadas. */
export async function removeUploadedImage(imageUrl: string | null): Promise<void> {
  if (!imageUrl?.startsWith(PUBLIC_PREFIX)) return;
  // basename impede que um caminho com "../" saia da pasta de fotos.
  const filePath = path.join(productsDir(), path.basename(imageUrl));
  await unlink(filePath).catch((err: NodeJS.ErrnoException) => {
    if (err.code !== 'ENOENT') throw err;
  });
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_IMAGE_BYTES, files: 1, fields: 0 },
}).single('image');

/** Lê o arquivo do campo "image" (multipart/form-data) para req.file, em memória. */
export const receiveImage: RequestHandler = (req, res, next) => {
  upload(req, res, (err: unknown) => {
    if (!err) {
      next();
      return;
    }
    const message =
      err instanceof multer.MulterError && err.code === 'LIMIT_FILE_SIZE'
        ? 'A foto deve ter no máximo 2 MB'
        : 'Envie uma única foto no campo "image" (multipart/form-data)';
    next(new ValidationError(message, { field: 'image' }));
  });
};
