<script setup>
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

/*
 * LES ONGLETS DE PAGES D'UNE APPLICATION (Adion UI, mode outil, 2026-12-16) :
 * un onglet par sujet ouvert, dans la barre du haut (UiTopBar, creneau
 * `actions`, ou il prend la place libre). Cousin de UiTabs, qui range les
 * sections d'UNE fiche : ici chaque onglet est une page, qu'on ferme, qu'on
 * deplace et qu'on retrouve dans une liste.
 *
 *   tabs      [{ key, label, icon?, hint? }] ; `hint` : son raccourci (« Alt+1 »)
 *   v-model   la cle de l'onglet ouvert ; un clic sur un onglet l'emet
 *   menu      (onglet, rang) => [{ key, label, icon?, text?, disabled?, sep? }] :
 *             le menu du clic droit ; `sep` pose un filet avant l'entree
 *   actions   [{ key, label, icon?, text? }] : les gestes d'ensemble, au pied
 *             de la liste des onglets (« Tout fermer »)
 *   listTitle l'infobulle du bouton qui ouvre la liste (« 4 onglets ouverts »)
 *
 *   close (cle)                 la croix, ou le clic du milieu
 *   move (de, vers)             un onglet glisse a un autre rang
 *   action ({ key, tab })       un choix du menu (tab : l'onglet vise) ou de la liste (tab : null)
 */
const props = defineProps({
  tabs: { type: Array, default: () => [] },
  modelValue: { type: String, default: '' },
  menu: { type: Function, default: null },
  actions: { type: Array, default: () => [] },
  label: { type: String, default: 'Pages ouvertes' },
  listTitle: { type: String, default: 'Pages ouvertes' },
})
const emit = defineEmits(['update:modelValue', 'close', 'move', 'action'])

const bar = ref(null)
const canLeft = ref(false)
const canRight = ref(false)

function measure() {
  const el = bar.value
  if (!el) return
  canLeft.value = el.scrollLeft > 2
  canRight.value = el.scrollLeft + el.clientWidth < el.scrollWidth - 2
}
function slide(direction) {
  bar.value?.scrollBy({ left: direction * Math.max(240, bar.value.clientWidth * 0.65), behavior: 'smooth' })
}
async function revealActive() {
  await nextTick()
  measure()
  bar.value?.querySelector('.ui-pagetabs__tab.is-active')?.scrollIntoView?.({ behavior: 'smooth', block: 'nearest', inline: 'nearest' })
}

let observer = null
onMounted(() => {
  revealActive()
  if (typeof ResizeObserver !== 'undefined' && bar.value) {
    observer = new ResizeObserver(measure)
    observer.observe(bar.value)
  }
})
onBeforeUnmount(() => observer?.disconnect())
watch(() => [props.modelValue, props.tabs.length], revealActive, { flush: 'post' })

const titleOf = (tab) => (tab.hint ? `${tab.label} — ${tab.hint}` : tab.label)

/* Glisser un onglet sur un autre le range a sa place. */
const dragFrom = ref(-1)
function onDragStart(index, event) {
  dragFrom.value = index
  if (event.dataTransfer) event.dataTransfer.effectAllowed = 'move'
}
function onDrop(index) {
  if (dragFrom.value < 0) return
  if (dragFrom.value !== index) emit('move', dragFrom.value, index)
  dragFrom.value = -1
}

/* Le menu du clic droit, pose a l'endroit du clic. */
const ctx = ref({ open: false, x: 0, y: 0, tab: null, items: [] })
function openMenu(event, tab, index) {
  if (!props.menu) return
  event.preventDefault()
  ctx.value = { open: true, x: event.clientX, y: event.clientY, tab, items: props.menu(tab, index) || [] }
}
function pick(item, tab) {
  if (item.disabled) return
  ctx.value = { ...ctx.value, open: false }
  emit('action', { key: item.key, tab })
}
</script>

<template>
  <div class="ui-pagetabs">
    <button v-if="canLeft" type="button" class="ui-pagetabs__arrow" aria-label="Onglets précédents" title="Onglets précédents" @click="slide(-1)">
      <v-icon icon="mdi-chevron-left" size="18" />
    </button>

    <div ref="bar" class="ui-pagetabs__bar" role="tablist" :aria-label="label" @scroll.passive="measure">
      <div
        v-for="(tab, index) in tabs"
        :key="tab.key"
        class="ui-pagetabs__tab"
        :class="{ 'is-active': modelValue === tab.key }"
        draggable="true"
        @dragstart="onDragStart(index, $event)"
        @dragover.prevent
        @drop.prevent="onDrop(index)"
        @contextmenu="openMenu($event, tab, index)"
        @auxclick.middle.prevent="emit('close', tab.key)"
      >
        <button type="button" role="tab" class="ui-pagetabs__open" :aria-selected="modelValue === tab.key" :title="titleOf(tab)" @click="emit('update:modelValue', tab.key)">
          <v-icon v-if="tab.icon" :icon="tab.icon" size="15" class="ui-pagetabs__icon" />
          <span class="ui-pagetabs__label">{{ tab.label }}</span>
        </button>
        <button type="button" class="ui-pagetabs__close" :aria-label="`Fermer ${tab.label}`" title="Fermer (clic du milieu)" @click.stop="emit('close', tab.key)">
          <v-icon icon="mdi-close" size="14" />
        </button>
      </div>
    </div>

    <button v-if="canRight" type="button" class="ui-pagetabs__arrow" aria-label="Onglets suivants" title="Onglets suivants" @click="slide(1)">
      <v-icon icon="mdi-chevron-right" size="18" />
    </button>

    <v-menu v-if="tabs.length" location="bottom end">
      <template #activator="{ props: on }">
        <button v-bind="on" type="button" class="ui-pagetabs__list" :title="listTitle" :aria-label="listTitle">
          <v-icon icon="mdi-format-list-bulleted" size="16" />
          <span>{{ tabs.length }}</span>
        </button>
      </template>
      <div class="ui-actionmenu" role="menu" :aria-label="listTitle">
        <button v-for="tab in tabs" :key="tab.key" type="button" role="menuitem" class="ui-actionmenu__item ui-pagetabs__row" :class="{ 'is-on': modelValue === tab.key }" @click="emit('update:modelValue', tab.key)">
          <v-icon :icon="tab.icon || 'mdi-file-outline'" size="18" />
          <span class="ui-actionmenu__text">{{ tab.label }}</span>
          <span v-if="tab.hint" class="ui-pagetabs__hint">{{ tab.hint }}</span>
        </button>
        <div v-if="actions.length" class="ui-actionmenu__sep" role="separator" />
        <button v-for="item in actions" :key="item.key" type="button" role="menuitem" class="ui-actionmenu__item" @click="pick(item, null)">
          <v-icon :icon="item.icon || 'mdi-circle-small'" size="18" />
          <span class="ui-actionmenu__text">{{ item.label }}<small v-if="item.text">{{ item.text }}</small></span>
        </button>
      </div>
    </v-menu>

    <v-menu v-model="ctx.open" :target="[ctx.x, ctx.y]" location="bottom start">
      <div class="ui-actionmenu" role="menu" :aria-label="ctx.tab ? ctx.tab.label : label">
        <template v-for="item in ctx.items" :key="item.key">
          <div v-if="item.sep" class="ui-actionmenu__sep" role="separator" />
          <button type="button" role="menuitem" class="ui-actionmenu__item" :class="{ 'is-disabled': item.disabled }" :aria-disabled="item.disabled || undefined" @click="pick(item, ctx.tab)">
            <v-icon :icon="item.icon || 'mdi-circle-small'" size="18" />
            <span class="ui-actionmenu__text">{{ item.label }}<small v-if="item.text">{{ item.text }}</small></span>
          </button>
        </template>
      </div>
    </v-menu>
  </div>
</template>
