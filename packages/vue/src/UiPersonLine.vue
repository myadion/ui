<script setup>
import UiPortrait from './UiPortrait.vue'
import { tone as toTone } from './tone'

/*
 * UNE PERSONNE EN UNE LIGNE (Adion UI, mode outil, 2026-11-18) : son portrait,
 * son nom, son role en deux mots, ce qu'elle fait en ce moment et ce qui
 * l'attend. Pour la liste d'une equipe ; la ligne mene a sa fiche (`to`).
 *
 *   name, sub         le nom et le role
 *   initials, color   le portrait rendu par l'API (UiPortrait)
 *   state             { label, tone, icon, title }  ce qu'elle fait maintenant
 *   count, countTitle le nombre qui l'attend (messages non lus), et ce qu'il compte
 *   to                la route de sa fiche ; sans elle, la ligne est un texte
 */
defineProps({
  name: { type: String, default: '' },
  sub: { type: String, default: '' },
  initials: { type: String, default: '' },
  color: { type: String, default: '' },
  state: { type: Object, default: null },
  count: { type: [Number, String], default: 0 },
  countTitle: { type: String, default: '' },
  to: { type: [String, Object], default: null },
})
</script>

<template>
  <component :is="to ? 'router-link' : 'div'" :to="to || undefined" class="ui-person" :class="{ 'is-link': to }">
    <UiPortrait :initials="initials" :color="color" />
    <span class="ui-person__who"><strong>{{ name }}</strong><span v-if="sub">{{ sub }}</span></span>
    <span v-if="state" class="ui-person__state" :class="`is-tone-${toTone(state.tone)}`" :title="state.title || undefined">
      <v-icon v-if="state.icon" :icon="state.icon" size="15" /><span>{{ state.label }}</span>
    </span>
    <span v-if="count" class="ui-person__count" :title="countTitle || undefined">{{ count }}</span>
  </component>
</template>
