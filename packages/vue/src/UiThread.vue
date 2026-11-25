<script setup>
import UiBadge from './UiBadge.vue'
import { fileSize } from './fileSize'
import { tone } from './tone'

/*
 * LE FIL D'UNE CONVERSATION (Adion UI, mode outil, 2026-11-18) : les messages
 * d'un ticket, lus en entier, du client comme de l'equipe. Cousin de
 * UiActivityFeed (des evenements d'une ligne, qu'on deplie) : ici chaque
 * message montre tout son texte, ses retours a la ligne et ses pieces jointes.
 * Une note interne se reconnait a son filet (`tone` : warn) et a son etiquette.
 *
 *   items   [{ id, author, meta, at, datetime, icon, tone, badge { label, tone },
 *              facts [texte], subject, text, files [{ id, name, size }] }]
 *           meta : la nature et le trajet (« E-mail · de … vers … ») ;
 *           at : la date deja mise en forme ; facts : de petites mentions (« 15 min »)
 *   empty   la phrase quand il n'y a rien a lire
 *   @file({ item, file })   un clic sur une piece jointe : l'ecran la telecharge
 */
defineProps({
  items: { type: Array, default: () => [] },
  empty: { type: String, default: 'Aucun message.' },
})
const emit = defineEmits(['file'])
</script>

<template>
  <ol v-if="items.length" class="ui-thread">
    <li v-for="item in items" :key="item.id" class="ui-thread__item" :class="`is-tone-${tone(item.tone)}`">
      <span class="ui-thread__mark" aria-hidden="true"><v-icon :icon="item.icon || 'mdi-message-outline'" size="15" /></span>
      <article class="ui-thread__body">
        <header class="ui-thread__head">
          <strong class="ui-thread__author">{{ item.author }}</strong>
          <UiBadge v-if="item.badge" :label="item.badge.label" :tone="item.badge.tone" :icon="item.badge.icon" />
          <span v-if="item.meta" class="ui-thread__meta">{{ item.meta }}</span>
          <span v-for="fact in item.facts || []" :key="fact" class="ui-thread__meta">{{ fact }}</span>
          <time v-if="item.at" class="ui-thread__at" :datetime="item.datetime || undefined">{{ item.at }}</time>
        </header>
        <p v-if="item.subject" class="ui-thread__subject">{{ item.subject }}</p>
        <p class="ui-thread__text">{{ item.text || '—' }}</p>
        <div v-if="item.files?.length" class="ui-thread__files">
          <button v-for="file in item.files" :key="file.id || file.name" type="button" class="ui-thread__file" :title="`Télécharger ${file.name}`" @click="emit('file', { item, file })">
            <v-icon icon="mdi-paperclip" size="14" /><span class="ui-thread__filename">{{ file.name }}</span><small v-if="file.size !== null && file.size !== undefined">{{ fileSize(file.size) }}</small><v-icon icon="mdi-download" size="14" />
          </button>
        </div>
      </article>
    </li>
  </ol>
  <p v-else class="ui-thread__empty">{{ empty }}</p>
</template>
