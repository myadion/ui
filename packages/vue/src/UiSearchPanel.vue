<script setup>
import { computed, nextTick, ref, watch } from 'vue'

/*
 * LA RECHERCHE D'UN OUTIL (Adion UI, mode outil, 2026-12-16) : le champ, et
 * dessous les resultats groupes, un par ligne. Cousine de UiCommandPalette
 * (dont elle reprend le dessin), pour ce que la palette ne fait pas : elle se
 * pose DANS une page (un accueil) aussi bien que dans une fenetre (`modal`),
 * elle dit qu'elle cherche, et l'identifiant d'un resultat se copie sans
 * quitter la liste. Les fleches parcourent, Entree ouvre. L'application
 * fournit les resultats et decide de ce qu'ouvrir veut dire.
 *
 *   v-model:query  ce qui est tape
 *   groups         [{ key, label, items: [{ key, icon?, label, meta?, copy? }] }]
 *                  copy : un identifiant, montre a droite, copie d'un clic
 *   min            a partir de combien de lettres les resultats s'affichent
 *   loading        une recherche est en cours
 *   empty          la phrase quand rien ne correspond
 *   modal          dans une fenetre posee au centre ; v-model l'ouvre et la ferme
 *
 *   select (resultat)   un resultat choisi (clic ou Entree)
 *   copy (identifiant)  un identifiant demande : l'application le copie et le dit
 *   focus()             ramene le curseur dans le champ, le terme selectionne (par ref)
 */
const props = defineProps({
  modal: { type: Boolean, default: false },
  modelValue: { type: Boolean, default: false },
  query: { type: String, default: '' },
  groups: { type: Array, default: () => [] },
  placeholder: { type: String, default: 'Rechercher…' },
  min: { type: Number, default: 2 },
  loading: { type: Boolean, default: false },
  empty: { type: String, default: 'Aucun résultat.' },
  busyLabel: { type: String, default: 'Recherche…' },
  copyTitle: { type: String, default: 'Copier l’identifiant' },
})
const emit = defineEmits(['update:modelValue', 'update:query', 'select', 'copy'])

const input = ref(null)
const list = ref(null)
const inner = ref(null)
const cursor = ref(0)

const ordered = computed(() => props.groups.flatMap((group) => group.items || []))
const typed = computed(() => props.query.trim().length >= props.min)
watch(() => props.query, () => { cursor.value = 0 })

function move(step) {
  const total = ordered.value.length
  if (!total) return
  cursor.value = (cursor.value + step + total) % total
  nextTick(() => list.value?.querySelector('.is-on')?.scrollIntoView?.({ block: 'nearest' }))
}
function choose(item) {
  if (item) emit('select', item)
}

/* Le terme reste, selectionne : la premiere lettre frappee le remplace. */
async function focus() {
  await nextTick()
  if (props.modal) return inner.value?.focus?.()
  input.value?.focus()
  input.value?.select()
}
watch(() => props.modal && props.modelValue, (open) => { if (open) setTimeout(focus, 80) })
defineExpose({ focus })
</script>

<template>
  <v-dialog v-if="modal" :model-value="modelValue" max-width="760" content-class="ui-palette-host" @update:model-value="(v) => emit('update:modelValue', v)">
    <UiSearchPanel
      ref="inner"
      :query="query"
      :groups="groups"
      :placeholder="placeholder"
      :min="min"
      :loading="loading"
      :empty="empty"
      :busy-label="busyLabel"
      :copy-title="copyTitle"
      @update:query="(v) => emit('update:query', v)"
      @select="(item) => emit('select', item)"
      @copy="(value) => emit('copy', value)"
    />
  </v-dialog>

  <div v-else class="ui-palette ui-search" role="search">
    <label class="ui-palette__field">
      <v-icon icon="mdi-magnify" size="20" />
      <input
        ref="input"
        :value="query"
        type="search"
        :placeholder="placeholder"
        :aria-label="placeholder"
        autocomplete="off"
        spellcheck="false"
        @input="(e) => emit('update:query', e.target.value)"
        @keydown.down.prevent="move(1)"
        @keydown.up.prevent="move(-1)"
        @keydown.enter.prevent="choose(ordered[cursor])"
      />
      <v-progress-circular v-if="loading" indeterminate size="16" width="2" :aria-label="busyLabel" />
      <button v-if="query" type="button" class="ui-palette__clear" aria-label="Effacer" title="Effacer" @click="emit('update:query', ''); focus()">
        <v-icon icon="mdi-close-circle" size="18" />
      </button>
    </label>

    <template v-if="typed">
      <div ref="list" class="ui-palette__results">
        <p v-if="loading && !ordered.length" class="ui-palette__empty">{{ busyLabel }}</p>
        <p v-else-if="!ordered.length" class="ui-palette__empty">{{ empty }}</p>
        <section v-for="group in groups" :key="group.key ?? group.label" class="ui-palette__group">
          <h3 class="ui-palette__head"><span>{{ group.label }}</span><small>{{ group.items.length }}</small></h3>
          <div v-for="item in group.items" :key="item.key ?? item.label" class="ui-search__row" @mouseenter="cursor = ordered.indexOf(item)">
            <button type="button" class="ui-palette__row" :class="{ 'is-on': ordered[cursor] === item }" @click="choose(item)">
              <span class="ui-palette__icon"><v-icon :icon="item.icon || 'mdi-circle-small'" size="16" /></span>
              <span class="ui-palette__body">
                <span class="ui-palette__label">{{ item.label }}</span>
                <span v-if="item.meta" class="ui-palette__meta">{{ item.meta }}</span>
              </span>
              <v-icon v-if="ordered[cursor] === item" icon="mdi-keyboard-return" size="14" class="ui-palette__enter" />
            </button>
            <button v-if="item.copy" type="button" class="ui-search__copy" :title="copyTitle" :aria-label="`${copyTitle} ${item.copy}`" @click="emit('copy', item.copy)">
              <span>{{ item.copy }}</span>
              <v-icon icon="mdi-content-copy" size="12" />
            </button>
          </div>
        </section>
      </div>

      <footer class="ui-palette__foot">
        <span><kbd>↑</kbd><kbd>↓</kbd> parcourir</span>
        <span><kbd>Entrée</kbd> ouvrir</span>
        <span class="ui-search__count">{{ ordered.length }} résultat{{ ordered.length > 1 ? 's' : '' }}</span>
      </footer>
    </template>
  </div>
</template>
