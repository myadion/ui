<script setup>
/*
 * UNE AIDE EN INFOBULLE, HORS D'UN CHAMP (Adion UI, mode outil, 2026-11-18) :
 * la petite marque « ? » a cote d'un titre, d'une etiquette ou d'un mot d'une
 * phrase. L'explication vient au survol ou au clavier, sans prendre de place.
 * Dans un champ, la prop `tip` du champ suffit.
 *
 *   text   l'explication
 */
defineProps({
  text: { type: String, default: '' },
})
</script>

<template>
  <v-tooltip location="top" max-width="320" :open-delay="120">
    <template #activator="{ props: on }">
      <span v-bind="on" class="ui-tip" tabindex="0" role="img" :aria-label="text" @click.stop><v-icon icon="mdi-help-circle-outline" size="14" /></span>
    </template>
    {{ text }}
  </v-tooltip>
</template>
