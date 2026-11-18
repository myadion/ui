<script setup>
import { computed, ref, useSlots, watch } from 'vue'
import { rowActivates } from './rows'
import { cellValue, nextSort, sortRows } from './table'
import UiEmpty from './UiEmpty.vue'
import UiNotice from './UiNotice.vue'
import UiSkeleton from './UiSkeleton.vue'

/*
 * UN TABLEAU QU'ON RANGE (Adion UI, mode outil, 2026-11-18) : des lignes dont
 * l'ORDRE compte - des regles lues de la premiere a la derniere, une cascade,
 * des priorites. Cousin de UiTable (memes colonnes, memes creneaux de cellule)
 * et de UiSortableList (une liste simple) : ici un vrai tableau, qu'on range,
 * qu'on coche et qu'on trie pour lire.
 *
 *   columns   comme UiTable : { key, label, align, value(row), sortValue(row),
 *             main, mono, muted, nowrap, sortable } ; cellule par `cell-<key>`
 *   rows      DANS L'ORDRE : c'est la page qui range (par priorite, par rang)
 *   reorder   on peut ranger : une poignee a glisser, et les boutons Monter et
 *             Descendre (le glisser n'est qu'un raccourci, et ne marche pas au
 *             doigt). `move` est emis avec { row, from, to } : la page
 *             enregistre le nouvel ordre et rend les lignes rangees.
 *   v-model:selected   les cles cochees. Maj + clic coche (ou decoche) toute la
 *             plage depuis la derniere case touchee. Des qu'une ligne est
 *             cochee, une barre dit combien et porte le creneau `selection`
 *             ({ rows, keys, clear }).
 *   row-click  emis au clic sur une ligne (hors cases, boutons et liens)
 *
 * Trier une colonne sert a LIRE : tant qu'un tri est pose, on ne range plus
 * (l'ordre affiche n'est plus celui des lignes). Un troisieme clic retire le
 * tri, et « Revenir a l'ordre » le dit en toutes lettres.
 */
const props = defineProps({
  columns: { type: Array, required: true },
  rows: { type: Array, default: () => [] },
  rowKey: { type: [String, Function], default: 'id' },
  reorder: { type: Boolean, default: false },
  /** Le rangement est en cours d'enregistrement : la poignee attend. */
  moving: { type: Boolean, default: false },
  selectable: { type: Boolean, default: false },
  selected: { type: Array, default: () => [] },
  /** La barre de selection, accordee : ['regle cochee', 'regles cochees']. */
  selectNoun: { type: Array, default: () => ['ligne cochée', 'lignes cochées'] },
  /** Ce que dit l'ordre des lignes (« De la plus prioritaire a la moins prioritaire »). */
  orderLabel: { type: String, default: 'Ordre des lignes' },
  loading: { type: Boolean, default: false },
  error: { type: String, default: '' },
  empty: { type: String, default: 'Rien à afficher pour le moment.' },
  dense: { type: Boolean, default: false },
  /** La cle de la ligne ouverte a cote (un tiroir) : surlignee. */
  current: { type: [String, Number], default: null },
})
const emit = defineEmits(['update:selected', 'move', 'row-click', 'retry'])
const slots = useSlots()

const keyOf = (row, index) => (typeof props.rowKey === 'function' ? props.rowKey(row) : row?.[props.rowKey] ?? index)
const shown = (v) => (v === null || v === undefined || v === '' ? '—' : v)
const sortable = (column) => column.sortable !== false && Boolean(column.label)
const alignClass = (column) => ({ num: 'num', right: 'right' }[column.align] || '')
const cellClass = (column) => [
  alignClass(column),
  column.main ? 'strong is-main' : '',
  column.muted ? 'ui-muted' : '',
  column.mono ? 'ui-mono' : '',
  column.nowrap ? 'ui-nowrap' : '',
]

const sort = ref({ key: '', dir: 'asc' })
const sorted = computed(() => Boolean(sort.value.key))
const view = computed(() => (sorted.value ? sortRows(props.rows, sort.value, props.columns) : props.rows))
const canMove = computed(() => props.reorder && !sorted.value && !props.moving)
const hasActions = computed(() => Boolean(slots['row-actions']))
const skeletonColumns = computed(() => props.columns.slice(0, 4))

// --- Cocher, avec Maj + clic pour une plage ---
const keys = computed(() => view.value.map((row, index) => keyOf(row, index)))
const checked = computed(() => props.selected.filter((key) => keys.value.includes(key)))
const isChecked = (row, index) => props.selected.includes(keyOf(row, index))
const allChecked = computed(() => keys.value.length > 0 && keys.value.every((key) => props.selected.includes(key)))
const someChecked = computed(() => !allChecked.value && keys.value.some((key) => props.selected.includes(key)))
const checkedRows = computed(() => view.value.filter((row, index) => isChecked(row, index)))
const selectionText = computed(() => `${checked.value.length} ${props.selectNoun[checked.value.length > 1 ? 1 : 0]}`)
const lastIndex = ref(-1)
function clearSelection() {
  lastIndex.value = -1
  emit('update:selected', [])
}
function toggleAll() {
  const visible = new Set(keys.value)
  emit('update:selected', allChecked.value ? props.selected.filter((key) => !visible.has(key)) : [...new Set([...props.selected, ...keys.value])])
}
function onCheck(event, row, index) {
  const key = keyOf(row, index)
  const next = !props.selected.includes(key)
  const picked = new Set(props.selected)
  const range = event.shiftKey && lastIndex.value >= 0
    ? keys.value.slice(Math.min(lastIndex.value, index), Math.max(lastIndex.value, index) + 1)
    : [key]
  for (const item of range) { if (next) picked.add(item); else picked.delete(item) }
  lastIndex.value = index
  emit('update:selected', Array.from(picked))
}
watch(() => props.selected.length, (length) => { if (!length) lastIndex.value = -1 })

// --- Ranger : glisser la ligne par sa poignee, ou Monter / Descendre ---
const dragFrom = ref(-1)
const dragOver = ref(-1)
const said = ref('')
function move(from, to) {
  if (!canMove.value || to < 0 || to >= view.value.length || from === to) return
  emit('move', { row: view.value[from], from, to })
  said.value = `Ligne déplacée : position ${to + 1} sur ${view.value.length}`
}
function onDragStart(event, index) {
  if (!canMove.value) { event.preventDefault(); return }
  dragFrom.value = index
  dragOver.value = index
  event.dataTransfer.effectAllowed = 'move'
  event.dataTransfer.setData('text/plain', String(keyOf(view.value[index], index)))
}
function onDragOver(event, index) {
  if (dragFrom.value < 0) return
  event.preventDefault()
  dragOver.value = index
}
function onDrop(index) {
  const from = dragFrom.value
  dragFrom.value = -1
  dragOver.value = -1
  if (from >= 0) move(from, index)
}
function onDragEnd() {
  dragFrom.value = -1
  dragOver.value = -1
}

function onRow(event, row) {
  if (rowActivates(event)) emit('row-click', row)
}
</script>

<template>
  <div class="ui-table ui-table--stack ui-rank">
    <div v-if="reorder && sorted" class="ui-rank__sorted" role="status">
      <span>Tri par colonne : les lignes ne se rangent plus à la main tant qu’il est posé.</span>
      <button type="button" class="ui-rank__unsort" @click="sort = { key: '', dir: 'asc' }">Revenir à l’ordre</button>
    </div>

    <div v-if="selectable && checked.length" class="ui-table__selection" role="region" aria-label="Lignes cochées">
      <span class="ui-table__selection-count">{{ selectionText }}</span>
      <button type="button" class="ui-table__selection-clear" @click="clearSelection">Tout décocher</button>
      <span class="ui-table__selection-actions"><slot name="selection" :rows="checkedRows" :keys="checked" :clear="clearSelection" /></span>
    </div>

    <div v-if="loading && !view.length && !error" class="table-wrap">
      <table class="grid-table" :class="{ 'grid-table--dense': dense }">
        <tbody>
          <tr v-for="line in 4" :key="line" class="ui-table__skeleton">
            <td v-for="(column, index) in skeletonColumns" :key="column.key || index"><UiSkeleton :width="index === 0 ? '70%' : '55%'" /></td>
          </tr>
        </tbody>
      </table>
    </div>
    <UiNotice v-if="error" tone="bad" :text="error">
      <template #actions><button type="button" class="ui-rank__unsort" @click="emit('retry')">Réessayer</button></template>
    </UiNotice>

    <div v-if="view.length" class="table-wrap">
      <table class="grid-table" :class="{ 'grid-table--dense': dense }">
        <thead>
          <tr>
            <th v-if="selectable" class="ui-table__check-cell">
              <input type="checkbox" class="ui-table__check" :checked="allChecked" :indeterminate.prop="someChecked" aria-label="Cocher toutes les lignes" @change="toggleAll">
            </th>
            <th v-if="reorder" class="ui-rank__handle-cell" :title="orderLabel"><span class="ui-rank__order">Ordre</span></th>
            <th v-for="column in columns" :key="column.key" :class="alignClass(column)" :aria-sort="sort.key === column.key ? (sort.dir === 'asc' ? 'ascending' : 'descending') : undefined">
              <button v-if="sortable(column)" type="button" class="ui-table__th-sort" :class="{ 'is-sorted': sort.key === column.key }" @click="sort = nextSort(sort, column.key)">
                {{ column.label }}
                <v-icon :icon="sort.key !== column.key ? 'mdi-swap-vertical' : sort.dir === 'asc' ? 'mdi-arrow-up' : 'mdi-arrow-down'" size="12" />
              </button>
              <template v-else>{{ column.label }}</template>
            </th>
            <th v-if="hasActions" class="right" />
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="(row, index) in view"
            :key="keyOf(row, index)"
            class="is-clickable"
            :class="{ 'is-current': current !== null && keyOf(row, index) === current, 'is-checked': selectable && isChecked(row, index), 'is-dragging': dragFrom === index, 'is-drop': dragOver === index && dragFrom >= 0 && dragFrom !== index }"
            :draggable="canMove || undefined"
            @dragstart="onDragStart($event, index)"
            @dragover="onDragOver($event, index)"
            @drop.prevent="onDrop(index)"
            @dragend="onDragEnd"
            @click="onRow($event, row)"
          >
            <td v-if="selectable" class="ui-table__check-cell" @click.stop>
              <input
                type="checkbox"
                class="ui-table__check"
                :checked="isChecked(row, index)"
                :aria-label="`Cocher ${cellValue(row, columns.find((c) => c.main) || columns[0]) || 'la ligne'} (Maj + clic pour une plage)`"
                title="Maj + clic : cocher toute la plage"
                @click="onCheck($event, row, index)"
              >
            </td>
            <td v-if="reorder" class="ui-rank__handle-cell" @click.stop>
              <span class="ui-rank__handle" :class="{ 'is-off': !canMove }">
                <v-icon icon="mdi-drag-vertical" size="16" class="ui-rank__grip" :title="canMove ? 'Glisser pour ranger' : 'Retirez le tri pour ranger'" aria-hidden="true" />
                <button type="button" class="ui-rank__step" :disabled="!canMove || index === 0" :aria-label="`Monter la ligne ${index + 1}`" title="Monter" @click="move(index, index - 1)"><v-icon icon="mdi-chevron-up" size="16" /></button>
                <button type="button" class="ui-rank__step" :disabled="!canMove || index === view.length - 1" :aria-label="`Descendre la ligne ${index + 1}`" title="Descendre" @click="move(index, index + 1)"><v-icon icon="mdi-chevron-down" size="16" /></button>
              </span>
            </td>
            <td v-for="column in columns" :key="column.key" :class="cellClass(column)" :data-label="column.label || undefined">
              <slot :name="`cell-${column.key}`" :row="row" :value="cellValue(row, column)" :index="index">{{ shown(cellValue(row, column)) }}</slot>
            </td>
            <td v-if="hasActions" class="right is-go" @click.stop><slot name="row-actions" :row="row" :index="index" /></td>
          </tr>
        </tbody>
      </table>
    </div>
    <p class="ui-rank__live" aria-live="polite">{{ said }}</p>

    <UiEmpty v-if="!view.length && !loading && !error" :text="empty" />
  </div>
</template>
