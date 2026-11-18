<script setup>
import { ref } from 'vue'

/*
 * LE CADRE D'UNE CARTE (Adion UI, 2026-11-18) : une surface bordee, a hauteur
 * fixe, ou l'application monte sa carte (Leaflet, MapLibre...), et sa legende
 * dessous. Le kit ne dessine pas la carte : il lui donne sa place.
 *
 *   label   ce que montre la carte, pour les lecteurs d'ecran
 *   legend  [{ key, label, tone }] : un point par sorte de repere
 *           (tone : accent, ok, warn, bad, info, muted)
 *   tall    une carte plus haute, quand elle est le sujet de l'ecran
 *
 * L'element ou monter la carte : `ref.value.canvas` (expose).
 */
defineProps({
  label: { type: String, default: 'Carte' },
  legend: { type: Array, default: () => [] },
  tall: { type: Boolean, default: false },
})
const canvas = ref(null)
defineExpose({ canvas })
</script>

<template>
  <figure class="ui-map-frame" :class="{ 'is-tall': tall }">
    <div ref="canvas" class="ui-map-frame__canvas" role="application" :aria-label="label" />
    <figcaption v-if="legend.length" class="ui-map-frame__legend">
      <span v-for="item in legend" :key="item.key || item.label" class="ui-map-frame__key"><span class="ui-map-frame__dot" :class="`is-tone-${item.tone || 'muted'}`" aria-hidden="true" />{{ item.label }}</span>
    </figcaption>
  </figure>
</template>
