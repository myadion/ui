<script setup>
/*
 * UNE SEMAINE EN COLONNES (Adion UI, mode outil, 2026-11-18) : un calendrier
 * de publications, de passages, d'interventions - une colonne par jour, ce
 * qui y est prevu dessous. Sur telephone, les jours passent les uns sous les
 * autres.
 *
 *   days    [{ key, label, items: [] }]
 *   empty   ce que dit un jour sans rien (« — »)
 *   #item   ({ item, day }) le dessin d'une chose prevue
 */
defineProps({
  days: { type: Array, default: () => [] },
  empty: { type: String, default: '—' },
})
</script>

<template>
  <div class="ui-days">
    <section v-for="day in days" :key="day.key" class="ui-days__day" :aria-label="day.label">
      <h3 class="ui-days__head">{{ day.label }}</h3>
      <template v-for="(item, index) in day.items" :key="item.id ?? index"><slot name="item" :item="item" :day="day" /></template>
      <p v-if="!day.items?.length" class="ui-days__empty">{{ empty }}</p>
    </section>
  </div>
</template>
