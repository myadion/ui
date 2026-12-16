<script setup>
import { computed, nextTick, ref, useId } from 'vue'
import UiField from './UiField.vue'

/*
 * UN EDITEUR DE SOURCE (Adion UI, mode outil, 2026-11-29) : du Markdown, du
 * HTML, une configuration - un texte qu'on ecrit en entier, en chasse fixe,
 * avec sa barre au-dessus (ce qu'on ecrit, une aide, les gestes). On y depose
 * des fichiers : glisses sur la zone, colles depuis le presse-papiers ou
 * choisis par le bouton ; l'ecran les recoit (`files`) et decide quoi en faire
 * - le composant ne televerse rien. Ctrl+S (⌘S) emet `save` au lieu
 * d'enregistrer la page du navigateur.
 *
 *   v-model       le texte
 *   label         ce qu'on ecrit, dans la barre (« Markdown »)
 *   tip           l'aide, en infobulle a cote du libelle
 *   accept        les types de fichiers acceptes (« image/png,image/jpeg ») ;
 *                 vide : aucun depot
 *   fileLabel     le bouton qui choisit un fichier (« Image »)
 *   busy          un depot est en cours : le bouton attend
 *   rows          la hauteur de depart, en lignes
 *   placeholder, disabled, readonly
 *   slot actions  d'autres gestes dans la barre, a droite
 *
 *   insert(text)  pose `text` a l'endroit du curseur, sur sa propre ligne,
 *                 et y remet le curseur (expose a l'ecran par ref)
 */
const props = defineProps({
  modelValue: { type: String, default: '' },
  label: { type: String, default: '' },
  tip: { type: String, default: '' },
  accept: { type: String, default: '' },
  fileLabel: { type: String, default: 'Fichier' },
  busy: { type: Boolean, default: false },
  rows: { type: Number, default: 24 },
  placeholder: { type: String, default: '' },
  disabled: { type: Boolean, default: false },
  readonly: { type: Boolean, default: false },
  ariaLabel: { type: String, default: 'Contenu' },
})
const emit = defineEmits(['update:modelValue', 'files', 'save'])

const id = useId()
const textarea = ref(null)
const input = ref(null)
const over = ref(false)
const canDrop = computed(() => Boolean(props.accept) && !props.disabled && !props.readonly)

function onInput(event) {
  emit('update:modelValue', event.target.value)
}
function onDrop(event) {
  over.value = false
  if (!canDrop.value) return
  const files = Array.from(event.dataTransfer?.files || [])
  if (files.length) emit('files', files)
}
function onPaste(event) {
  if (!canDrop.value) return
  const files = Array.from(event.clipboardData?.files || [])
  if (!files.length) return
  event.preventDefault()
  emit('files', files)
}
function onPick(event) {
  const files = Array.from(event.target.files || [])
  if (files.length) emit('files', files)
  event.target.value = ''
}
function onKey(event) {
  if ((event.ctrlKey || event.metaKey) && String(event.key).toLowerCase() === 's') {
    event.preventDefault()
    emit('save')
  }
}

/* Le texte se pose sur sa propre ligne, la ou est le curseur ; le curseur passe apres. */
function insert(text) {
  const el = textarea.value
  const value = props.modelValue || ''
  const start = el ? el.selectionStart : value.length
  const end = el ? el.selectionEnd : value.length
  const before = value.slice(0, start)
  const glue = before && !before.endsWith('\n') ? '\n' : ''
  emit('update:modelValue', before + glue + text + '\n' + value.slice(end))
  nextTick(() => {
    if (!el) return
    const caret = start + glue.length + text.length + 1
    el.focus()
    el.setSelectionRange(caret, caret)
  })
}
defineExpose({ insert })
</script>

<template>
  <div class="ui-source" :class="{ 'is-over': over, 'is-readonly': readonly }">
    <div class="ui-source__bar">
      <UiField :label="label" :tip="tip" :for="id" />
      <span class="ui-source__spacer" />
      <slot name="actions" />
      <button v-if="canDrop" type="button" class="ui-source__pick" :disabled="busy" @click="input?.click()">
        <v-progress-circular v-if="busy" indeterminate size="12" width="2" />
        <v-icon v-else icon="mdi-paperclip" size="14" />
        {{ fileLabel }}
      </button>
      <input v-if="canDrop" :id="`${id}-file`" ref="input" type="file" class="ui-source__native" :accept="accept" multiple @change="onPick">
    </div>
    <textarea
      :id="id"
      ref="textarea"
      class="ui-source__text"
      :value="modelValue"
      :rows="rows"
      :placeholder="placeholder || undefined"
      :disabled="disabled"
      :readonly="readonly"
      spellcheck="true"
      :aria-label="ariaLabel"
      @input="onInput"
      @dragover.prevent="over = canDrop"
      @dragleave="over = false"
      @drop.prevent="onDrop"
      @paste="onPaste"
      @keydown="onKey"
    />
  </div>
</template>
