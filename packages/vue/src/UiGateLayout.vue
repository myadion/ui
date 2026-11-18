<script setup>
import { tone as toTone } from './tone'

/*
 * UN ECRAN SEUL, HORS DE LA COQUE (Adion UI, mode outil, 2026-11-18) : la
 * porte d'une application - la connexion qui se lance, le retour du
 * fournisseur d'identite, un acces refuse. Ni menu ni barre : une carte au
 * centre de l'ecran, qui dit ou l'on en est et propose une issue. Le composant
 * pose lui-meme la racine de l'application (v-app) : il ne s'emploie que
 * seul a l'ecran, jamais dans une page.
 *
 *   title, text   ce qui se passe, en un titre et une phrase
 *   loading       une attente : le rond qui tourne a la place de l'icone
 *   icon, tone    l'etat quand on n'attend plus (warn : refuse ; bad : echec)
 *   slot mark     le logo de l'application, au-dessus
 *   slot default  les encadres (UiNotice) et le detail
 *   slot actions  le geste (Reessayer)
 *   slot foot     une ligne discrete en bas (un detail technique)
 */
defineProps({
  title: { type: String, default: '' },
  text: { type: String, default: '' },
  loading: { type: Boolean, default: false },
  icon: { type: String, default: '' },
  tone: { type: String, default: 'muted' },
})
</script>

<template>
  <v-app class="ui-gate">
    <main class="ui-gate__main ui-page">
      <section class="ui-gate__card" :aria-busy="loading || undefined">
        <div v-if="$slots.mark" class="ui-gate__mark"><slot name="mark" /></div>
        <h1 v-if="title" class="ui-gate__title">{{ title }}</h1>
        <p v-if="text" class="ui-gate__text">{{ text }}</p>
        <span v-if="loading" class="ui-gate__state"><v-progress-circular indeterminate size="40" width="3" /></span>
        <span v-else-if="icon" class="ui-gate__state" :class="`is-tone-${toTone(tone)}`"><v-icon :icon="icon" size="40" /></span>
        <div v-if="$slots.default" class="ui-gate__body"><slot /></div>
        <div v-if="$slots.actions" class="ui-gate__actions"><slot name="actions" /></div>
        <div v-if="$slots.foot" class="ui-gate__foot"><slot name="foot" /></div>
      </section>
    </main>
  </v-app>
</template>
