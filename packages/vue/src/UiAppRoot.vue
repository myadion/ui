<script setup>
/*
 * LA RACINE D'UNE APPLICATION (Adion UI, mode outil, 2026-12-16) : ce que
 * Vuetify attend tout en haut de l'arbre (v-app : le theme, les couches des
 * fenetres, des menus et des tiroirs), pose une seule fois, autour de la coque.
 * Cousin de UiGateLayout, qui le pose lui-meme pour un ecran seul.
 *
 *   slot default  la coque (UiAppShell), puis ce qui flotte au-dessus d'elle
 */
</script>

<template>
  <v-app class="ui-approot"><slot /></v-app>
</template>
