<script setup>
import { computed } from 'vue'

/*
 * DES DIFFERENCES LIGNE A LIGNE (Adion UI, mode outil, 2026-11-29) : ce qui
 * a change entre deux versions d'un texte - une page de documentation, une
 * configuration. Chaque ligne porte son numero d'avant et d'apres, son signe
 * et sa couleur : ajoutee en vert, retiree en rouge, inchangee en gris. Le
 * calcul est au serveur ; le kit ne compare rien.
 *
 *   lines    [{ op: 'added' | 'removed' | 'same', text, old?, new? }]
 *            old et new : les numeros de ligne (null quand la ligne n'y est pas)
 *   context  au-dela de `fold` lignes, seules les lignes changees et `context`
 *            lignes autour restent ; un « … » marque chaque coupure
 *   fold     le nombre de lignes a partir duquel on replie (400 par defaut ; 0 : jamais)
 *   loading  la comparaison arrive
 *   same     ce qui se dit quand rien n'a change
 *   label    ce que montre le bloc, pour les lecteurs d'ecran
 */
const props = defineProps({
  lines: { type: Array, default: () => [] },
  context: { type: Number, default: 3 },
  fold: { type: Number, default: 400 },
  loading: { type: Boolean, default: false },
  same: { type: String, default: 'Contenu identique.' },
  label: { type: String, default: 'Différences' },
})

const SIGN = { added: '+', removed: '−' }
const changed = computed(() => props.lines.some((line) => line.op !== 'same'))

/* Une longue comparaison ne montre que les changements et quelques lignes autour. */
const shown = computed(() => {
  const lines = props.lines
  if (!props.fold || lines.length < props.fold) return lines
  const keep = new Set()
  lines.forEach((line, index) => {
    if (line.op === 'same') return
    for (let k = index - props.context; k <= index + props.context; k += 1) keep.add(k)
  })
  const out = []
  let skipped = false
  lines.forEach((line, index) => {
    if (keep.has(index)) { out.push(line); skipped = false } else if (!skipped) { out.push({ op: 'skip', text: '…', old: null, new: null }); skipped = true }
  })
  return out
})
</script>

<template>
  <div class="ui-diff" role="group" :aria-label="label" :aria-busy="loading || undefined">
    <p v-if="loading" class="ui-diff__note">Comparaison…</p>
    <template v-else>
      <div v-for="(line, index) in shown" :key="index" class="ui-diff__line" :class="`is-${line.op}`">
        <span class="ui-diff__no">{{ line.old ?? '' }}</span>
        <span class="ui-diff__no">{{ line.new ?? '' }}</span>
        <span class="ui-diff__sign">{{ SIGN[line.op] || '' }}</span>
        <span class="ui-diff__text">{{ line.text || ' ' }}</span>
      </div>
      <p v-if="!changed" class="ui-diff__note">{{ same }}</p>
    </template>
  </div>
</template>
