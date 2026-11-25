<script setup>
/*
 * DES VOLETS COTE A COTE (Adion UI, mode outil, 2026-11-18) : une liste, ce
 * qu'on y a choisi, puis son detail - trois lectures du meme objet qu'on garde
 * sous les yeux ensemble (les appels, l'echange, le message). Chaque volet a
 * son titre et defile pour lui-meme, a hauteur bornee ; quand la place manque,
 * les volets passent les uns sous les autres.
 *
 *   panes   [{ key, title, count, wide, mono }]
 *           count : un nombre a cote du titre ; wide : le volet prend deux parts ;
 *           mono : le titre est un identifiant, en chasse fixe
 *   #<key>  le contenu du volet
 *   label   ce que montrent les volets, pour les lecteurs d'ecran
 */
defineProps({
  panes: { type: Array, default: () => [] },
  label: { type: String, default: 'Volets' },
})
</script>

<template>
  <div class="ui-panes" role="group" :aria-label="label">
    <section v-for="pane in panes" :key="pane.key" class="ui-panes__pane" :class="{ 'is-wide': pane.wide }" :aria-label="pane.title">
      <h3 class="ui-panes__title" :class="{ 'ui-mono': pane.mono }" :title="pane.title">{{ pane.title }}<span v-if="pane.count !== undefined" class="ui-panes__count">{{ pane.count }}</span></h3>
      <div class="ui-panes__body" tabindex="0"><slot :name="pane.key" :pane="pane" /></div>
    </section>
  </div>
</template>
