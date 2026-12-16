<script setup>
import { computed, ref, useId } from 'vue'

/*
 * LE CANEVAS D'UN GRAPHE (Adion UI, mode outil, 2026-12-15) : la surface ou
 * l'on dessine un enchainement - des noeuds (UiFlowNode) relies par des liens
 * fleches -, qu'on deplace et qu'on agrandit. Le kit dessine ; l'application
 * tient le graphe, la vue et tous les gestes : les evenements de la souris
 * poses sur le composant (mousedown, mousemove, wheel, drop, contextmenu...)
 * arrivent tels quels sur la surface, dont l'element est expose (`el`) pour
 * la mesurer.
 *
 *   view          { x, y, scale } : le deplacement et l'agrandissement de la vue
 *   grid          le pas de la trame de points, en pixels a l'echelle 1
 *   edges         [{ id, d, preview?, selectable?, tag?, mx?, my? }] : `d` le trace
 *                 SVG dans le repere des noeuds ; `tag` une etiquette cliquable
 *                 posee en (mx, my) ; `preview` un lien en cours de trace
 *   selectedEdge  l'identifiant du lien choisi
 *   marquee       { left, top, width, height } (valeurs CSS) : le lasso, ou null
 *   selecting     un lasso est en cours (curseur en croix)
 *   loading       le graphe se charge : un voile, pas de noeuds
 *   errors, errorsTitle   des erreurs qui ne tiennent a aucun noeud, en haut a gauche
 *   toast         une confirmation breve au centre (« Enregistrement effectue »)
 *   label         ce que montre le canevas, pour les lecteurs d'ecran
 *
 *   slot toolbar  la barre au-dessus de la surface (UiToolbar)
 *   slot notice   des encadres entre la barre et la surface
 *   slot default  les noeuds (UiFlowNode), dans le repere de la vue
 *   slot overlay  ce qui flotte sur la surface sans suivre la vue (UiFloatPanel, UiContextMenu)
 *   slot actions  les gestes de l'ecran, flottants en bas au centre
 *
 *   edge-down (lien, event), edge-click (lien), tag-click (lien)
 */
defineOptions({ inheritAttrs: false })
const props = defineProps({
  view: { type: Object, default: () => ({ x: 0, y: 0, scale: 1 }) },
  grid: { type: Number, default: 16 },
  edges: { type: Array, default: () => [] },
  selectedEdge: { type: String, default: '' },
  marquee: { type: Object, default: null },
  selecting: { type: Boolean, default: false },
  loading: { type: Boolean, default: false },
  errors: { type: Array, default: () => [] },
  errorsTitle: { type: String, default: '' },
  toast: { type: String, default: '' },
  label: { type: String, default: 'Canevas' },
})
const emit = defineEmits(['edge-down', 'edge-click', 'tag-click'])

const el = ref(null)
defineExpose({ el })

const arrowId = `ui-flow-arrow-${useId()}`
const scale = computed(() => Number(props.view?.scale || 1))
const viewportStyle = computed(() => ({
  transform: `translate(${Number(props.view?.x || 0)}px, ${Number(props.view?.y || 0)}px) scale(${scale.value})`,
}))
/* La trame suit la vue : son pas grandit avec l'echelle, son origine avec le deplacement. */
const graphStyle = computed(() => {
  const size = Math.max(10, Math.round(Math.max(8, Math.round(props.grid * scale.value)) * 1.25))
  return {
    backgroundSize: `${size}px ${size}px`,
    backgroundPosition: `${Math.round(Number(props.view?.x || 0))}px ${Math.round(Number(props.view?.y || 0))}px`,
  }
})
</script>

<template>
  <div class="ui-flow">
    <div v-if="$slots.toolbar" class="ui-flow__bar"><slot name="toolbar" /></div>
    <div v-if="$slots.notice" class="ui-flow__notice"><slot name="notice" /></div>
    <div
      ref="el"
      class="ui-flow__graph"
      :class="{ 'is-selecting': selecting }"
      role="application"
      :aria-label="label"
      :style="graphStyle"
      v-bind="$attrs"
    >
      <div v-if="loading" class="ui-flow__veil"><v-progress-circular indeterminate size="30" width="3" aria-label="Chargement" /></div>
      <div v-if="errors.length" class="ui-flow__errors" role="alert">
        <strong v-if="errorsTitle">{{ errorsTitle }}</strong>
        <ul><li v-for="error in errors" :key="error">{{ error }}</li></ul>
      </div>
      <div v-if="toast" class="ui-flow__toast" role="status"><span><v-icon icon="mdi-check-circle-outline" size="18" />{{ toast }}</span></div>

      <div v-if="!loading" class="ui-flow__viewport" :style="viewportStyle">
        <svg class="ui-flow__edges" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <marker :id="arrowId" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto" markerUnits="strokeWidth">
              <path d="M0,0 L10,3.5 L0,7 z" class="ui-flow__arrow" />
            </marker>
          </defs>
          <template v-for="edge in edges" :key="`${edge.id}_hit`">
            <path
              v-if="edge.selectable"
              :d="edge.d"
              class="ui-flow__edge-hit"
              @mousedown.stop.prevent="emit('edge-down', edge, $event)"
              @click.stop="emit('edge-click', edge)"
            />
          </template>
          <path
            v-for="edge in edges"
            :key="`${edge.id}_visible`"
            :d="edge.d"
            class="ui-flow__edge"
            :class="{ 'is-preview': edge.preview, 'is-selected': !edge.preview && selectedEdge === edge.id }"
            :marker-end="`url(#${arrowId})`"
            @mousedown.stop
            @click.stop="!edge.preview && emit('edge-click', edge)"
          />
          <template v-for="edge in edges" :key="`${edge.id}_label`">
            <g v-if="edge.tag" class="ui-flow__tag" @click.stop="emit('tag-click', edge)">
              <rect :x="edge.mx - 24" :y="edge.my - 11" width="48" height="20" rx="10" />
              <text :x="edge.mx" :y="edge.my + 4" text-anchor="middle">{{ edge.tag }}</text>
            </g>
          </template>
        </svg>
        <slot />
      </div>
      <div v-if="marquee" class="ui-flow__marquee" :style="marquee" />
      <slot name="overlay" />
    </div>
    <div v-if="$slots.actions" class="ui-flow__actions"><slot name="actions" /></div>
  </div>
</template>
