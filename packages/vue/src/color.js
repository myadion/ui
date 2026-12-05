/*
 * UNE COULEUR (Adion UI, 2026-12-05) : ce qu'on ecrit dessus. Un marchand
 * choisit sa couleur principale ; le texte du bouton doit rester lisible,
 * blanc sur une couleur sombre, noir sur une couleur claire.
 */
export const HEX = /^#[0-9a-fA-F]{6}$/

export function isHex(value) {
  return HEX.test(String(value || ''))
}

/** Blanc ou noir, selon la clarte d'une couleur #rrggbb ; blanc si la couleur est mal formee. */
export function readableOn(hex) {
  if (!isHex(hex)) return '#ffffff'
  const n = parseInt(String(hex).slice(1, 7), 16)
  const lum = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4 }
  const l = 0.2126 * lum((n >> 16) & 255) + 0.7152 * lum((n >> 8) & 255) + 0.0722 * lum(n & 255)
  return l > 0.4 ? '#111111' : '#ffffff'
}
