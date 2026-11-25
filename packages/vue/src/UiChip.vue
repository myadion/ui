<script setup>
/*
 * UNE PASTILLE QU'ON RETIRE (Adion UI, mode outil, 2026-11-18) : une
 * etiquette posee sur une ligne - un tag, un filtre actif - avec sa croix.
 * Pour un etat qui ne se retire pas, UiBadge ; pour en saisir, UiTagsInput.
 *
 *   label        le mot
 *   removable    montre la croix ; `remove` est emis au clic
 *   removeLabel  ce que fait la croix, pour l'infobulle et les lecteurs d'ecran
 */
const props = defineProps({
  label: { type: [String, Number], default: '' },
  removable: { type: Boolean, default: false },
  removeLabel: { type: String, default: '' },
  disabled: { type: Boolean, default: false },
})
defineEmits(['remove'])
const removeText = () => props.removeLabel || `Retirer ${props.label}`
</script>

<template>
  <span class="ui-chip">
    <span class="ui-chip__label"><slot>{{ label }}</slot></span>
    <button v-if="removable" type="button" class="ui-chip__remove" :title="removeText()" :aria-label="removeText()" :disabled="disabled" @click.stop="$emit('remove')">
      <v-icon icon="mdi-close" size="14" />
    </button>
  </span>
</template>
