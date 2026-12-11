import type { Product } from '../types';

export function normalizeWhatsAppDigits(raw: string): string {
  const digits = (raw || '').replace(/\D/g, '');
  if (!digits) return '919214071805';
  if (digits.length === 10) return `91${digits}`;
  return digits;
}

export function buildWhatsAppLink(phone: string, message: string): string {
  const digits = normalizeWhatsAppDigits(phone);
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function buildProductWhatsAppMessage(
  product: Product,
  selectedColor?: string,
  selectedSize?: string,
): string {
  const lines = [
    `Hello VELKOR Team,`,
    `I want to enquire for wholesale / bulk order:`,
    `Product: ${product.name}`,
    `Category: ${product.productType}`,
    `Fabric: ${product.fabricType}`,
    `Unit Price: ₹${product.price}`,
  ];
  if (selectedColor) lines.push(`Preferred Color: ${selectedColor}`);
  if (selectedSize) lines.push(`Preferred Size: ${selectedSize}`);
  lines.push(`Please share MOQ details and dispatch timeline.`);
  return lines.join('\n');
}

export function safeImageSrc(src: string | undefined): string {
  if (!src) return '';
  const trimmed = src.trim();
  if (trimmed.startsWith('/src/assets/') || trimmed.startsWith('/uploads/')) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return trimmed;
    }
  } catch {
    return '';
  }
  return '';
}
