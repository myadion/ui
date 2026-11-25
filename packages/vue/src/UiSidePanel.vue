<script setup>
/*
 * UN VOLET DE NAVIGATION D'UN OUTIL (Adion UI, mode outil, 2026-11-18) : la
 * colonne qu'une application pose a cote d'une page pour s'y deplacer - un
 * arbre de routes, une liste de definitions. Trois etages : en haut ses
 * outils, qui ne bougent pas (une recherche, Actualiser) ; au centre la liste,
 * qui defile seule ; en bas un geste, toujours en vue. Le volet prend la
 * hauteur de son cadre et porte les reglages du mode outil.
 *
 *   label        ce que montre le volet, pour les lecteurs d'ecran
 *   loading      la liste se charge : un trait sous les outils
 *   slot tools   la recherche et ses gestes (UiToolbar)
 *   slot default la liste (UiTree, UiQueue...)
 *   slot footer  le geste du bas (un UiButton `block`)
 */
defineProps({
  label: { type: String, default: 'Navigation' },
  loading: { type: Boolean, default: false },
})
</script>

<template>
  <nav class="ui-tool ui-sidepanel" :aria-label="label">
    <div v-if="$slots.tools" class="ui-sidepanel__tools"><slot name="tools" /></div>
    <v-progress-linear v-if="loading" indeterminate height="2" class="ui-sidepanel__loading" aria-label="Chargement" />
    <div class="ui-sidepanel__body"><slot /></div>
    <div v-if="$slots.footer" class="ui-sidepanel__footer"><slot name="footer" /></div>
  </nav>
</template>
