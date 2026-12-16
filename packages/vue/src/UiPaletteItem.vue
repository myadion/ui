<script setup>
/*
 * UNE BRIQUE A GLISSER D'UNE PALETTE (Adion UI, mode outil, 2026-12-15) : ce
 * qu'on prend dans une liste pour le deposer sur une surface de travail - un
 * noeud sur un canevas, un bloc dans une page. Le kit dessine la brique et
 * lance le geste ; l'application dit ce qu'elle transporte, en remplissant le
 * `dataTransfer` de l'evenement `drag`.
 *
 *   icon, title, text   l'icone, le nom, une ligne d'explication
 *   color               le filet de gauche : la couleur que l'application donne a cette sorte de brique
 *   disabled            la brique reste lisible mais ne se glisse pas
 *   slot default        ses etiquettes (UiBadge), entre le nom et l'explication
 *
 *   drag (event)        le glisser commence
 */
const props = defineProps({
  icon: { type: String, default: '' },
  title: { type: String, default: '' },
  text: { type: String, default: '' },
  color: { type: String, default: '' },
  disabled: { type: Boolean, default: false },
})
const emit = defineEmits(['drag'])

function start(event) {
  if (props.disabled) {
    event.preventDefault()
    return
  }
  emit('drag', event)
}
</script>

<template>
  <div
    class="ui-palette-item"
    :class="{ 'is-disabled': disabled }"
    :style="color ? { '--ui-palette-color': color } : undefined"
    :draggable="!disabled"
    :aria-disabled="disabled || undefined"
    @dragstart="start"
  >
    <span class="ui-palette-item__head">
      <v-icon v-if="icon" :icon="icon" size="16" aria-hidden="true" />
      <strong class="ui-palette-item__title">{{ title }}</strong>
    </span>
    <span v-if="$slots.default" class="ui-palette-item__tags"><slot /></span>
    <span v-if="text" class="ui-palette-item__text">{{ text }}</span>
  </div>
</template>
