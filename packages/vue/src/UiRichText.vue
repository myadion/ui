<script setup>
import { ref } from 'vue'

/*
 * UN TEXTE MIS EN FORME (Adion UI, mode outil, 2026-11-18) : le compte rendu
 * d'un agent, le contexte d'une demande, le texte d'une publication. Deux
 * entrees, jamais les deux :
 *
 *   html   du HTML DEJA ECHAPPE ET BALISE par l'ecran (son moteur de markdown) :
 *          le kit ne nettoie rien, il met en page (titres, listes, code, tableaux) ;
 *   text   un texte brut, dont les retours a la ligne sont gardes.
 *
 *   clamp  replie un long texte sous « Lire la suite » (« Réduire » le referme)
 */
defineProps({
  html: { type: String, default: '' },
  text: { type: String, default: '' },
  clamp: { type: Boolean, default: false },
  moreLabel: { type: String, default: 'Lire la suite' },
  lessLabel: { type: String, default: 'Réduire' },
})
const open = ref(false)
</script>

<template>
  <div class="ui-rich">
    <!-- eslint-disable-next-line vue/no-v-html -- l'ecran echappe le texte avant de le baliser -->
    <div v-if="html" class="ui-rich__body" :class="{ 'is-clamped': clamp && !open }" v-html="html" />
    <p v-else class="ui-rich__body ui-rich__plain" :class="{ 'is-clamped': clamp && !open }">{{ text }}</p>
    <button v-if="clamp" type="button" class="ui-rich__more" :aria-expanded="open" @click="open = !open">{{ open ? lessLabel : moreLabel }}</button>
  </div>
</template>
