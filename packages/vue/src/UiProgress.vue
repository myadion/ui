<script setup>
/*
 * L'AVANCEMENT D'UN ENVOI (Adion UI, mode outil, 2026-11-18) : une barre qui
 * se remplit pendant qu'un fichier part, et la phrase qui dit ou l'on en est.
 * Pour la part d'un forfait ou d'une limite, UiMeter.
 *
 *   value  de 0 a 100
 *   label  la phrase dessous (« Envoi 42 % - gardez cette page ouverte. »)
 */
defineProps({
  value: { type: Number, default: 0 },
  label: { type: String, default: '' },
})
</script>

<template>
  <div class="ui-progress">
    <div class="ui-progress__track" role="progressbar" aria-valuemin="0" aria-valuemax="100" :aria-valuenow="Math.round(value)" :aria-label="label || 'Avancement'">
      <span class="ui-progress__fill" :style="{ width: `${Math.max(0, Math.min(100, value))}%` }" />
    </div>
    <p v-if="label" class="ui-progress__label">{{ label }}</p>
  </div>
</template>
