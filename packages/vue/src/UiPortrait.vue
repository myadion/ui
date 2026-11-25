<script setup>
import { tone as toTone } from './tone'

/*
 * LE PORTRAIT RENDU PAR L'API (Adion UI, mode outil, 2026-11-18) : des
 * initiales sur la couleur que l'API donne a la personne ou a l'agent, pour
 * le reconnaitre d'un ecran a l'autre. Un point d'etat peut s'y accrocher.
 * Pour une photo ou des initiales tirees d'un nom, UiAvatar.
 *
 *   initials  les initiales, telles que l'API les rend
 *   color     la couleur de fond rendue par l'API (sans elle : un gris du theme)
 *   size      le diametre en pixels (28 par defaut)
 *   tone      le point d'etat (ok, warn, bad) ; vide : pas de point
 *   title     ce que dit le survol (le nom, l'etat)
 */
defineProps({
  initials: { type: String, default: '' },
  color: { type: String, default: '' },
  size: { type: Number, default: 28 },
  tone: { type: String, default: '' },
  title: { type: String, default: '' },
})
</script>

<template>
  <span class="ui-portrait" :title="title || undefined" :style="{ width: `${size}px`, height: `${size}px`, fontSize: `${Math.max(11, Math.round(size * 0.4))}px`, background: color || undefined }">
    <span aria-hidden="true">{{ initials || '?' }}</span>
    <span v-if="tone" class="ui-portrait__dot" :class="`is-tone-${toTone(tone)}`" />
  </span>
</template>
