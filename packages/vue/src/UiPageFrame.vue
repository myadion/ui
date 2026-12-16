<script setup>
import { onBeforeUnmount, ref } from 'vue'

/*
 * LE CADRE DES PAGES D'UNE APPLICATION A ONGLETS (Adion UI, mode outil,
 * 2026-12-16) : sous la barre du haut, la page ouverte defile dans son propre
 * cadre, a hauteur fixe. A sa gauche, une sous-navigation qu'une page peut
 * poser (un arbre de routes, une liste) ; a sa droite, un volet qui montre un
 * second ecran de la meme application, pour comparer sans changer d'onglet.
 * Les deux se redimensionnent a la souris ou au clavier (fleches) ; l'ecran
 * retient les largeurs.
 *
 *   slot nav          la sous-navigation (UiSidePanel) ; sans lui, pas de colonne
 *   v-model:navWidth  sa largeur en pixels, bornee par navMin et navMax
 *   navResizable      montre la poignee de la sous-navigation
 *   slot default      la page
 *   sideSrc           l'adresse du second ecran ; vide : pas de volet
 *   sideTitle         le nom de ce qu'il montre, dans son en-tete
 *   v-model:sideRatio sa part de la largeur (0,42 = 42 %), bornee par sideMin et sideMax
 *   slot side-actions les gestes de son en-tete (UiIconActions : detacher, fermer)
 *   full              sans barre au-dessus : le cadre prend toute la hauteur de la fenetre
 *
 * Sur ecran etroit (960 px et moins), la sous-navigation passe au-dessus de la
 * page et le volet dessous ; les poignees disparaissent.
 */
const props = defineProps({
  navWidth: { type: Number, default: 320 },
  navMin: { type: Number, default: 260 },
  navMax: { type: Number, default: 620 },
  navResizable: { type: Boolean, default: false },
  navLabel: { type: String, default: 'Sous-navigation' },
  sideSrc: { type: String, default: '' },
  sideTitle: { type: String, default: '' },
  sideRatio: { type: Number, default: 0.42 },
  sideMin: { type: Number, default: 0.25 },
  sideMax: { type: Number, default: 0.75 },
  sideLabel: { type: String, default: 'Volet secondaire' },
  full: { type: Boolean, default: false },
})
const emit = defineEmits(['update:navWidth', 'update:sideRatio'])

const root = ref(null)
const dragging = ref(false)
let session = null

const clamp = (value, min, max) => Math.max(min, Math.min(max, value))
const setNav = (value) => emit('update:navWidth', Math.round(clamp(Number(value) || props.navWidth, props.navMin, props.navMax)))
const setSide = (value) => emit('update:sideRatio', clamp(Number(value) || props.sideRatio, props.sideMin, props.sideMax))

function stop() {
  dragging.value = false
  if (!session) return
  window.removeEventListener('mousemove', session.move)
  window.removeEventListener('mouseup', stop)
  session = null
}
function start(move) {
  stop()
  dragging.value = true
  session = { move }
  window.addEventListener('mousemove', move)
  window.addEventListener('mouseup', stop)
}
function startNav(event) {
  const from = event.clientX
  const width = props.navWidth
  start((moved) => setNav(width + moved.clientX - from))
}
function startSide() {
  start((moved) => {
    const bounds = root.value?.getBoundingClientRect()
    if (bounds?.width) setSide((bounds.right - moved.clientX) / bounds.width)
  })
}
onBeforeUnmount(stop)
</script>

<template>
  <div ref="root" class="ui-pageframe" :class="{ 'is-full': full, 'has-nav': $slots.nav, 'has-side': sideSrc, 'is-dragging': dragging }" :style="{ '--ui-pageframe-nav': `${navWidth}px`, '--ui-pageframe-side': `${sideRatio * 100}%` }">
    <aside v-if="$slots.nav" class="ui-pageframe__nav" :aria-label="navLabel"><slot name="nav" /></aside>
    <div
      v-if="$slots.nav && navResizable"
      class="ui-pageframe__grip is-nav"
      role="separator"
      aria-orientation="vertical"
      tabindex="0"
      :aria-label="`Redimensionner : ${navLabel}`"
      :aria-valuenow="navWidth"
      :aria-valuemin="navMin"
      :aria-valuemax="navMax"
      @mousedown.prevent="startNav"
      @keydown.left.prevent="setNav(navWidth - 16)"
      @keydown.right.prevent="setNav(navWidth + 16)"
    />
    <div class="ui-pageframe__page"><slot /></div>
    <template v-if="sideSrc">
      <div
        class="ui-pageframe__grip is-side"
        role="separator"
        aria-orientation="vertical"
        tabindex="0"
        :aria-label="`Redimensionner : ${sideLabel}`"
        :aria-valuenow="Math.round(sideRatio * 100)"
        :aria-valuemin="Math.round(sideMin * 100)"
        :aria-valuemax="Math.round(sideMax * 100)"
        @mousedown.prevent="startSide"
        @keydown.left.prevent="setSide(sideRatio + 0.02)"
        @keydown.right.prevent="setSide(sideRatio - 0.02)"
      />
      <aside class="ui-pageframe__side" :aria-label="sideTitle || sideLabel">
        <header class="ui-pageframe__sidehead">
          <v-icon icon="mdi-dock-right" size="16" />
          <h2 class="ui-pageframe__sidetitle" :title="sideTitle">{{ sideTitle }}</h2>
          <slot name="side-actions" />
        </header>
        <iframe :src="sideSrc" class="ui-pageframe__frame" :title="sideLabel" />
      </aside>
    </template>
  </div>
</template>
