<script setup>
/*
 * DES VIGNETTES LEGENDEES (Adion UI, mode outil, 2026-12-07) : des images qui
 * se distinguent par leur legende - les cartes calculees d'un releve, les
 * photos d'une visite avec leur note. Chaque vignette porte son mot dessous et
 * ouvre l'image entiere dans un nouvel onglet. Cousin de UiAttachments (des
 * pieces jointes qu'on agrandit sur place, sans legende).
 *
 *   items  [{ key, url, thumb, label, alt }]
 *          url : l'image entiere, ouverte au clic (absente : la vignette ne
 *          mene nulle part) ; thumb : la vignette (a defaut, `url`) ;
 *          label : la legende ; alt : ce que montre l'image
 *   label  ce que montre la grille, pour les lecteurs d'ecran
 */
defineProps({
  items: { type: Array, default: () => [] },
  label: { type: String, default: 'Images' },
})
</script>

<template>
  <ul v-if="items.length" class="ui-thumbs" :aria-label="label">
    <li v-for="(item, index) in items" :key="item.key || index" class="ui-thumbs__item">
      <component
        :is="item.url ? 'a' : 'span'"
        class="ui-thumbs__link"
        :href="item.url || undefined"
        :target="item.url ? '_blank' : undefined"
        :rel="item.url ? 'noopener' : undefined"
        :title="item.url ? `Ouvrir : ${item.label || item.alt || 'image'}` : undefined"
      >
        <img v-if="item.thumb || item.url" class="ui-thumbs__image" :src="item.thumb || item.url" :alt="item.alt || item.label || 'Image'" loading="lazy">
        <span v-else class="ui-thumbs__image is-empty" aria-hidden="true"><v-icon icon="mdi-image-off-outline" size="20" /></span>
        <span v-if="item.label" class="ui-thumbs__label">{{ item.label }}</span>
      </component>
    </li>
  </ul>
</template>
