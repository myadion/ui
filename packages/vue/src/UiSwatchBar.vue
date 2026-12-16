<script setup>
import { computed } from 'vue'
import UiSwatch from './UiSwatch.vue'

/*
 * UNE BARRE EN PARTS DE COULEUR (Adion UI, mode outil, 2026-12-16) : ce qui
 * compose un tout, bout a bout, quand la COULEUR EST UNE DONNEE - les classes
 * de signal d'une surface relevee, les categories d'une carte. La barre aide
 * l'oeil ; la legende dit chaque part en clair, a cote de sa couleur. Pour des
 * parts qui portent un ton du kit (ok, warn, bad...), UiShareBar.
 *
 *   parts   [{ key, label, value, color, text? }] ; color : une valeur CSS ;
 *           `text` est ce que dit la legende (« Bon 42 % ») ; a defaut, `label`
 *   total   ce que vaut la barre pleine ; sinon la somme des parts
 *   legend  redit sous la barre chaque part, a cote de sa couleur
 *   label   ce que montre la barre, pour les lecteurs d'ecran
 */
const props = defineProps({
  parts: { type: Array, default: () => [] },
  total: { type: Number, default: 0 },
  legend: { type: Boolean, default: false },
  label: { type: String, default: '' },
})

const size = (part) => Math.abs(Number(part.value) || 0)
const top = computed(() => props.total || props.parts.reduce((sum, part) => sum + size(part), 0) || 1)
const width = (part) => `${Math.min(100, (size(part) / top.value) * 100)}%`
const said = computed(() => [props.label, props.parts.map((part) => part.text ?? part.label).join(', ')].filter(Boolean).join(' : '))
</script>

<template>
  <span class="ui-swatchbar">
    <span class="ui-swatchbar__track" role="img" :aria-label="said" :title="said">
      <template v-for="(part, index) in parts" :key="part.key || index">
        <span v-if="size(part) > 0" class="ui-swatchbar__part" :style="{ width: width(part), background: part.color || undefined }" />
      </template>
    </span>
    <span v-if="legend" class="ui-swatchbar__legend">
      <UiSwatch v-for="(part, index) in parts" :key="part.key || index" square :color="part.color" :label="part.text ?? part.label" />
    </span>
  </span>
</template>
