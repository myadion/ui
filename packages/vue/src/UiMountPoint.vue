<script setup>
import UiField from './UiField.vue'

/*
 * UN EMPLACEMENT POUR UN CONTENU EXTERNE (Adion UI, 2026-11-18) : la place ou
 * un tiers dessine son propre cadre - le formulaire de carte du prestataire de
 * paiement, un lecteur, un captcha. Le kit pose le libelle, l'aide, l'erreur
 * et un bloc vide ; l'app y monte le contenu par son identifiant.
 *
 *   id      l'identifiant du bloc, que l'app donne au tiers pour s'y monter
 *   label, tip, error   comme un champ
 */
defineProps({
  id: { type: String, required: true },
  label: { type: String, default: '' },
  tip: { type: String, default: '' },
  error: { type: String, default: '' },
})
</script>

<template>
  <UiField :label="label" :tip="tip" :error="error" wide>
    <div :id="id" class="ui-mount" />
  </UiField>
</template>
