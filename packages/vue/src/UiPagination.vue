<script setup>
/*
 * LA PAGINATION SEULE (Adion UI, mode outil, 2026-11-18) : pour une liste qui
 * n'est pas un UiTable (des cartes, une grille) ou dont la page est tenue par
 * l'ecran. UiTable pose la sienne ; on ne s'en sert pas a cote de lui.
 *
 *   v-model:page       la page ouverte (1 pour la premiere)
 *   v-model:per-page   le nombre de lignes par page ; changer revient a la page 1
 *   pages              le nombre de pages
 *   total              le nombre d'elements, dit en clair a droite (`noun` : « élément(s) »)
 *   sizes              les tailles proposees ; vide : pas de choix de taille
 *
 * `change` suit chaque geste, apres les deux v-model : l'ecran recharge.
 */
defineProps({
  page: { type: Number, default: 1 },
  perPage: { type: Number, default: 25 },
  pages: { type: Number, default: 1 },
  total: { type: Number, default: null },
  sizes: { type: Array, default: () => [10, 25, 50, 100] },
  noun: { type: String, default: 'élément(s)' },
})
const emit = defineEmits(['update:page', 'update:perPage', 'change'])

function setPage(value) {
  emit('update:page', Number(value || 1))
  emit('change')
}
function setSize(value) {
  emit('update:perPage', Number(value || 25))
  emit('update:page', 1)
  emit('change')
}
</script>

<template>
  <nav class="ui-pagination" aria-label="Pagination">
    <v-select
      v-if="sizes.length"
      :model-value="perPage"
      :items="sizes"
      density="compact"
      variant="outlined"
      hide-details
      aria-label="Nombre de lignes par page"
      class="ui-control ui-pagination__size"
      @update:model-value="setSize"
    />
    <v-pagination :model-value="page" :length="Math.max(1, Number(pages || 1))" density="compact" total-visible="7" @update:model-value="setPage" />
    <span v-if="total !== null" class="ui-pagination__total">{{ Number(total || 0) }} {{ noun }}</span>
  </nav>
</template>
