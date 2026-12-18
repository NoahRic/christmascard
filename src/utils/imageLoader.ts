import heic2any from 'heic2any';
import type { CardPhotoItem } from '../types';

const MAX_LONG_EDGE_PX = 4000;

function isHeicFile(file: File): boolean {
  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();
  return (
    name.endsWith('.heic') ||
    name.endsWith('.heif') ||
    type === 'image/heic' ||
    type === 'image/heif'
  );
}

function cleanLabelFromFilename(filename: string): string {
  const base = filename.replace(/\.[^.]+$/, '');
  const cleaned = base
    .replace(/^(img|pxl|dsc|photo|mvimg)[_-]*/i, '')
    .replace(/[_-]+/g, ' ')
    .trim();
  if (!cleaned || /^\d{6,}$/.test(cleaned)) {
    return '';
  }
  return cleaned.slice(0, 42);
}

function loadImageFromBlob(blob: Blob): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Could not decode image file.'));
    };
    img.src = url;
  });
}

export async function processPhotoFile(
  file: File,
  fallbackIndex = 1
): Promise<CardPhotoItem> {
  let workingBlob: Blob = file;

  if (isHeicFile(file)) {
    const converted = await heic2any({
      blob: file,
      toType: 'image/jpeg',
      quality: 0.95,
    });
    workingBlob = Array.isArray(converted) ? converted[0] : converted;
  }

  const img = await loadImageFromBlob(workingBlob);
  const srcW = img.naturalWidth || 1200;
  const srcH = img.naturalHeight || 1600;
  const longEdge = Math.max(srcW, srcH);
  const scale = longEdge > MAX_LONG_EDGE_PX ? MAX_LONG_EDGE_PX / longEdge : 1;

  const targetW = Math.max(1, Math.round(srcW * scale));
  const targetH = Math.max(1, Math.round(srcH * scale));

  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context unavailable');
  }
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, 0, 0, targetW, targetH);

  const dataUrl = canvas.toDataURL('image/jpeg', 0.95);
  const label = cleanLabelFromFilename(file.name) || `Moment ${fallbackIndex}`;

  return {
    id: `photo-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    dataUrl,
    width: targetW,
    height: targetH,
    label,
    caption: '',
    panX: 0,
    panY: 0,
    zoom: 1,
    rotation: 0,
    brightness: 1,
    warmth: 0,
  };
}
