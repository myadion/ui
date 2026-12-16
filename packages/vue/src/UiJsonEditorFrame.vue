<script setup>
/*
 * LE CADRE D'UN EDITEUR JSON (Adion UI, mode outil, 2026-12-16) : la place ou
 * l'application monte son editeur (vanilla-jsoneditor), habille par le kit -
 * le filet, les coins, la hauteur, et des caracteres lisibles (12 px au
 * moins : ses reglages d'origine descendaient a 8). Le kit ne charge pas
 * l'editeur : il l'encadre. Pour du JSON qu'on lit sans l'ecrire, UiJsonView.
 *
 *   label   ce qu'on edite, pour les lecteurs d'ecran
 *   slot    l'editeur
 */
defineProps({
  label: { type: String, default: 'Éditeur JSON' },
})
</script>

<template>
  <div class="ui-jsonframe" role="group" :aria-label="label"><slot /></div>
</template>
