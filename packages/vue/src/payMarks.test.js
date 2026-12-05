import test from 'node:test'
import assert from 'node:assert/strict'
import { PAY_MARKS, payMark, payMarkScale } from './payMarks.js'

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
})

test('un nom long s’écrit plus petit', () => {
  assert.equal(payMarkScale('VISA'), 'lg')
  assert.equal(payMarkScale('Klarna'), 'md')
  assert.equal(payMarkScale('Bancontact'), 'sm')
})
