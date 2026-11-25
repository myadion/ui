<script setup>
import { computed, ref } from 'vue'

/*
 * DU JSON A LIRE (Adion UI, mode outil, 2026-11-18) : la reponse d'une API,
 * un schema, un corps de requete - colore, en chasse fixe, dans un cadre qui
 * defile. Rien n'est injecte en HTML : chaque ligne est decoupee en mots.
 *
 *   value    la donnee (objet, tableau, valeur) ; ou `text`, un JSON deja ecrit
 *   copy     un clic sur une cle ou sur une valeur la copie (Entree au clavier) ;
 *            `copied` ({ kind: 'key' | 'value', value }) ou `copy-error` est emis :
 *            l'ecran dit ce qu'il veut (une notification)
 *   linkOf   (texte) => route : une valeur texte reconnue (un identifiant)
 *            devient un lien vers sa fiche ; elle garde un bouton Copier
 *   height   la hauteur de depart, en pixels : le cadre s'etire a la souris ;
 *            0 : le cadre suit son contenu
 *   label    ce que montre le cadre, pour les lecteurs d'ecran
 */
const props = defineProps({
  value: { type: [Object, Array, String, Number, Boolean], default: null },
  text: { type: String, default: null },
  copy: { type: Boolean, default: false },
  linkOf: { type: Function, default: null },
  height: { type: Number, default: 0 },
  label: { type: String, default: 'JSON' },
})
const emit = defineEmits(['copied', 'copy-error'])

const WORD = /("(?:\\u[\da-fA-F]{4}|\\[^u]|[^\\"])*"|\btrue\b|\bfalse\b|\bnull\b|-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)/g
const KEYED = /^(\s*)("(?:\\.|[^"\\])*")(\s*:\s*)(.*)$/

const source = computed(() => {
  if (props.text !== null) return props.text
  try { return JSON.stringify(props.value ?? {}, null, 2) ?? '' } catch { return String(props.value ?? '') }
})

function unquote(raw) {
  try { return JSON.parse(raw) } catch { return raw.slice(1, -1) }
}

/* Une suite de mots : { kind: string | number | boolean | null | plain, text, value, to }. */
function words(text) {
  const out = []
  let last = 0
  for (const match of text.matchAll(WORD)) {
    if (match.index > last) out.push({ kind: 'plain', text: text.slice(last, match.index) })
    const raw = match[0]
    if (raw.startsWith('"')) {
      const value = String(unquote(raw))
      const to = props.linkOf ? props.linkOf(value) || '' : ''
      out.push({ kind: 'string', text: raw, value, to })
    } else if (raw === 'true' || raw === 'false') out.push({ kind: 'boolean', text: raw, value: raw })
    else if (raw === 'null') out.push({ kind: 'null', text: raw, value: raw })
    else out.push({ kind: 'number', text: raw, value: raw })
    last = match.index + raw.length
  }
  if (last < text.length) out.push({ kind: 'plain', text: text.slice(last) })
  return out
}

const lines = computed(() => source.value.split('\n').map((line) => {
  const keyed = line.match(KEYED)
  if (!keyed) return { indent: '', key: '', keyValue: '', sep: '', words: words(line) }
  return { indent: keyed[1], key: keyed[2], keyValue: String(unquote(keyed[2])), sep: keyed[3], words: words(keyed[4]) }
}))

const done = ref('')
async function doCopy(kind, value, mark) {
  // Une selection a la souris se termine par un clic : on ne copie pas a sa place.
  if (String(window.getSelection?.() || '')) return
  try {
    await navigator.clipboard.writeText(String(value))
    done.value = mark
    setTimeout(() => { if (done.value === mark) done.value = '' }, 1400)
    emit('copied', { kind, value: String(value) })
  } catch {
    emit('copy-error', { kind, value: String(value) })
  }
}
</script>

<template>
  <div class="ui-json" :class="{ 'is-resizable': height > 0, 'is-copy': copy }" :style="height > 0 ? { '--ui-json-height': `${height}px` } : undefined" role="group" :aria-label="label" tabindex="0">
    <div v-for="(line, index) in lines" :key="index" class="ui-json__line">
      <template v-if="line.key">
        <span>{{ line.indent }}</span>
        <span
          v-if="copy"
          class="ui-json__key is-action"
          :class="{ 'is-done': done === `k${index}` }"
          role="button"
          tabindex="0"
          title="Copier la clé"
          @click="doCopy('key', line.keyValue, `k${index}`)"
          @keydown.enter.prevent="doCopy('key', line.keyValue, `k${index}`)"
        >{{ line.key }}</span>
        <span v-else class="ui-json__key">{{ line.key }}</span>
        <span>{{ line.sep }}</span>
      </template>
      <template v-for="(word, at) in line.words" :key="at">
        <span v-if="word.kind === 'plain'">{{ word.text }}</span>
        <span v-else-if="word.to" class="ui-json__word is-string">
          "<router-link :to="word.to" class="ui-json__link">{{ word.value }}</router-link>"<button
            v-if="copy"
            type="button"
            class="ui-json__copy"
            :title="done === `v${index}-${at}` ? 'Copié' : 'Copier la valeur'"
            :aria-label="done === `v${index}-${at}` ? 'Copié' : 'Copier la valeur'"
            @click="doCopy('value', word.value, `v${index}-${at}`)"
          ><v-icon :icon="done === `v${index}-${at}` ? 'mdi-check' : 'mdi-content-copy'" size="12" /></button>
        </span>
        <span
          v-else-if="copy"
          class="ui-json__word is-action"
          :class="[`is-${word.kind}`, { 'is-done': done === `v${index}-${at}` }]"
          role="button"
          tabindex="0"
          title="Copier la valeur"
          @click="doCopy('value', word.value, `v${index}-${at}`)"
          @keydown.enter.prevent="doCopy('value', word.value, `v${index}-${at}`)"
        >{{ word.text }}</span>
        <span v-else class="ui-json__word" :class="`is-${word.kind}`">{{ word.text }}</span>
      </template>
    </div>
  </div>
</template>
