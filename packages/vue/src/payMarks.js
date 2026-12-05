/*
 * LES MARQUES DES MOYENS DE PAIEMENT (Kevin, 2026-12-05).
 *
 * Une vignette par moyen de paiement, comme sur une page d'encaissement : le
 * logo officiel de la marque quand le kit l'a (payLogos.js), sur une pastille
 * claire, la meme en clair et en sombre. Les marques sans logo (CB, EPS,
 * MB WAY, Multibanco) gardent leur nom a leur couleur, dessine en texte. Un
 * code inconnu rend la carte generique.
 *
 * Les codes sont ceux de Nexus (`method`) et les reseaux de carte du
 * prestataire (`visa`, `mastercard`, `amex`, `cartes_bancaires`).
 */
import { PAY_LOGOS } from './payLogos.js'

export const PAY_MARKS = {
  card: { name: 'Carte bancaire', icon: 'mdi-credit-card-outline', fg: '#3a4354' },
  visa: { name: 'Visa', text: 'VISA', fg: '#1a1f71', italic: true },
  mastercard: { name: 'Mastercard', discs: ['#eb001b', '#f79e1b'] },
  amex: { name: 'American Express', text: 'AMEX', fg: '#ffffff', bg: '#1f72cd' },
  cartes_bancaires: { name: 'CB', text: 'CB', fg: '#ffffff', bg: '#0c4a8f' },
  apple_pay: { name: 'Apple Pay', icon: 'mdi-apple', text: 'Pay', fg: '#000000' },
  google_pay: { name: 'Google Pay', icon: 'mdi-google', text: 'Pay', fg: '#3c4043' },
  sepa_debit: { name: 'Prélèvement SEPA', text: 'SEPA', fg: '#10298e' },
  bancontact: { name: 'Bancontact', text: 'Bancontact', fg: '#005498' },
  ideal: { name: 'iDEAL', text: 'iDEAL', fg: '#cc0066' },
  eps: { name: 'EPS', text: 'eps', fg: '#c8036f' },
  p24: { name: 'Przelewy24', text: 'P24', fg: '#d13239' },
  klarna: { name: 'Klarna', text: 'Klarna', fg: '#17120f', bg: '#ffb3c7' },
  paypal: { name: 'PayPal', text: 'PayPal', fg: '#003087', italic: true },
  revolut_pay: { name: 'Revolut Pay', text: 'Revolut', fg: '#191c1f' },
  amazon_pay: { name: 'Amazon Pay', text: 'amazon', fg: '#232f3e' },
  twint: { name: 'TWINT', text: 'TWINT', fg: '#ffffff', bg: '#000000' },
  mb_way: { name: 'MB WAY', text: 'MB WAY', fg: '#d60510' },
  multibanco: { name: 'Multibanco', text: 'MB', fg: '#1d1d1b' },
}

/* `cb` et `american_express` se disent aussi ainsi. */
const ALIASES = { cb: 'cartes_bancaires', american_express: 'amex' }

/** La marque d'un code ; un code inconnu rend la carte generique. */
export function payMark(method) {
  const code = String(method || '').toLowerCase()
  return PAY_MARKS[ALIASES[code] || code] || PAY_MARKS.card
}

/** Le logo officiel d'un code, en noeuds SVG ; rien si le kit ne l'a pas. */
export function payLogo(method) {
  const code = String(method || '').toLowerCase()
  return PAY_LOGOS[ALIASES[code] || code] || null
}

/** La taille du texte d'une marque : plus le nom est long, plus il est petit. */
export function payMarkScale(text) {
  const length = String(text || '').length
  if (length <= 4) return 'lg'
  return length <= 7 ? 'md' : 'sm'
}
