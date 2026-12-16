<script setup>
/*
 * LA BARRE D'ENREGISTREMENT D'UNE SAISIE EN COURS (Adion UI, mode outil,
 * 2026-12-07) : collee en bas du volet tant qu'on modifie une longue liste -
 * des prix, des reglages ligne par ligne - elle dit ou l'on en est a gauche et
 * porte Annuler et Enregistrer a droite, toujours sous la main.
 * UiFormLayout pose la sienne ; on ne s'en sert que hors de ce gabarit.
 *
 *   text   ou l'on en est (« 3 lignes modifiees. »)
 *   tone   bad ou warn quand quelque chose empeche d'enregistrer
 *   slot   les boutons, Annuler puis l'action
 */
defineProps({
  text: { type: String, default: '' },
  tone: { type: String, default: '' },
})
</script>

<template>
  <div class="ui-savebar ui-savebar--alone" role="status">
    <span class="ui-savebar__state" :class="tone && `is-tone-${tone}`"><slot name="text">{{ text }}</slot></span>
    <slot />
  </div>
</template>
