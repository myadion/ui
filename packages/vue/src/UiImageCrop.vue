<script setup>
import { computed, reactive, ref, watch } from 'vue'

/*
 * UNE IMAGE QU'ON AGRANDIT ET QU'ON RECADRE (Adion UI, mode outil,
 * 2026-11-18). L'image tient dans son cadre ; la molette ou les boutons
 * l'agrandissent (20 % a 400 %). En mode recadrage, on trace un rectangle a
 * la souris, on le deplace, on le redimensionne par ses coins, libre ou a un
 * rapport impose. Le kit ne produit pas le fichier : l'ecran lit le rectangle
 * (`rect()`, en pixels de l'image d'origine) et decoupe lui-meme.
 *
 *   src, alt        l'image
 *   v-model:zoom    l'agrandissement (1 = 100 %)
 *   cropping        le mode recadrage ; le quitter efface le rectangle
 *   ratio           largeur / hauteur imposee (0 : libre)
 *   slot toolbar    les gestes de l'ecran, au-dessus de l'image
 *   emet            `update:selection` (vrai des qu'un rectangle est trace), `reset`
 *   expose          rect() -> { x, y, w, h } ou null ; clear()
 */
const props = defineProps({
  src: { type: String, default: '' },
  alt: { type: String, default: '' },
  zoom: { type: Number, default: 1 },
  cropping: { type: Boolean, default: false },
  ratio: { type: Number, default: 0 },
})
const emit = defineEmits(['update:zoom', 'update:selection', 'reset'])

const image = ref(null)
const canvas = ref(null)
const selection = reactive({ x: 0, y: 0, w: 0, h: 0 })
const drag = reactive({ active: false, startX: 0, startY: 0 })
const action = reactive({ mode: 'none', handle: '', startX: 0, startY: 0, baseX: 0, baseY: 0, baseW: 0, baseH: 0 })
const hasSelection = computed(() => selection.w > 2 && selection.h > 2)
const boxStyle = computed(() => ({ left: `${selection.x}px`, top: `${selection.y}px`, width: `${selection.w}px`, height: `${selection.h}px` }))
const percent = computed(() => Math.round(props.zoom * 100))
watch(hasSelection, (value) => emit('update:selection', value))

const clamp = (value, min, max) => Math.max(min, Math.min(max, value))
function clear() {
  Object.assign(selection, { x: 0, y: 0, w: 0, h: 0 })
  drag.active = false
  action.mode = 'none'
  action.handle = ''
}
watch(() => props.cropping, (on) => { if (!on) clear() })
watch(() => props.src, clear)

function zoomBy(delta) {
  const next = props.zoom + Number(delta || 0)
  emit('update:zoom', clamp(Number(next.toFixed(2)), 0.2, 4))
}
function onWheel(event) {
  const deltaY = Number(event?.deltaY || 0)
  if (!Number.isFinite(deltaY) || deltaY === 0) return
  zoomBy((deltaY < 0 ? 1 : -1) * (event?.ctrlKey ? 0.05 : 0.1))
}
function reset() {
  clear()
  emit('update:zoom', 1)
  emit('reset')
}

const frame = () => (canvas.value instanceof HTMLElement ? canvas.value.getBoundingClientRect() : null)
/* Le cadre est agrandi par une transformation : la souris se lit a l'ecran, le rectangle se pose dans le repere du cadre. */
function point(event, rect) {
  const scale = props.zoom || 1
  return { x: clamp(event.clientX - rect.left, 0, rect.width) / scale, y: clamp(event.clientY - rect.top, 0, rect.height) / scale, width: rect.width / scale, height: rect.height / scale }
}

function begin(mode, event, handle = '') {
  const rect = frame()
  if (!rect) return
  const p = point(event, rect)
  Object.assign(action, { mode, handle, startX: p.x, startY: p.y, baseX: selection.x, baseY: selection.y, baseW: selection.w, baseH: selection.h })
}
function onBoxStart(event) {
  if (!props.cropping || !hasSelection.value) return
  event.preventDefault()
  begin('move', event)
}
function onHandleStart(handle, event) {
  if (!props.cropping || !hasSelection.value) return
  event.preventDefault()
  begin('resize', event, handle)
}
function onStart(event) {
  if (!props.cropping) return
  event.preventDefault()
  if (action.mode === 'move' || action.mode === 'resize') return
  const rect = frame()
  if (!rect) return
  const p = point(event, rect)
  Object.assign(drag, { active: true, startX: p.x, startY: p.y })
  Object.assign(selection, { x: p.x, y: p.y, w: 0, h: 0 })
}

/* Un rectangle au rapport impose, tire depuis un point d'ancrage, sans sortir du cadre. */
function ratioBox(anchorX, anchorY, x, y, width, height, ratio) {
  const dx = x - anchorX
  const dy = y - anchorY
  const signX = dx >= 0 ? 1 : -1
  const signY = dy >= 0 ? 1 : -1
  let absW = Math.abs(dx)
  let absH = Math.abs(dy)
  if (absH === 0 || absW / Math.max(absH, 1e-6) >= ratio) absH = absW / ratio
  else absW = absH * ratio
  const maxW = signX > 0 ? width - anchorX : anchorX
  const maxH = signY > 0 ? height - anchorY : anchorY
  if (absW > maxW) { absW = maxW; absH = absW / ratio }
  if (absH > maxH) { absH = maxH; absW = absH * ratio }
  const cornerX = anchorX + signX * absW
  const cornerY = anchorY + signY * absH
  return { minX: Math.min(anchorX, cornerX), maxX: Math.max(anchorX, cornerX), minY: Math.min(anchorY, cornerY), maxY: Math.max(anchorY, cornerY) }
}

function onMove(event) {
  if (action.mode === 'none' && !drag.active) return
  const rect = frame()
  if (!rect) return
  const { x, y, width, height } = point(event, rect)
  if (action.mode === 'move') {
    selection.x = clamp(action.baseX + (x - action.startX), 0, width - action.baseW)
    selection.y = clamp(action.baseY + (y - action.startY), 0, height - action.baseH)
    return
  }
  if (action.mode === 'resize') {
    const handle = action.handle
    let left = action.baseX
    let top = action.baseY
    let right = action.baseX + action.baseW
    let bottom = action.baseY + action.baseH
    if (handle.includes('n')) top = y
    if (handle.includes('s')) bottom = y
    if (handle.includes('w')) left = x
    if (handle.includes('e')) right = x
    let box = { minX: Math.min(left, right), maxX: Math.max(left, right), minY: Math.min(top, bottom), maxY: Math.max(top, bottom) }
    if (props.ratio) {
      const anchorX = handle.includes('w') ? action.baseX + action.baseW : action.baseX
      const anchorY = handle.includes('n') ? action.baseY + action.baseH : action.baseY
      box = ratioBox(anchorX, anchorY, x, y, width, height, props.ratio)
    }
    const minSize = 4
    if (box.maxX - box.minX < minSize) box.maxX = box.minX + minSize
    if (box.maxY - box.minY < minSize) box.maxY = box.minY + minSize
    selection.x = clamp(box.minX, 0, width)
    selection.y = clamp(box.minY, 0, height)
    selection.w = clamp(box.maxX, 0, width) - selection.x
    selection.h = clamp(box.maxY, 0, height) - selection.y
    return
  }
  if (!props.ratio) {
    selection.x = Math.min(drag.startX, x)
    selection.y = Math.min(drag.startY, y)
    selection.w = Math.abs(x - drag.startX)
    selection.h = Math.abs(y - drag.startY)
    return
  }
  if (x === drag.startX && y === drag.startY) { selection.w = 0; selection.h = 0; return }
  const box = ratioBox(drag.startX, drag.startY, x, y, width, height, props.ratio)
  Object.assign(selection, { x: box.minX, y: box.minY, w: box.maxX - box.minX, h: box.maxY - box.minY })
}
function onEnd() {
  drag.active = false
  if (action.mode !== 'none') { action.mode = 'none'; action.handle = '' }
}

/* Le rectangle, en pixels de l'image d'origine. */
function rect() {
  const element = image.value
  const box = frame()
  if (!element || !box || !hasSelection.value) return null
  const scale = props.zoom || 1
  const scaleX = element.naturalWidth / (box.width / scale)
  const scaleY = element.naturalHeight / (box.height / scale)
  return {
    x: Math.max(0, Math.floor(selection.x * scaleX)),
    y: Math.max(0, Math.floor(selection.y * scaleY)),
    w: Math.max(1, Math.floor(selection.w * scaleX)),
    h: Math.max(1, Math.floor(selection.h * scaleY)),
  }
}
defineExpose({ rect, clear })
</script>

<template>
  <div class="ui-crop">
    <div v-if="$slots.toolbar" class="ui-crop__toolbar"><slot name="toolbar" /></div>
    <div class="ui-crop__stage" :class="{ 'is-cropping': cropping }" @wheel.prevent="onWheel" @mousemove="onMove" @mouseup="onEnd" @mouseleave="onEnd">
      <div ref="canvas" class="ui-crop__canvas" :style="{ transform: `scale(${zoom})` }" @mousedown="onStart">
        <img ref="image" :src="src" :alt="alt || 'Image'" class="ui-crop__image" draggable="false">
        <div v-if="hasSelection" class="ui-crop__box" :style="boxStyle" @mousedown.stop="onBoxStart">
          <span v-for="handle in ['nw', 'ne', 'sw', 'se']" :key="handle" class="ui-crop__handle" :class="`is-${handle}`" @mousedown.stop="onHandleStart(handle, $event)" />
        </div>
      </div>
      <div class="ui-crop__zoom" role="group" aria-label="Agrandissement">
        <button type="button" class="ui-crop__btn" title="Réduire" aria-label="Réduire" @click="zoomBy(-0.1)"><v-icon icon="mdi-magnify-minus-outline" size="16" /></button>
        <span class="ui-crop__percent">{{ percent }} %</span>
        <button type="button" class="ui-crop__btn" title="Agrandir" aria-label="Agrandir" @click="zoomBy(0.1)"><v-icon icon="mdi-magnify-plus-outline" size="16" /></button>
        <button type="button" class="ui-crop__btn" title="Réinitialiser" aria-label="Réinitialiser" @click="reset"><v-icon icon="mdi-restore" size="16" /></button>
      </div>
    </div>
  </div>
</template>
