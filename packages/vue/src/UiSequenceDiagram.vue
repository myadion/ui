<script setup>
import { computed } from 'vue'
import { tone } from './tone'

/*
 * UN DIAGRAMME DE SEQUENCE (Adion UI, mode outil, 2026-11-18) : qui parle a
 * qui, dans l'ordre du temps - les messages d'un appel, les etapes d'un
 * echange entre deux serveurs. Une colonne par participant, une ligne par
 * message, une fleche de l'emetteur vers le destinataire, son intitule dessus.
 * Une ligne se choisit d'un clic ou au clavier : la page montre son detail.
 *
 *   participants  les noms des colonnes, dans l'ordre (des adresses, des roles)
 *   rows          [{ key, at, from, to, label, tone }]
 *                 from, to : le rang du participant (0 pour le premier) ;
 *                 at : l'heure, deja mise en forme ; tone : ok, info, warn, bad, accent, muted
 *   v-model       la cle de la ligne choisie
 *   label         ce que montre le diagramme, pour les lecteurs d'ecran
 *   empty         la phrase tant qu'il n'y a aucune ligne
 */
const props = defineProps({
  participants: { type: Array, default: () => [] },
  rows: { type: Array, default: () => [] },
  modelValue: { type: [String, Number], default: null },
  label: { type: String, default: 'Échanges' },
  empty: { type: String, default: 'Aucun échange à montrer.' },
})
const emit = defineEmits(['update:modelValue'])

const count = computed(() => Math.max(1, props.participants.length))
const center = (rank) => ((Math.max(0, Number(rank) || 0) + 0.5) / count.value) * 100
const lanes = computed(() => props.participants.map((_, rank) => center(rank)))
const drawn = computed(() => props.rows.map((row) => {
  const a = center(row.from)
  const b = center(row.to)
  return { ...row, left: Math.min(a, b), width: Math.max(Math.abs(b - a), 0.5), rightward: b >= a }
}))
</script>

<template>
  <div class="ui-sequence" role="group" :aria-label="label">
    <p v-if="!rows.length" class="ui-sequence__empty">{{ empty }}</p>
    <div v-else class="ui-sequence__scroll" tabindex="0">
      <div class="ui-sequence__inner" :style="{ minWidth: `${count * 120}px` }">
        <div class="ui-sequence__heads" :style="{ gridTemplateColumns: `repeat(${count}, 1fr)` }">
          <span v-for="name in participants" :key="name" class="ui-sequence__head" :title="name">{{ name }}</span>
        </div>
        <div class="ui-sequence__body">
          <span v-for="(lane, rank) in lanes" :key="rank" class="ui-sequence__lane" :style="{ left: `${lane}%` }" aria-hidden="true" />
          <button
            v-for="row in drawn"
            :key="row.key"
            type="button"
            class="ui-sequence__row"
            :class="{ 'is-current': row.key === modelValue }"
            :aria-pressed="row.key === modelValue"
            :aria-label="`${row.at || ''} ${participants[row.from] || ''} vers ${participants[row.to] || ''} : ${row.label}`"
            @click="emit('update:modelValue', row.key)"
          >
            <span v-if="row.at" class="ui-sequence__at">{{ row.at }}</span>
            <span class="ui-sequence__arrow" :class="[row.rightward ? 'is-right' : 'is-left', `is-tone-${tone(row.tone)}`]" :style="{ left: `${row.left}%`, width: `${row.width}%` }">
              <span class="ui-sequence__label">{{ row.label }}</span>
            </span>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
