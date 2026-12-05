import { test } from 'node:test'
import assert from 'node:assert/strict'
import { isHex, readableOn } from './color.js'

test('le texte posé sur une couleur reste lisible', () => {
  assert.equal(readableOn('#8a5a2b'), '#ffffff', 'Un brun : en blanc.')
  assert.equal(readableOn('#f4e9dc'), '#111111', 'Un beige clair : en noir.')
  assert.equal(readableOn('#000000'), '#ffffff')
  assert.equal(readableOn('#ffffff'), '#111111')
  assert.equal(readableOn('rouge'), '#ffffff', 'Une couleur mal formée : blanc, sans planter.')
  assert.equal(isHex('#A1b2C3'), true)
  assert.equal(isHex('#abc'), false)
  assert.equal(isHex(''), false)
})
