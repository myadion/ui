<script setup>
import { computed } from 'vue'
import { isHex, readableOn } from './color.js'

/*
 * L'APERCU D'UNE MARQUE (Adion UI, 2026-12-05) : ce qu'un acheteur verra de
 * l'entreprise qui encaisse - son logo ou son nom en tete, un champ, le bouton
 * principal a sa couleur. Une maquette, pour choisir ses couleurs en les
 * voyant ; rien n'y est cliquable.
 *
 *   name      le nom de l'entreprise, en tete quand il n'y a pas de logo
 *   logo      l'adresse du logo ; il remplace le nom en tete
 *   color     la couleur principale, #rrggbb : le bouton ; vide, celle du kit
 *   accent    la couleur d'accompagnement, #rrggbb : le fond doux de l'en-tete ; vide, celui du kit
 *   button    le texte du bouton (« Payer 45,00 € »)
 */
const props = defineProps({
  name: { type: String, default: '' },
  logo: { type: String, default: '' },
  color: { type: String, default: '' },
  accent: { type: String, default: '' },
  button: { type: String, default: 'Payer 45,00 €' },
})

const style = computed(() => {
  const out = {}
  if (isHex(props.color)) {
    out['--adion-primary'] = props.color
    out['--adion-on-primary'] = readableOn(props.color)
  }
  if (isHex(props.accent)) {
    out['--adion-accent-soft'] = props.accent
    out['--ui-brandpreview-fg'] = readableOn(props.accent)
  }
  return out
})
</script>

<template>
  <div class="ui-brandpreview" :style="style" role="img" :aria-label="`Aperçu de la page de paiement de ${name || 'l’entreprise'}`">
    <div class="ui-brandpreview__head">
      <img v-if="logo" class="ui-brandpreview__logo" :src="logo" alt="">
      <span v-else class="ui-brandpreview__name">{{ name || '—' }}</span>
    </div>
    <div class="ui-brandpreview__body">
      <span class="ui-brandpreview__line is-wide" />
      <span class="ui-brandpreview__line" />
      <span class="ui-brandpreview__field" />
      <span class="ui-brandpreview__button">{{ button }}</span>
    </div>
  </div>
</template>
