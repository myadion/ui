<script setup>
/*
 * LA VISIONNEUSE D'UN FICHIER (Adion UI, mode outil, 2026-11-18) : un
 * document deja charge par l'ecran, montre sur place plutot que pousse dans
 * les telechargements. Le kit ne charge rien : l'ecran donne l'adresse (une
 * adresse d'objet, `blob:`) ou le texte.
 *
 *   type   pdf, image, video, audio, text ; autre chose : la phrase `fallback`
 *   url    l'adresse du fichier ; text  le contenu d'un fichier texte
 *   name   le nom du fichier (titre du cadre, texte de remplacement de l'image)
 *   slot image   remplace l'image nue (un outil de zoom, de recadrage : UiImageCrop)
 */
defineProps({
  type: { type: String, default: 'unknown' },
  url: { type: String, default: '' },
  text: { type: String, default: '' },
  name: { type: String, default: '' },
  fallback: { type: String, default: 'Ce type de fichier ne s’affiche pas ici. Téléchargez-le pour l’ouvrir.' },
})
</script>

<template>
  <div class="ui-viewer" :class="`is-${type}`">
    <iframe v-if="type === 'pdf' && url" :src="url" :title="name || 'Document PDF'" class="ui-viewer__frame" />
    <slot v-else-if="type === 'image'" name="image">
      <div class="ui-viewer__stage"><img :src="url" :alt="name || 'Image'" class="ui-viewer__image"></div>
    </slot>
    <div v-else-if="type === 'video' && url" class="ui-viewer__stage"><video :src="url" class="ui-viewer__video" controls playsinline preload="metadata" /></div>
    <div v-else-if="type === 'audio' && url" class="ui-viewer__stage ui-viewer__stage--audio"><audio :src="url" class="ui-viewer__audio" controls preload="metadata" /></div>
    <pre v-else-if="type === 'text'" class="ui-viewer__text" tabindex="0">{{ text }}</pre>
    <p v-else class="ui-viewer__fallback">{{ fallback }}</p>
  </div>
</template>
