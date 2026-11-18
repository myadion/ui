<script setup>
import { nextTick, ref, watch } from 'vue'

/*
 * UNE CONSOLE (Adion UI, mode outil, 2026-11-18) : la sortie d'un diagnostic
 * qui s'ecrit ligne apres ligne - un ping, un traceroute, le journal d'une
 * tache. Chasse fixe, hauteur bornee ; la console suit la derniere ligne.
 *
 *   title  ce qui tourne (« ping 192.0.2.1 »), dans sa barre
 *   lines  les lignes, dans l'ordre : des chaines, ou { text, tone } (bad : une erreur)
 *   empty  la phrase tant qu'aucune ligne n'est arrivee
 *   live   la commande tourne encore : un curseur clignote sous la derniere ligne
 */
const props = defineProps({
  title: { type: String, default: '' },
  lines: { type: Array, default: () => [] },
  empty: { type: String, default: 'Aucune sortie pour le moment.' },
  live: { type: Boolean, default: false },
})
const body = ref(null)
const textOf = (line) => (typeof line === 'string' ? line : String(line?.text ?? ''))
const toneOf = (line) => (typeof line === 'string' ? '' : String(line?.tone || ''))
watch(() => props.lines.length, () => nextTick(() => { if (body.value) body.value.scrollTop = body.value.scrollHeight }))
</script>

<template>
  <div class="ui-console" role="log" aria-live="polite" :aria-label="title || 'Console'">
    <div v-if="title" class="ui-console__bar">{{ title }}</div>
    <div ref="body" class="ui-console__body" tabindex="0">
      <p v-if="!lines.length" class="ui-console__empty">{{ empty }}</p>
      <p v-for="(line, index) in lines" :key="index" class="ui-console__line" :class="toneOf(line) && `is-tone-${toneOf(line)}`">{{ textOf(line) }}</p>
      <span v-if="live" class="ui-console__cursor" aria-hidden="true" />
    </div>
  </div>
</template>
