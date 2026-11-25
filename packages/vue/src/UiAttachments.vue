<script setup>
import { computed, ref } from 'vue'

/*
 * DES PIECES JOINTES A REGARDER (Adion UI, mode outil, 2026-11-18) : les
 * images et les videos telles qu'elles partiront, cote a cote, puis les
 * documents et les liens en une rangee. Une image s'agrandit d'un clic (et se
 * referme d'un clic ou a Echap) ; une video se lit sur place.
 *
 *   items  [{ kind, url, poster, alt, name, meta }]
 *          kind : image, video, link, ou autre chose (un document) ;
 *          poster : l'affiche d'une video ; alt : ce que montre l'image ;
 *          name, meta : le nom et le poids d'un document ou d'un lien
 */
const props = defineProps({
  items: { type: Array, default: () => [] },
})
const visuals = computed(() => props.items.filter((item) => item.kind === 'image' || item.kind === 'video'))
const files = computed(() => props.items.filter((item) => item.kind !== 'image' && item.kind !== 'video'))
const zoom = ref(null)
</script>

<template>
  <div v-if="items.length" class="ui-attach">
    <div v-if="visuals.length" class="ui-attach__grid">
      <template v-for="(item, index) in visuals" :key="`v${index}`">
        <video v-if="item.kind === 'video'" class="ui-attach__video" :src="item.url" :poster="item.poster || undefined" controls playsinline preload="metadata" />
        <button v-else type="button" class="ui-attach__zoom" :title="`Agrandir : ${item.alt || 'image'}`" @click="zoom = item">
          <img class="ui-attach__image" :src="item.url" :alt="item.alt || 'Image jointe'" loading="lazy">
        </button>
      </template>
    </div>
    <div v-if="files.length" class="ui-attach__files">
      <a v-for="(item, index) in files" :key="`f${index}`" class="ui-attach__file" :href="item.url" target="_blank" rel="noopener">
        <v-icon :icon="item.kind === 'link' ? 'mdi-link-variant' : 'mdi-file-document-outline'" size="14" />
        <span class="ui-attach__name">{{ item.name || item.url }}</span><small v-if="item.meta">{{ item.meta }}</small>
      </a>
    </div>
    <v-dialog :model-value="Boolean(zoom)" max-width="1400" @update:model-value="zoom = null">
      <button v-if="zoom" type="button" class="ui-attach__full" title="Fermer" @click="zoom = null">
        <img :src="zoom.url" :alt="zoom.alt || 'Image en grand'">
      </button>
    </v-dialog>
  </div>
</template>
