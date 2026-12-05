<script setup>
import { computed } from 'vue'
import { payMark, payMarkScale } from './payMarks.js'

/*
 * UiPayMark - la vignette d'un moyen de paiement (Kevin, 2026-12-05).
 *
 *   method  le code du moyen (`card`, `apple_pay`, `sepa_debit`, `bancontact`...)
 *           ou d'un réseau de carte (`visa`, `mastercard`, `amex`, `cartes_bancaires`) ;
 *   size    `md` (défaut, 44 x 30) ou `sm` (32 x 22), pour une rangée de marques.
 *
 * Une pastille claire, la même en clair et en sombre, avec la marque à sa
 * couleur. Un code inconnu rend la carte générique. Le nom est dit aux
 * lecteurs d'écran.
 */
const props = defineProps({
  method: { type: String, default: 'card' },
  size: { type: String, default: 'md' },
})
const mark = computed(() => payMark(props.method))
const style = computed(() => ({ '--ui-paymark-fg': mark.value.fg || null, '--ui-paymark-bg': mark.value.bg || null }))
</script>

<template>
  <span class="ui-paymark" :class="[`is-${size}`, mark.text ? `is-text-${payMarkScale(mark.text)}` : '', { 'is-italic': mark.italic }]" :style="style" role="img" :aria-label="mark.name" :title="mark.name">
    <span v-if="mark.discs" class="ui-paymark__discs" aria-hidden="true"><i :style="{ background: mark.discs[0] }" /><i :style="{ background: mark.discs[1] }" /></span>
    <v-icon v-if="mark.icon" :icon="mark.icon" class="ui-paymark__icon" aria-hidden="true" />
    <span v-if="mark.text" class="ui-paymark__text" aria-hidden="true">{{ mark.text }}</span>
  </span>
</template>
