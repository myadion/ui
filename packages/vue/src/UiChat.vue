<script setup>
import { nextTick, ref } from 'vue'
import UiButton from './UiButton.vue'
import UiPortrait from './UiPortrait.vue'
import UiTip from './UiTip.vue'

/*
 * UNE MESSAGERIE EN BULLES (Adion UI, mode outil, 2026-11-18) : un echange en
 * direct entre la personne et un interlocuteur - ses bulles a droite, celles
 * de l'autre a gauche avec son portrait, groupees par auteur, un filet par
 * jour. Cousin de UiThread (les messages d'un ticket, lus en entier, sans
 * direct) : ici l'envoi est immediat et chaque bulle dit ou elle en est.
 *
 *   rows     dans l'ordre, des jours et des messages :
 *            { key, day }                                   un filet de jour
 *            { key, mine, first, last, author { name, initials, color },
 *              html, time, title, flag, flagTip, state, stateLabel, seen }
 *            html : le texte DEJA ECHAPPE ET BALISE par l'ecran ;
 *            first, last : debut et fin d'un groupe du meme auteur ;
 *            time : l'heure, montree au survol ; title : la date entiere ;
 *            flag, flagTip : un bandeau d'alerte dans la bulle et son explication ;
 *            state : pending (en cours d'envoi), failed (refuse : Reessayer, Retirer),
 *                    ou vide ; stateLabel : la ligne sous la bulle (« Envoyé », « Vu 14:02 ») ;
 *            seen : la ligne dit que le message a ete lu
 *   typing   { name, initials, color, label } : l'autre ecrit (une bulle animee) ; null sinon
 *   unseen   le nombre de messages arrives pendant qu'on lisait plus haut ;
 *            unseenLabel : le mot du bouton qui y descend
 *   empty    la phrase d'un fil vide
 *
 *   @bottom(vrai|faux)  on est (ou non) en bas du fil
 *   @jump               le bouton « nouveaux messages » : l'ecran appelle toBottom()
 *   @retry(key), @discard(key)   les gestes d'un message refuse
 *   toBottom()          (expose) descend a la derniere bulle
 */
defineProps({
  rows: { type: Array, default: () => [] },
  typing: { type: Object, default: null },
  unseen: { type: Number, default: 0 },
  unseenLabel: { type: String, default: '' },
  empty: { type: String, default: '' },
  retryLabel: { type: String, default: 'Réessayer' },
  discardLabel: { type: String, default: 'Retirer' },
})
const emit = defineEmits(['bottom', 'jump', 'retry', 'discard'])

const box = ref(null)
function onScroll() {
  const el = box.value
  if (el) emit('bottom', el.scrollHeight - el.scrollTop - el.clientHeight < 80)
}
function toBottom() {
  nextTick(() => {
    if (box.value) box.value.scrollTop = box.value.scrollHeight
    emit('bottom', true)
  })
}
defineExpose({ toBottom })
</script>

<template>
  <div class="ui-chat">
    <div ref="box" class="ui-chat__box" tabindex="0" role="log" aria-live="polite" @scroll.passive="onScroll">
      <template v-for="row in rows" :key="row.key">
        <p v-if="row.day" class="ui-chat__day"><span>{{ row.day }}</span></p>
        <div v-else class="ui-chat__row" :class="{ 'is-mine': row.mine, 'is-first': row.first, 'is-last': row.last }">
          <span v-if="!row.mine" class="ui-chat__slot"><UiPortrait v-if="row.last" :initials="row.author?.initials" :color="row.author?.color" :title="row.author?.name" /></span>
          <div class="ui-chat__col">
            <span v-if="row.first && !row.mine" class="ui-chat__author">{{ row.author?.name }}</span>
            <div class="ui-chat__line">
              <div class="ui-chat__bubble" :class="{ 'is-flagged': row.flag, 'is-pending': row.state === 'pending', 'is-failed': row.state === 'failed' }" :title="row.title || undefined">
                <p v-if="row.flag" class="ui-chat__flag"><v-icon icon="mdi-alert-outline" size="14" />{{ row.flag }}<UiTip v-if="row.flagTip" :text="row.flagTip" /></p>
                <!-- eslint-disable-next-line vue/no-v-html -- l'ecran echappe le texte avant de le baliser -->
                <div class="ui-chat__md" v-html="row.html" />
              </div>
              <time v-if="row.time" class="ui-chat__time">{{ row.time }}</time>
            </div>
            <p v-if="row.state === 'failed'" class="ui-chat__status is-failed">
              <v-icon icon="mdi-alert-circle-outline" size="13" />{{ row.stateLabel }}
              <UiButton kind="quiet" @click="emit('retry', row.key)">{{ retryLabel }}</UiButton>
              <UiButton kind="quiet" @click="emit('discard', row.key)">{{ discardLabel }}</UiButton>
            </p>
            <p v-else-if="row.stateLabel" class="ui-chat__status" :class="{ 'is-seen': row.seen }">
              <v-icon v-if="row.state !== 'pending'" :icon="row.seen ? 'mdi-check-all' : 'mdi-check'" size="13" />{{ row.stateLabel }}
            </p>
          </div>
        </div>
      </template>
      <div v-if="typing" class="ui-chat__row is-first is-last">
        <span class="ui-chat__slot"><UiPortrait :initials="typing.initials" :color="typing.color" :title="typing.name" /></span>
        <div class="ui-chat__col">
          <div class="ui-chat__bubble ui-chat__typing" :title="typing.label"><span /><span /><span /></div>
          <p class="ui-chat__status">{{ typing.label }}</p>
        </div>
      </div>
      <p v-if="!rows.length && !typing && empty" class="ui-chat__empty">{{ empty }}</p>
    </div>
    <div v-if="unseen" class="ui-chat__jump">
      <UiButton kind="primary" icon="mdi-arrow-down" @click="emit('jump')">{{ unseenLabel || unseen }}</UiButton>
    </div>
  </div>
</template>
