<script setup>
import { tone as toTone } from './tone'

/*
 * UN VOILE QUI ARRETE L'APPLICATION (Adion UI, mode outil, 2026-11-18) : plus
 * de reseau, une version perimee - rien de ce qui est derriere n'est encore
 * vrai, alors rien n'y reste cliquable. Le voile couvre tout l'ecran, barres
 * comprises, au-dessus de la coque ; une carte au centre dit pourquoi et
 * propose l'issue. Cousin de UiGateLayout (un ecran seul, a la place de
 * l'application) : ici l'application reste montee dessous et repart quand le
 * voile tombe. A n'employer que pour ce qui doit vraiment tout arreter.
 *
 *   title, text   ce qui se passe, en un titre et une phrase (ou le creneau
 *                 par defaut, pour une phrase qui compte a rebours)
 *   icon, tone    l'etat (info par defaut ; warn, bad)
 *   slot actions  le geste (Recharger, Reessayer)
 *   slot foot     une ligne discrete en bas (la version, une consigne)
 */
defineProps({
  title: { type: String, required: true },
  text: { type: String, default: '' },
  icon: { type: String, default: '' },
  tone: { type: String, default: 'info' },
})
</script>

<template>
  <div class="ui-veil" role="alertdialog" aria-modal="true" :aria-label="title">
    <section class="ui-veil__card">
      <span v-if="icon" class="ui-veil__state" :class="`is-tone-${toTone(tone)}`"><v-icon :icon="icon" size="32" aria-hidden="true" /></span>
      <h1 class="ui-veil__title">{{ title }}</h1>
      <p v-if="text || $slots.default" class="ui-veil__text"><slot>{{ text }}</slot></p>
      <div v-if="$slots.actions" class="ui-veil__actions"><slot name="actions" /></div>
      <small v-if="$slots.foot" class="ui-veil__foot"><slot name="foot" /></small>
    </section>
  </div>
</template>
