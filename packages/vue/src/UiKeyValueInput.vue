<script setup>
import UiField from './UiField.vue'

/*
 * DES PAIRES CLE / VALEUR A SAISIR (Adion UI, mode outil, 2026-12-07) : les
 * en-tetes d'une requete, ses parametres, des metadonnees. Une ligne par
 * paire : la cle, la valeur, la croix qui retire la ligne ; « Ajouter » dessous.
 * L'ecran tient les lignes : le composant dit ce qui change, ligne par ligne.
 *
 *   rows          [{ key, value }]
 *   label, tip    l'intitule du groupe et son aide
 *   keyLabel, valueLabel   ce que disent les deux colonnes (« Clé », « Valeur »)
 *   valueItems    des valeurs proposees ([{ title, value }] ou des textes) : la valeur reste libre
 *   requireKey    une cle vide est marquee en erreur
 *   locked        les cles sont imposees : ni saisie de la cle, ni retrait, ni ajout
 *   pickIcon, pickLabel   un geste au bout de la valeur (choisir une variable) ; `pick` est emis
 *   addLabel      le bouton d'ajout ; vide : pas de bouton
 *   empty         ce que dit la liste sans ligne
 *
 *   update:key (index, texte), update:value (index, valeur), remove (index),
 *   add, pick (index), focus (index)
 */
defineProps({
  rows: { type: Array, default: () => [] },
  label: { type: String, default: '' },
  tip: { type: String, default: '' },
  keyLabel: { type: String, default: 'Clé' },
  valueLabel: { type: String, default: 'Valeur' },
  valueItems: { type: Array, default: () => [] },
  requireKey: { type: Boolean, default: false },
  locked: { type: Boolean, default: false },
  pickIcon: { type: String, default: '' },
  pickLabel: { type: String, default: '' },
  addLabel: { type: String, default: 'Ajouter' },
  empty: { type: String, default: '' },
})
const emit = defineEmits(['update:key', 'update:value', 'remove', 'add', 'pick', 'focus'])
</script>

<template>
  <UiField :label="label" :tip="tip" wide>
    <div class="ui-kvinput">
      <div v-for="(row, index) in rows" :key="index" class="ui-kvinput__row">
        <v-text-field
          :model-value="row.key"
          :placeholder="keyLabel"
          :aria-label="keyLabel"
          :disabled="locked"
          :error="requireKey && !row.key"
          variant="outlined"
          density="compact"
          hide-details
          class="ui-control ui-kvinput__key"
          @update:model-value="(v) => emit('update:key', index, v)"
        />
        <component
          :is="valueItems.length ? 'v-combobox' : 'v-text-field'"
          :model-value="row.value"
          :items="valueItems.length ? valueItems : undefined"
          :item-title="valueItems.length ? 'title' : undefined"
          :item-value="valueItems.length ? 'value' : undefined"
          :placeholder="valueLabel"
          :aria-label="valueLabel"
          variant="outlined"
          density="compact"
          hide-details
          class="ui-control ui-kvinput__value"
          @focus="emit('focus', index)"
          @update:model-value="(v) => emit('update:value', index, v)"
        >
          <template v-if="pickIcon" #append-inner>
            <button type="button" class="ui-kvinput__pick" :title="pickLabel || undefined" :aria-label="pickLabel || 'Choisir'" @click.stop="emit('pick', index)">
              <v-icon :icon="pickIcon" size="16" />
            </button>
          </template>
        </component>
        <button v-if="!locked" type="button" class="ui-kvinput__remove" :aria-label="`Retirer ${row.key || 'la ligne'}`" :title="`Retirer ${row.key || 'la ligne'}`" @click="emit('remove', index)">
          <v-icon icon="mdi-close" size="16" />
        </button>
      </div>
      <p v-if="!rows.length && empty" class="ui-kvinput__empty">{{ empty }}</p>
      <button v-if="addLabel && !locked" type="button" class="ui-kvinput__add" @click="emit('add')">
        <v-icon icon="mdi-plus" size="16" />{{ addLabel }}
      </button>
    </div>
  </UiField>
</template>
