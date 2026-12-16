<script setup>
/*
 * UN MENU POSE A UN ENDROIT (Adion UI, mode outil, 2026-12-15) : le menu du
 * clic droit sur une surface de travail (un canevas, un plan), ou une courte
 * liste de choix ouverte a cote de ce qu'on vient de toucher. L'application
 * tient son ouverture et sa position ; le menu ne se ferme pas seul.
 *
 *   x, y     sa position, en pixels, dans son cadre
 *   title    un titre au-dessus des choix (« Ajouter un nœud ») ; vide : un simple menu
 *   items    [{ key, label, icon?, disabled?, danger? }]
 *   label    ce qu'est le menu, pour les lecteurs d'ecran, quand il n'a pas de titre
 *
 *   select (choix)
 */
defineProps({
  x: { type: Number, default: 0 },
  y: { type: Number, default: 0 },
  title: { type: String, default: '' },
  items: { type: Array, default: () => [] },
  label: { type: String, default: 'Menu' },
})
const emit = defineEmits(['select'])
</script>

<template>
  <div
    class="ui-pointmenu"
    role="menu"
    :aria-label="title || label"
    :style="{ left: `${x}px`, top: `${y}px` }"
    @mousedown.stop
    @contextmenu.prevent
  >
    <p v-if="title" class="ui-pointmenu__title">{{ title }}</p>
    <div class="ui-pointmenu__list">
      <button
        v-for="item in items"
        :key="item.key"
        type="button"
        role="menuitem"
        class="ui-pointmenu__item"
        :class="{ 'is-danger': item.danger }"
        :disabled="item.disabled"
        @click="emit('select', item)"
      >
        <v-icon v-if="item.icon" :icon="item.icon" size="15" />
        <span>{{ item.label }}</span>
      </button>
    </div>
  </div>
</template>
