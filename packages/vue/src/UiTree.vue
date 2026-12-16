<script setup>
/*
 * UN ARBRE DE DOSSIERS (Adion UI, mode outil, 2026-11-18) : des niveaux qui
 * se deplient l'un dans l'autre - un type, un proprietaire, une categorie -
 * et, sous un dossier ouvert, ce qu'il contient (creneau par defaut : un
 * tableau, une liste). L'ecran tient la liste des dossiers ouverts : il peut
 * la garder d'une visite a l'autre, tout deplier ou tout replier.
 *
 *   nodes            [{ key, label, sub?, icon?, children?: [...] }]
 *   v-model:opened   les cles des dossiers ouverts
 *   label            ce que montre l'arbre, pour les lecteurs d'ecran
 *   slot actions     ({ node, level, open }) les gestes d'un dossier, a droite de sa ligne
 *   slot default     ({ node, level }) le contenu d'un dossier ouvert, sous ses sous-dossiers
 */
defineOptions({ name: 'UiTree' })
const props = defineProps({
  nodes: { type: Array, default: () => [] },
  opened: { type: Array, default: () => [] },
  label: { type: String, default: '' },
  /** Interne : la profondeur, posee par l'arbre lui-meme. */
  level: { type: Number, default: 1 },
})
const emit = defineEmits(['update:opened'])
const isOpen = (node) => props.opened.includes(node.key)
function toggle(node) {
  emit('update:opened', isOpen(node) ? props.opened.filter((key) => key !== node.key) : [...props.opened, node.key])
}
</script>

<template>
  <ul class="ui-folders" :class="{ 'ui-folders--root': level === 1 }" :role="level === 1 ? 'tree' : 'group'" :aria-label="level === 1 ? label || undefined : undefined">
    <li v-for="node in nodes" :key="node.key" class="ui-folders__node" role="treeitem" :aria-expanded="isOpen(node)">
      <div class="ui-folders__row">
        <button type="button" class="ui-folders__toggle" @click="toggle(node)">
          <v-icon :icon="isOpen(node) ? 'mdi-chevron-down' : 'mdi-chevron-right'" size="16" aria-hidden="true" />
          <v-icon :icon="node.icon || (isOpen(node) ? 'mdi-folder-open-outline' : 'mdi-folder-outline')" size="18" class="ui-folders__icon" aria-hidden="true" />
          <span class="ui-folders__label">{{ node.label }}</span>
          <small v-if="node.sub" class="ui-folders__sub">{{ node.sub }}</small>
        </button>
        <span v-if="$slots.actions" class="ui-folders__actions"><slot name="actions" :node="node" :level="level" :open="isOpen(node)" /></span>
      </div>
      <div v-if="isOpen(node)" class="ui-folders__children">
        <UiTree v-if="node.children && node.children.length" :nodes="node.children" :opened="opened" :level="level + 1" @update:opened="(keys) => emit('update:opened', keys)">
          <template v-for="(_, name) in $slots" #[name]="scope"><slot :name="name" v-bind="scope || {}" /></template>
        </UiTree>
        <slot :node="node" :level="level" />
      </div>
    </li>
  </ul>
</template>
