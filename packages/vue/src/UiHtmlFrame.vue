<script setup>
/*
 * UN DOCUMENT RECU, DANS UN CADRE ISOLE (Adion UI, mode outil, 2026-11-18) :
 * un courriel tel que la boite du destinataire l'affiche, relu par l'equipe.
 * Ni script, ni formulaire, ni lien qui emmene ailleurs (`sandbox` vide,
 * aucun referent) : ce qui a ete recu reste du contenu recu, meme quand c'est
 * nous qui l'avons ecrit.
 *
 *   html     le document entier
 *   title    ce que le cadre contient, pour un lecteur d'ecran
 *   label    une ligne au-dessus du cadre (« Tel que le client le voit »)
 *   height   la hauteur du cadre (60vh par defaut)
 *   #actions les gestes de la ligne du haut, a droite
 *   #default ce qui remplace le cadre (le texte brut, par exemple)
 */
defineProps({
  html: { type: String, default: '' },
  title: { type: String, default: 'Document' },
  label: { type: String, default: '' },
  height: { type: String, default: '60vh' },
})
</script>

<template>
  <figure class="ui-htmlframe">
    <figcaption v-if="label || $slots.actions" class="ui-htmlframe__bar">
      <span>{{ label }}</span>
      <span v-if="$slots.actions" class="ui-htmlframe__actions"><slot name="actions" /></span>
    </figcaption>
    <div v-if="$slots.default" class="ui-htmlframe__alt"><slot /></div>
    <iframe v-else class="ui-htmlframe__frame" sandbox="" referrerpolicy="no-referrer" :title="title" :srcdoc="html" :style="{ height }" />
  </figure>
</template>
