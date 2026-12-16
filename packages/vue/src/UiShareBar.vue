<script setup>
import { computed } from 'vue'
import { tone } from './tone'

/*
 * UNE BARRE EN PARTS (Adion UI, mode outil, 2026-12-07) : ce qui compose un
 * tout, bout a bout sur une seule barre - le cout et la marge d'un prix, les
 * parts d'un budget. La barre aide l'oeil ; les chiffres se lisent a cote, et
 * la barre les redit au survol et aux lecteurs d'ecran. Pour une seule part
 * d'une limite, UiMeter.
 *
 *   parts   [{ key, label, value, text?, tone? }] ; `text` est la valeur dite en
 *           clair (« 0,70 € ») ; tone : muted (defaut), ok, warn, bad, info, accent
 *   total   ce que vaut la barre pleine ; sinon la somme des parts
 *   legend  redit sous la barre le nom de chaque part, a cote de sa teinte
 */
const props = defineProps({
  parts: { type: Array, default: () => [] },
  total: { type: Number, default: 0 },
  legend: { type: Boolean, default: false },
})

const size = (part) => Math.abs(Number(part.value) || 0)
const top = computed(() => props.total || props.parts.reduce((sum, part) => sum + size(part), 0) || 1)
const width = (part) => `${Math.min(100, (size(part) / top.value) * 100)}%`
const said = computed(() => props.parts.map((part) => `${part.label} : ${part.text ?? part.value}`).join(', '))
</script>

<template>
  <span class="ui-sharebar">
    <span class="ui-sharebar__track" role="img" :aria-label="said" :title="said">
      <span v-for="(part, index) in parts" :key="part.key || index" class="ui-sharebar__part" :class="`is-tone-${tone(part.tone)}`" :style="{ width: width(part) }" />
    </span>
    <span v-if="legend" class="ui-sharebar__legend">
      <span v-for="(part, index) in parts" :key="part.key || index" class="ui-sharebar__key"><span class="ui-sharebar__dot" :class="`is-tone-${tone(part.tone)}`" aria-hidden="true" />{{ part.label }}</span>
    </span>
  </span>
</template>
