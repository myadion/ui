<script setup>
import { computed } from 'vue'
import { tone as toTone } from './tone'

/*
 * UNE ROUTE D'API (Adion UI, mode outil, 2026-11-18) : son verbe, teinte, et
 * son chemin en chasse fixe, les {variables} mises en evidence. Dans un titre,
 * une phrase, ou - avec `row` - comme ligne qu'on choisit dans une liste.
 *
 *   method  le verbe HTTP (GET, POST...) ; sa teinte : lecture en bleu,
 *           creation en vert, modification en orange, suppression en rouge
 *   tone    une autre teinte, si l'ecran la decide (ok, warn, bad, info, muted)
 *   path    le chemin (« /account/user/{user_id} »)
 *   tag     une marque courte apres le verbe (« BETA »)
 *   row     la route est une ligne cliquable (`click` est emis) ; `active` : c'est la ligne ouverte
 *   title   l'infobulle (le resume de la route)
 */
const props = defineProps({
  method: { type: String, default: '' },
  tone: { type: String, default: '' },
  path: { type: String, default: '' },
  tag: { type: String, default: '' },
  row: { type: Boolean, default: false },
  active: { type: Boolean, default: false },
  title: { type: String, default: '' },
})
defineEmits(['click'])

const VERB_TONES = { get: 'info', head: 'info', options: 'muted', post: 'ok', put: 'warn', patch: 'warn', delete: 'bad' }
const verbTone = computed(() => (props.tone ? toTone(props.tone) : VERB_TONES[String(props.method).toLowerCase()] || 'muted'))
/* Le chemin, coupe a chaque {variable}. */
const parts = computed(() => String(props.path || '').split(/(\{[^}]+\})/).filter(Boolean).map((text) => ({ text, variable: text.startsWith('{') })))
</script>

<template>
  <component
    :is="row ? 'button' : 'span'"
    :type="row ? 'button' : undefined"
    class="ui-endpoint"
    :class="{ 'is-row': row, 'is-active': active }"
    :title="title || undefined"
    :aria-current="row && active ? 'true' : undefined"
    @click="row && $emit('click', $event)"
  >
    <span v-if="method" class="ui-endpoint__verb" :class="`is-tone-${verbTone}`">{{ method }}</span>
    <span v-if="tag" class="ui-endpoint__tag">{{ tag }}</span>
    <span class="ui-endpoint__path"><template v-for="(part, index) in parts" :key="index"><span v-if="part.variable" class="ui-endpoint__var">{{ part.text }}</span><template v-else>{{ part.text }}</template></template></span>
  </component>
</template>
