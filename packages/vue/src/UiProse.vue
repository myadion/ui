<script setup>
/*
 * UN DOCUMENT RENDU PAR L'API (Adion UI, mode outil, 2026-11-29) : une page
 * de documentation, un rapport, une notice - du HTML que le serveur a rendu
 * ET NETTOYE (plus aucune balise ni attribut actif), mis en page comme un
 * document qu'on lit : titres, listes, tableaux, code, images, encadres
 * (`.custom-block` tip, info, warning, danger) et cartes (`.cards`, `.card`).
 * Cousin de UiRichText (un texte court dans une ligne de fil) : ici la page
 * entiere, au pas d'un document.
 *
 *   html     le document, deja nettoye par le serveur : le kit ne nettoie rien
 *   variant  le dialecte du document, pour ses classes propres
 *            (« report » : chapeau, compteurs, encarts et constats d'un rapport)
 *   busy     le document se redessine (un apercu qui suit la frappe)
 *   empty    ce qui se dit quand le document est vide
 */
defineProps({
  html: { type: String, default: '' },
  variant: { type: String, default: '' },
  busy: { type: Boolean, default: false },
  empty: { type: String, default: 'Rien à afficher pour le moment.' },
})
</script>

<template>
  <article class="ui-prose" :class="[variant ? `is-${variant}` : '', { 'is-busy': busy }]" :aria-busy="busy || undefined">
    <!-- eslint-disable-next-line vue/no-v-html -- le serveur a rendu et nettoye le document -->
    <div v-if="html" class="ui-prose__body" v-html="html" />
    <p v-else class="ui-prose__empty">{{ empty }}</p>
  </article>
</template>
