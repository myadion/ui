<script setup>
import { tone as toTone } from './tone'

/*
 * UN CHIFFRE QUI MENE A SA LISTE (Adion UI, mode outil, 2026-11-18) : le
 * chiffre d'un accueil sur lequel on agit - « 3 tickets ouverts » - et le
 * clic qui ouvre la liste ou les traiter. Le meme dessin que UiStat, dans un
 * cadre cliquable ; a ranger dans UiStats.
 *
 *   label, value, hint   l'intitule, le chiffre, ce qu'il faut pour le juger
 *   icon                 l'icone devant l'intitule
 *   tone                 la teinte de l'icone et du filet (warn : a traiter ; info : en cours ; muted : rien a faire)
 *   to                   la route de la liste
 */
defineProps({
  label: { type: String, required: true },
  value: { type: [String, Number], default: '' },
  hint: { type: String, default: '' },
  icon: { type: String, default: '' },
  tone: { type: String, default: 'muted' },
  to: { type: [String, Object], required: true },
})
</script>

<template>
  <router-link :to="to" class="ui-statlink" :class="`is-tone-${toTone(tone)}`">
    <span class="ui-stat__label"><v-icon v-if="icon" :icon="icon" size="14" class="ui-statlink__icon" />{{ label }}</span>
    <strong class="ui-stat__value">{{ value }}</strong>
    <small v-if="hint" class="ui-stat__hint">{{ hint }}</small>
    <v-icon icon="mdi-arrow-right" size="14" class="ui-statlink__go" aria-hidden="true" />
  </router-link>
</template>
