<script setup>
import { onBeforeUnmount, ref, watch } from 'vue'

/*
 * UN PANNEAU FLOTTANT (Adion UI, mode outil, 2026-12-07) : un inspecteur, une
 * liste d'appoint qu'on garde ouverte au-dessus d'une surface de travail (un
 * canevas, un plan) sans la masquer ni la bloquer. Pas de voile : on continue
 * d'agir derriere. On le deplace par son en-tete ; l'application tient sa
 * position (`x`, `y`) et la borne comme elle veut : le panneau emet `grab` au
 * debut du geste, avec l'evenement de la souris.
 *
 *   v-model       ouvert ou ferme (ouvert par defaut)
 *   title, icon   l'en-tete
 *   x, y          la position, en pixels, dans son cadre (ou dans la fenetre avec `fixed`)
 *   width         la largeur, en pixels ; il ne depasse jamais l'ecran
 *   fixed         pose sur la fenetre plutot que dans son cadre
 *   closable      montre la croix ; Echap le ferme aussi
 *   slot actions  des gestes dans l'en-tete, avant la croix
 *   slot default  le contenu, qui defile seul
 *
 *   grab (event)  l'en-tete est saisi a la souris
 *   el            l'element du panneau (expose par ref), pour le mesurer
 */
const props = defineProps({
  modelValue: { type: Boolean, default: true },
  title: { type: String, default: '' },
  icon: { type: String, default: '' },
  x: { type: Number, default: 0 },
  y: { type: Number, default: 0 },
  width: { type: Number, default: 420 },
  fixed: { type: Boolean, default: false },
  closable: { type: Boolean, default: false },
})
const emit = defineEmits(['update:modelValue', 'grab'])

const el = ref(null)
defineExpose({ el })

const close = () => emit('update:modelValue', false)
const onKey = (event) => { if (event.key === 'Escape' && props.modelValue && props.closable) close() }
watch(() => props.modelValue && props.closable, (listen) => {
  if (listen) window.addEventListener('keydown', onKey)
  else window.removeEventListener('keydown', onKey)
}, { immediate: true })
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
</script>

<template>
  <section
    v-if="modelValue"
    ref="el"
    class="ui-floatpanel ui-page"
    :class="{ 'is-fixed': fixed }"
    role="dialog"
    :aria-label="title"
    :style="{ left: `${x}px`, top: `${y}px`, '--ui-floatpanel-w': `${width}px` }"
    @mousedown.stop
    @wheel.stop
    @contextmenu.stop
  >
    <header class="ui-floatpanel__head" title="Glisser pour déplacer" @mousedown.prevent="emit('grab', $event)">
      <v-icon v-if="icon" :icon="icon" size="16" />
      <h2 class="ui-floatpanel__title">{{ title }}</h2>
      <span class="ui-floatpanel__actions" @mousedown.stop><slot name="actions" /></span>
      <button v-if="closable" type="button" class="ui-floatpanel__close" aria-label="Fermer" @mousedown.stop @click="close">
        <v-icon icon="mdi-close" size="16" />
      </button>
    </header>
    <div class="ui-floatpanel__body"><slot /></div>
  </section>
</template>
