<script setup>
/*
 * UNE LIGNE AVEC SA VIGNETTE (Adion UI, mode outil, 2026-11-18) : une
 * publication, un article, un fichier - sa vignette (ou une icone), son titre,
 * ses etiquettes, le debut de son texte, une ligne de faits. Toute la ligne
 * mene a sa fiche (`to`).
 *
 *   thumb    l'adresse de la vignette ; sans elle, `icon`
 *   video    un pictogramme de lecture sur la vignette
 *   title    le titre ; meta : une precision grise a sa suite (une date)
 *   text     le debut du texte, sur deux lignes
 *   sub      la ligne de faits, dessous
 *   compact  une forme etroite, pour une colonne de calendrier
 *   #badges  les etiquettes d'etat (UiBadge)
 */
defineProps({
  thumb: { type: String, default: '' },
  icon: { type: String, default: 'mdi-file-outline' },
  video: { type: Boolean, default: false },
  title: { type: String, default: '' },
  meta: { type: String, default: '' },
  text: { type: String, default: '' },
  sub: { type: String, default: '' },
  compact: { type: Boolean, default: false },
  to: { type: [String, Object], default: null },
})
</script>

<template>
  <component :is="to ? 'router-link' : 'article'" :to="to || undefined" class="ui-mediarow" :class="{ 'is-compact': compact, 'is-link': to }">
    <span class="ui-mediarow__thumb">
      <img v-if="thumb" :src="thumb" alt="" loading="lazy">
      <v-icon v-else :icon="icon" size="26" />
      <v-icon v-if="video" class="ui-mediarow__play" icon="mdi-play-circle" size="22" />
    </span>
    <span class="ui-mediarow__body">
      <span class="ui-mediarow__head">
        <v-icon v-if="thumb" :icon="icon" size="15" /><strong>{{ title }}</strong><span v-if="meta" class="ui-mediarow__meta">{{ meta }}</span><slot name="badges" />
      </span>
      <span v-if="text" class="ui-mediarow__text">{{ text }}</span>
      <span v-if="sub" class="ui-mediarow__sub">{{ sub }}</span>
    </span>
  </component>
</template>
