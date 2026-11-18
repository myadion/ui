<script setup>
/*
 * UN FORMULAIRE ET SON APERCU, COTE A COTE (Adion UI, mode outil, 2026-11-18) :
 * a gauche ce qu'on compose, a droite ce que le destinataire recevra - un
 * devis, une facture, un message. L'apercu reste en vue pendant qu'on defile
 * le formulaire ; sur ecran etroit, il passe dessous.
 *
 *   slot default   le formulaire (des UiSection)
 *   slot preview   l'apercu
 *   label          le nom de l'apercu, lu par les lecteurs d'ecran
 */
defineProps({
  label: { type: String, default: 'Aperçu' },
})
</script>

<template>
  <div class="ui-previewlayout">
    <div class="ui-previewlayout__form"><slot /></div>
    <aside class="ui-previewlayout__preview" :aria-label="label"><slot name="preview" /></aside>
  </div>
</template>
