<script setup>
/*
 * UNE GRILLE DE CHAMPS (Adion UI, mode outil, 2026-11-18) : quelques champs
 * cote a cote a l'interieur d'un formulaire deja ouvert - un bloc d'une fiche,
 * une ligne « nom, code », des interrupteurs. UiForm `grid` range tout un
 * formulaire ; ici on range un groupe, sans ouvrir de second <form>.
 * Sur telephone, les champs passent les uns sous les autres.
 *
 *   columns   2 (par defaut), 3 ou 4 colonnes sur grand ecran
 *   slot      des champs du kit ; un champ `wide` prend toute la ligne
 */
defineProps({
  columns: { type: Number, default: 2, validator: (v) => [2, 3, 4].includes(v) },
})
</script>

<template>
  <div class="ui-fieldgrid" :class="`is-cols-${columns}`"><slot /></div>
</template>
