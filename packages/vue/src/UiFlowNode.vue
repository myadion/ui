<script setup>
import { computed } from 'vue'
import { tone as toTone } from './tone'

/*
 * UN NOEUD D'UN GRAPHE (Adion UI, mode outil, 2026-12-15) : une etape posee
 * sur un UiFlowCanvas - sa tuile et son icone, son titre et son resume
 * dessous, ses sorties et ses poignees de liaison. Le kit dessine ;
 * l'application tient la position et les gestes : les evenements de la souris
 * poses sur le composant (mousedown, click, contextmenu...) arrivent sur le noeud.
 *
 *   id            l'identifiant du noeud, lisible sur l'element (`data-node-id`)
 *   x, y          sa position dans le repere du canevas
 *   width, height son cadre ; coreWidth, coreHeight : sa tuile
 *   icon, title, subtitle
 *   shape         start (une entree), end (une sortie), test (un choix, en pointille) ; vide : une etape
 *   tone          la teinte de l'icone (ok, warn, bad, info, accent, muted)
 *   state         l'etat d'une execution : ok, bad, skipped, active
 *   selected      le noeud est choisi ; focus : il est montre du doigt
 *   errors        ce qui l'empeche d'etre valide, dessous
 *   outputs       [{ key, side, label?, linked?, offset? }] : ses sorties. `side`
 *                 right, left, top ou bottom ; `linked` : deja reliee (un point,
 *                 sinon un « + ») ; `offset` la decale le long du bord, en pixels
 *   handles       [{ key, side, slot, label? }] : des poignees d'ou tirer un lien
 *
 *   port-down (event, cle ou slot, cote)   une sortie ou une poignee est saisie
 *   output-click (sortie, event), handle-click (poignee)
 */
const props = defineProps({
  id: { type: String, default: '' },
  x: { type: Number, default: 0 },
  y: { type: Number, default: 0 },
  width: { type: Number, default: 124 },
  height: { type: Number, default: 120 },
  coreWidth: { type: Number, default: 72 },
  coreHeight: { type: Number, default: 72 },
  icon: { type: String, default: '' },
  title: { type: String, default: '' },
  subtitle: { type: String, default: '' },
  shape: { type: String, default: '' },
  tone: { type: String, default: '' },
  state: { type: String, default: '' },
  selected: { type: Boolean, default: false },
  focus: { type: Boolean, default: false },
  errors: { type: Array, default: () => [] },
  outputs: { type: Array, default: () => [] },
  handles: { type: Array, default: () => [] },
})
const emit = defineEmits(['port-down', 'output-click', 'handle-click'])

const frame = computed(() => ({
  left: `${props.x}px`,
  top: `${props.y}px`,
  width: `${props.width}px`,
  minHeight: `${props.height}px`,
  '--ui-flow-core-w': `${props.coreWidth}px`,
  '--ui-flow-core-h': `${props.coreHeight}px`,
}))
const toneClass = computed(() => (props.tone ? `is-tone-${toTone(props.tone)}` : ''))
</script>

<template>
  <div
    class="ui-flownode"
    :class="[shape && `is-${shape}`, toneClass, state && `is-state-${state}`, { 'is-selected': selected, 'is-focus': focus }]"
    :data-node-id="id"
    :style="frame"
  >
    <div class="ui-flownode__core">
      <v-icon v-if="icon" :icon="icon" size="30" class="ui-flownode__icon" />
      <button
        v-for="output in outputs"
        :key="output.key"
        type="button"
        class="ui-flownode__out"
        :class="`is-${output.side || 'right'}`"
        :style="{ '--ui-flow-slot': `${Number(output.offset || 0)}px` }"
        :aria-label="output.label || 'Sortie'"
        @mousedown.stop.prevent="emit('port-down', $event, output.key, output.side || 'right')"
        @click.stop="emit('output-click', output, $event)"
      >
        <span class="ui-flownode__line" />
        <span class="ui-flownode__plus" :class="{ 'is-linked': output.linked }">
          <v-icon v-if="!output.linked" icon="mdi-plus" size="12" />
          <span v-else class="ui-flownode__dot" />
        </span>
        <span v-if="!output.linked && output.label" class="ui-flownode__outlabel">{{ output.label }}</span>
      </button>
      <button
        v-for="handle in handles"
        :key="handle.key"
        type="button"
        class="ui-flownode__handle"
        :class="`is-${handle.side}`"
        :title="handle.label || undefined"
        :aria-label="handle.label || 'Liaison'"
        @mousedown.stop.prevent="emit('port-down', $event, handle.slot, handle.side)"
        @click.stop="emit('handle-click', handle)"
      />
    </div>
    <div class="ui-flownode__text">
      <div class="ui-flownode__title">{{ title }}</div>
      <div v-if="subtitle" class="ui-flownode__sub">{{ subtitle }}</div>
    </div>
    <ul v-if="errors.length" class="ui-flownode__errors">
      <li v-for="error in errors" :key="error">{{ error }}</li>
    </ul>
  </div>
</template>
