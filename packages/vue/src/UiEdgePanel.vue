<script setup>
import { onBeforeUnmount, ref, watch } from 'vue'

/*
 * UN PANNEAU QU'ON APPELLE AU BORD (Adion UI, mode outil, 2026-12-16) : la
 * barre de gauche quand on l'a repliee pour rendre toute la largeur a la page.
 * Repliee, elle ne prend plus de place ; elle revient entiere, par-dessus la
 * page, quand la souris touche le bord gauche de l'ecran ou qu'un doigt glisse
 * du bord vers la droite. Elle repart quand la souris s'en eloigne, ou au
 * premier appui ailleurs. Non repliee, le panneau ne fait rien : son contenu
 * reste a sa place.
 *
 *   collapsed   replie : le contenu flotte, cache tant qu'on ne l'appelle pas
 *   v-model     appele (visible par-dessus la page) ; l'ecran le referme quand
 *               on a choisi (un changement de page, par exemple)
 *   slot        le contenu (UiSidebar)
 */
const props = defineProps({
  collapsed: { type: Boolean, default: false },
  modelValue: { type: Boolean, default: false },
})
const emit = defineEmits(['update:modelValue'])

const panel = ref(null)

/* Un curseur qui sort une fraction de seconde, le temps de viser plus bas, ne fait pas partir le panneau. */
const LEAVE_DELAY_MS = 220
/* A partir de quel glissement du doigt c'est un appel. */
const SWIPE_PX = 32
let leaveTimer = null
const touch = { x: 0, y: 0, tracking: false }

function hold() {
  clearTimeout(leaveTimer)
  if (props.collapsed && !props.modelValue) emit('update:modelValue', true)
}
function release() {
  clearTimeout(leaveTimer)
  if (!props.collapsed) return
  leaveTimer = setTimeout(() => emit('update:modelValue', false), LEAVE_DELAY_MS)
}

/* Le doigt : des evenements de pointeur, et `touch-action: none` sur la bande, sinon le navigateur garde le geste pour son retour arriere. */
function onEdgeDown(event) {
  if (event.pointerType === 'mouse') return
  touch.x = event.clientX
  touch.y = event.clientY
  touch.tracking = true
  event.currentTarget.setPointerCapture?.(event.pointerId)
}
/* Vers la droite, et plus horizontal que vertical : faire defiler la page le long du bord n'appelle rien. */
function onEdgeMove(event) {
  if (!touch.tracking || event.pointerType === 'mouse') return
  const dx = event.clientX - touch.x
  const dy = Math.abs(event.clientY - touch.y)
  if (dx > SWIPE_PX && dx > dy) {
    touch.tracking = false
    hold()
  }
}

/* Un appui ailleurs le renvoie : au doigt, il n'y a pas de « s'eloigner ». */
function onOutside(event) {
  if (panel.value && !panel.value.contains(event.target)) {
    clearTimeout(leaveTimer)
    emit('update:modelValue', false)
  }
}
watch(() => props.collapsed && props.modelValue, (listen) => {
  if (listen) window.addEventListener('pointerdown', onOutside, true)
  else window.removeEventListener('pointerdown', onOutside, true)
}, { immediate: true })
onBeforeUnmount(() => {
  clearTimeout(leaveTimer)
  window.removeEventListener('pointerdown', onOutside, true)
})
</script>

<template>
  <div ref="panel" class="ui-edgepanel" :class="{ 'is-collapsed': collapsed, 'is-called': collapsed && modelValue }" @mouseenter="hold" @mouseleave="release">
    <slot />
  </div>
  <div v-if="collapsed && !modelValue" class="ui-edgepanel__edge" aria-hidden="true" @mouseenter="hold" @pointerdown="onEdgeDown" @pointermove="onEdgeMove" />
</template>
