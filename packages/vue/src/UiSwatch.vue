<script setup>
/*
 * UNE PASTILLE DE COULEUR ET SON MOT (Adion UI, mode outil, 2026-12-07) : la
 * classe d'une mesure, la serie d'un releve, la couleur d'une categorie - quand
 * la COULEUR EST UNE DONNEE, donnee par l'ecran ou par l'API, et non un ton du
 * kit. Pour un etat (ok, warn, bad...), UiBadge ou UiStatus.
 * La couleur ne dit jamais tout : le mot l'accompagne (`label`), ou `title`.
 *
 *   color   la couleur de la donnee (une valeur CSS : « rgb(34, 197, 94) »)
 *   label   le mot a cote (ou le creneau par defaut)
 *   square  un carre plutot qu'un rond (une plage d'une carte, une legende)
 *   large   une pastille plus grande, en tete d'un detail
 *   title   l'aide au survol
 */
defineProps({
  color: { type: String, default: '' },
  label: { type: [String, Number], default: '' },
  square: { type: Boolean, default: false },
  large: { type: Boolean, default: false },
  title: { type: String, default: '' },
})
</script>

<template>
  <span class="ui-swatch" :class="{ 'is-square': square, 'is-large': large }" :title="title || undefined">
    <span class="ui-swatch__dot" :style="{ background: color || undefined }" aria-hidden="true" />
    <span v-if="label !== '' || $slots.default" class="ui-swatch__label"><slot>{{ label }}</slot></span>
  </span>
</template>
