<script setup>
import { computed, ref } from 'vue'

/*
 * UN PLAN QU'ON REGARDE ET QU'ON ANNOTE (Adion UI, mode outil, 2026-12-16) :
 * le plan d'un etage, d'un site, d'une salle, et tout ce qui se pose dessus -
 * des cartes peintes par l'ecran, des zones, des reperes, des points. UNE
 * SEULE TRANSFORMATION : tout vit dans une scene dont le pixel est celui du
 * plan, et c'est la scene entiere qu'on deplace, zoome et tourne (`view`). Les
 * reperes et les etiquettes gardent leur taille a l'ecran et se lisent a
 * l'endroit, quel que soit le zoom ou la rotation.
 *
 * Le kit DESSINE ; il ne decide d'aucun geste. L'ecran ecoute la souris et le
 * clavier sur le composant (pointerdown, pointermove, wheel, keydown...) et
 * reconnait ce qui est sous le curseur a ses attributs : data-point,
 * data-pin, data-zone, data-handle (nw, n, ne, e, se, s, sw, w), data-vertex.
 *
 *   width, height  la taille de la scene, en pixels du plan
 *   view      { s, r, tx, ty } : echelle, rotation (degres), deplacement (pixels du cadre)
 *   cursor    grab (defaut), grabbing, crosshair, move
 *   editing   on travaille sur les zones : elles se saisissent, avec leurs
 *             poignees ; les points et les reperes laissent passer la souris
 *   images    [{ key, src, hidden, contrast, multiply }]  les fonds, empiles ;
 *             contrast en pour cent ; multiply : un masque noir sur blanc dont
 *             le blanc s'efface. `load` ({ key, width, height }) a leur arrivee
 *   layers    [{ key, hidden, front, left, top, width, height }]  des toiles
 *             (canvas) que l'ecran peint lui-meme : `canvas(key)` rend l'element
 *   zones     [{ id, label, x1, y1, x2, y2, points, labelAt, selected }]
 *             un rectangle, ou un polygone (`points` [{ x, y }], son nom pose
 *             en `labelAt`) ; `zonesHidden` les cache
 *   draft     { x1, y1, x2, y2 } : le rectangle en cours de trace
 *   trace     { points, cursor } : le polygone en cours, et le point sous le curseur
 *   anchors   [{ id, x, y, label, title, dashed, radius }]  des reperes fixes
 *             (un losange) ; dashed : estime, avec son rayon d'incertitude
 *   pins      [{ id, x, y, label, title, selected }]  des reperes qu'on deplace
 *   points    [{ id, x, y, color, square, selected, title }]  des mesures ;
 *             la couleur est une donnee ; sans couleur, le point est en creux
 *   hint      une phrase en bas a gauche (« Aucun plan pour cet étage. »)
 *   label     ce que montre le plan, pour les lecteurs d'ecran
 *
 *   frame (expose)   le cadre, pour le mesurer et capturer le pointeur
 */
const props = defineProps({
  width: { type: Number, default: 0 },
  height: { type: Number, default: 0 },
  view: { type: Object, default: () => ({ s: 1, r: 0, tx: 0, ty: 0 }) },
  cursor: { type: String, default: 'grab' },
  editing: { type: Boolean, default: false },
  images: { type: Array, default: () => [] },
  layers: { type: Array, default: () => [] },
  zones: { type: Array, default: () => [] },
  zonesHidden: { type: Boolean, default: false },
  zoneFallback: { type: String, default: 'Sans nom' },
  draft: { type: Object, default: null },
  trace: { type: Object, default: null },
  anchors: { type: Array, default: () => [] },
  anchorsHidden: { type: Boolean, default: false },
  pins: { type: Array, default: () => [] },
  pinsHidden: { type: Boolean, default: false },
  points: { type: Array, default: () => [] },
  pointsHidden: { type: Boolean, default: false },
  hint: { type: String, default: '' },
  label: { type: String, default: 'Plan' },
})
const emit = defineEmits(['load'])

const HANDLES = ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w']
const frame = ref(null)
const canvases = {}
const keep = (key, el) => { if (el) canvases[key] = el; else delete canvases[key] }
defineExpose({ frame, canvas: (key) => canvases[key] || null })

const inv = computed(() => 1 / (Number(props.view.s) || 1))
const sceneStyle = computed(() => ({
  width: `${props.width}px`,
  height: `${props.height}px`,
  transform: `translate(${props.view.tx}px, ${props.view.ty}px) rotate(${props.view.r}deg) scale(${props.view.s})`,
  '--ui-plan-inv': inv.value,
  '--ui-plan-unrot': `${-props.view.r}deg`,
}))
const px = (v) => (v === undefined || v === null ? undefined : `${v}px`)
const at = (item) => ({ left: `${item.x}px`, top: `${item.y}px` })
const box = (zone) => ({ left: `${zone.x1}px`, top: `${zone.y1}px`, width: `${zone.x2 - zone.x1}px`, height: `${zone.y2 - zone.y1}px` })
const layerStyle = (layer) => ({ left: px(layer.left ?? 0), top: px(layer.top ?? 0), width: px(layer.width), height: px(layer.height) })
const path = (points) => points.map((p) => `${p.x},${p.y}`).join(' ')
const traced = computed(() => (props.trace ? path(props.trace.cursor ? [...props.trace.points, props.trace.cursor] : props.trace.points) : ''))
const edited = computed(() => (props.editing && !props.trace ? props.zones.find((zone) => zone.selected && zone.points) || null : null))
const loaded = (image, event) => emit('load', { key: image.key, width: event.target.naturalWidth, height: event.target.naturalHeight })
</script>

<template>
  <div
    ref="frame"
    class="ui-plan"
    :class="[`is-cursor-${cursor}`, { 'is-editing': editing }]"
    tabindex="0"
    role="application"
    :aria-label="label"
  >
    <div class="ui-plan__scene" :style="sceneStyle">
      <img
        v-for="image in images"
        v-show="!image.hidden"
        :key="image.key"
        :src="image.src"
        alt=""
        class="ui-plan__image"
        :class="{ 'is-multiply': image.multiply }"
        :style="{ filter: image.contrast && image.contrast !== 100 ? `contrast(${image.contrast}%)` : undefined }"
        draggable="false"
        @load="loaded(image, $event)"
      >

      <canvas
        v-for="layer in layers"
        v-show="!layer.hidden"
        :key="layer.key"
        :ref="(el) => keep(layer.key, el)"
        class="ui-plan__layer"
        :class="{ 'is-front': layer.front }"
        :style="layerStyle(layer)"
      />

      <template v-for="zone in zones" :key="zone.id">
        <div v-if="!zone.points" v-show="!zonesHidden" class="ui-plan__zone" :class="{ 'is-selected': zone.selected }" :style="box(zone)" :data-zone="zone.id">
          <span class="ui-plan__tag">{{ zone.label || zoneFallback }}</span>
          <template v-if="editing && zone.selected">
            <span v-for="handle in HANDLES" :key="handle" class="ui-plan__handle" :class="`is-${handle}`" :data-handle="handle" />
          </template>
        </div>
        <div v-else v-show="!zonesHidden" class="ui-plan__zone is-label" :class="{ 'is-selected': zone.selected }" :style="at(zone.labelAt || { x: (zone.x1 + zone.x2) / 2, y: (zone.y1 + zone.y2) / 2 })">
          <span class="ui-plan__tag">{{ zone.label || zoneFallback }}</span>
        </div>
      </template>
      <div v-if="draft" class="ui-plan__zone is-draft" :style="box(draft)" />

      <svg v-show="!zonesHidden" class="ui-plan__shapes" :width="width" :height="height" :viewBox="`0 0 ${width} ${height}`" aria-hidden="true">
        <template v-for="zone in zones" :key="zone.id">
          <polygon v-if="zone.points" class="ui-plan__shape" :class="{ 'is-selected': zone.selected }" :points="path(zone.points)" :data-zone="zone.id" />
        </template>
        <template v-if="edited">
          <circle v-for="(vertex, index) in edited.points" :key="index" class="ui-plan__vertex" :cx="vertex.x" :cy="vertex.y" :r="5 * inv" :data-vertex="index" />
        </template>
        <template v-if="trace">
          <polyline class="ui-plan__shape is-trace" :points="traced" />
          <circle
            v-for="(vertex, index) in trace.points"
            :key="`t${index}`"
            class="ui-plan__vertex"
            :class="{ 'is-first': index === 0 && trace.points.length >= 3 }"
            :cx="vertex.x"
            :cy="vertex.y"
            :r="(index === 0 ? 6 : 4) * inv"
          />
        </template>
      </svg>

      <template v-for="anchor in anchors" :key="anchor.id">
        <span
          v-show="!anchorsHidden && anchor.dashed && anchor.radius > 0"
          class="ui-plan__halo"
          :style="{ left: `${anchor.x}px`, top: `${anchor.y}px`, width: `${anchor.radius * 2}px`, height: `${anchor.radius * 2}px` }"
        />
        <span v-show="!anchorsHidden" class="ui-plan__anchor" :class="{ 'is-dashed': anchor.dashed }" :style="at(anchor)" :title="anchor.title || anchor.label || undefined">
          <span class="ui-plan__tag">{{ anchor.label }}</span>
        </span>
      </template>

      <span
        v-for="pin in pins"
        v-show="!pinsHidden"
        :key="pin.id"
        class="ui-plan__pin"
        :class="{ 'is-selected': pin.selected }"
        :style="at(pin)"
        :data-pin="pin.id"
        :title="pin.title || pin.label || undefined"
      >
        <span class="ui-plan__tag">{{ pin.label }}</span>
      </span>

      <span
        v-for="point in points"
        v-show="!pointsHidden"
        :key="point.id"
        class="ui-plan__point"
        :class="{ 'is-square': point.square, 'is-selected': point.selected }"
        :style="{ left: `${point.x}px`, top: `${point.y}px`, background: point.color || 'transparent' }"
        :data-point="point.id"
        :title="point.title || undefined"
      />
    </div>

    <p v-if="hint" class="ui-plan__hint">{{ hint }}</p>
  </div>
</template>
