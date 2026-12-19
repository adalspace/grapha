
export type Color = {
  r: number;
  g: number;
  b: number;
}

export const WHITE: Color = { r: 255, g: 255, b: 255 }
export const BLACK: Color = { r: 0, g: 0, b: 0 }
export const GRAY: Color = { r: 40, g: 40, b: 40 }
export const GREY: Color = { r: 90, g: 90, b: 90 }
export const SMOOTH_WHITE: Color = { r: 220, g: 220, b: 220 }

export function hexToRgb(hex: string): Color {
  // Remove leading '#' if present
  let cleanHex = hex.replace(/^#/, '');

  // Expand 3-digit shorthand (e.g., "03F" -> "0033FF")
  if (cleanHex.length === 3) {
    cleanHex = cleanHex
      .split('')
      .map((char) => char + char)
      .join('');
  }

  // Parse each pair of hex characters into base-10 integers
  const r = parseInt(cleanHex.slice(0, 2), 16);
  const g = parseInt(cleanHex.slice(2, 4), 16);
  const b = parseInt(cleanHex.slice(4, 6), 16);

  return { r, g, b }; // Or return `rgb(${r}, ${g}, ${b})`
}

export function encodeColor(color: Color): string {
  return `rgb(${color.r}, ${color.g}, ${color.b})`
}
