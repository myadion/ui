import test from 'node:test'
import assert from 'node:assert/strict'
import { PAY_MARKS, payLogo, payMark, payMarkScale } from './payMarks.js'
import { PAY_LOGOS } from './payLogos.js'

test('chaque moyen de paiement de Nexus a sa marque', () => {
  const methods = ['card', 'apple_pay', 'google_pay', 'sepa_debit', 'bancontact', 'ideal', 'eps', 'p24', 'klarna', 'paypal', 'revolut_pay', 'amazon_pay', 'twint', 'mb_way', 'multibanco']
  for (const method of methods) assert.ok(PAY_MARKS[method], method)
})

test('un code inconnu rend la carte générique, sans erreur', () => {
  assert.equal(payMark('inconnu'), PAY_MARKS.card)
  assert.equal(payMark(null), PAY_MARKS.card)
  assert.equal(payMark('CB'), PAY_MARKS.cartes_bancaires)
})

test('chaque marque a un nom lisible, et de quoi se dessiner', () => {
  for (const [code, mark] of Object.entries(PAY_MARKS)) {
    assert.ok(mark.name, code)
    assert.ok(mark.text || mark.icon || mark.discs, code)
  }
})

test('aucune marque ne nomme le prestataire', () => {
  assert.ok(!JSON.stringify(PAY_MARKS).toLowerCase().includes('stripe'))
  assert.ok(!Object.keys(PAY_LOGOS).some((code) => code.includes('stripe')))
})

test('un logo officiel se dessine en nœuds SVG sûrs, pour une marque connue', () => {
  const safe = ([tag, attrs, children]) => {
    assert.match(tag, /^[a-zA-Z]+$/)
    for (const [key, value] of Object.entries(attrs || {})) {
      assert.ok(!/^on/i.test(key), key)
      assert.ok(!/javascript:|<script/i.test(String(value)), key)
    }
    for (const child of children || []) safe(child)
  }
  for (const [code, nodes] of Object.entries(PAY_LOGOS)) {
    assert.ok(PAY_MARKS[code], code)
    assert.ok(nodes.length, code)
    nodes.forEach(safe)
  }
})

test('sans logo, la marque reste dessinée en texte', () => {
  assert.ok(payLogo('visa'))
  assert.ok(payLogo('american_express'))
  assert.equal(payLogo('cartes_bancaires'), null)
  assert.equal(payLogo('inconnu'), null)
})

test('un nom long s’écrit plus petit', () => {
  assert.equal(payMarkScale('VISA'), 'lg')
  assert.equal(payMarkScale('Klarna'), 'md')
  assert.equal(payMarkScale('Bancontact'), 'sm')
})
