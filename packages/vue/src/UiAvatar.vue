<script setup>
import { computed } from 'vue'

/*
 * LE PORTRAIT D'UNE PERSONNE (Adion UI, mode outil, 2026-11-18) : sa photo
 * quand l'application en a une, sinon ses initiales sur un rond. Pour une
 * page de compte ou l'en-tete d'une fiche ; purement decoratif a cote d'un nom
 * deja ecrit (`alt` vide), sinon `alt` dit qui c'est.
 *
 *   src    l'adresse de la photo (vide : les initiales)
 *   name   le prenom et le nom, dont on tire les initiales
 *   size   le diametre en pixels (48 par defaut)
 *   alt    le texte de remplacement de la photo
 */
const props = defineProps({
  src: { type: String, default: '' },
  name: { type: String, default: '' },
  size: { type: Number, default: 48 },
  alt: { type: String, default: '' },
})
const initials = computed(() => String(props.name || '').trim().split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part.charAt(0).toUpperCase()).join('') || '?')
</script>

<template>
  <span class="ui-avatar" :style="{ width: `${size}px`, height: `${size}px`, fontSize: `${Math.max(11, Math.round(size * 0.38))}px` }">
    <img v-if="src" :src="src" :alt="alt" class="ui-avatar__img">
    <span v-else aria-hidden="true">{{ initials }}</span>
  </span>
</template>
