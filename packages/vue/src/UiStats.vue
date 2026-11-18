<script setup>
/*
 * UNE RANGEE DE CHIFFRES (Adion UI, mode outil, 2026-11-18) : les UiStat d'un
 * ecran, cote a cote, au meme pas - sans que la page ecrive la grille. Sur
 * telephone ils passent les uns sous les autres.
 *
 *   band   les memes chiffres serres dans un cadre, juste sous l'en-tete
 *   slot   des UiStat
 */
defineProps({
  band: { type: Boolean, default: false },
})
</script>

<template>
  <div class="ui-stats" :class="{ 'is-band': band }"><slot /></div>
</template>
