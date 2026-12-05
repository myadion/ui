<script setup>
import { computed, h } from 'vue'
import { payLogo, payMark, payMarkScale } from './payMarks.js'

/*
 * UiPayMark - la vignette d'un moyen de paiement (Kevin, 2026-12-05).
 *
 *   method  le code du moyen (`card`, `apple_pay`, `sepa_debit`, `bancontact`...)
 *           ou d'un réseau de carte (`visa`, `mastercard`, `amex`, `cartes_bancaires`) ;
 *   size    `md` (défaut, 45 x 27) ou `sm` (30 x 18), pour une rangée de marques.
 *
 * Une pastille claire, la même en clair et en sombre. Elle porte le logo
 * officiel de la marque quand le kit l'a (payLogos.js) ; sinon son nom à sa
 * couleur ; un code inconnu rend la carte générique. Le nom est dit aux
 * lecteurs d'écran.
 */
const props = defineProps({
  method: { type: String, default: 'card' },
  size: { type: String, default: 'md' },
})
const mark = computed(() => payMark(props.method))
const logo = computed(() => payLogo(props.method))
const style = computed(() => (logo.value ? null : { '--ui-paymark-fg': mark.value.fg || null, '--ui-paymark-bg': mark.value.bg || null }))

const node = ([tag, attrs, children]) => h(tag, attrs, children ? children.map(node) : undefined)
const Logo = (p) => h('svg', { xmlns: 'http://www.w3.org/2000/svg', viewBox: '0 0 100 60', class: 'ui-paymark__logo', 'aria-hidden': 'true' }, p.nodes.map(node))
Logo.props = ['nodes']
</script>

<template>
  <span class="ui-paymark" :class="[`is-${size}`, !logo && mark.text ? `is-text-${payMarkScale(mark.text)}` : '', { 'is-italic': !logo && mark.italic, 'is-logo': !!logo }]" :style="style" role="img" :aria-label="mark.name" :title="mark.name">
    <Logo v-if="logo" :nodes="logo" />
    <template v-else>
      <span v-if="mark.discs" class="ui-paymark__discs" aria-hidden="true"><i :style="{ background: mark.discs[0] }" /><i :style="{ background: mark.discs[1] }" /></span>
      <v-icon v-if="mark.icon" :icon="mark.icon" class="ui-paymark__icon" aria-hidden="true" />
      <span v-if="mark.text" class="ui-paymark__text" aria-hidden="true">{{ mark.text }}</span>
    </template>
  </span>
</template>
