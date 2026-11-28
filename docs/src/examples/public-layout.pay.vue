<script setup>
import { ref } from 'vue'
import { UiButton, UiCard3D, UiCardField, UiInput, UiKeyValue, UiNotice, UiPublicLayout, UiSection, UiSelect } from '@myadion/ui'

/*
 * LA PAGE DE PAIEMENT D'UN LIEN PAY, telle que l'acheteur la voit : champs
 * plats, hauteur de 44 px, un trait fin qui fonce au focus. Ici les trois
 * cadres de carte sont de simples champs ; chez le marchand, c'est le
 * prestataire qui les remplit.
 */
const amount = ref('')
const quantity = ref(1)
const email = ref('')
const focus = ref('')
const filled = { number: false, expiry: false, cvc: false }
</script>

<template>
  <UiPublicLayout title="Atelier Lumière" lead="Abonnement Hébergement Pro · 12 mois">
    <template #aside><UiCard3D :focus="focus" :filled="filled" /></template>
    <form class="ui-public__form" novalidate @submit.prevent>
      <UiNotice tone="warn" icon="mdi-flask-outline" text="Page d’essai : aucun montant réel n’est débité." />
      <UiSection first title="Votre commande">
        <UiKeyValue :items="[{ label: 'Prix unitaire', value: '14,99 €' }]" />
        <UiSelect v-model="quantity" :items="[{ title: '1', value: 1 }, { title: '2', value: 2 }]" label="Quantité" />
        <UiInput v-model="email" label="Votre e-mail" placeholder="vous@exemple.fr" hint="Pour recevoir le reçu du paiement." />
      </UiSection>
      <UiSection title="Carte bancaire">
        <div class="ui-public__card">
          <UiCardField label="Numéro de carte" :focused="focus === 'number'"><input class="ui-cardfield__demo" placeholder="1234 1234 1234 1234" @focus="focus = 'number'" @blur="focus = ''"></UiCardField>
          <UiCardField label="Date d’expiration" :focused="focus === 'expiry'"><input class="ui-cardfield__demo" placeholder="MM / AA" @focus="focus = 'expiry'" @blur="focus = ''"></UiCardField>
          <UiCardField label="Code de sécurité" :focused="focus === 'cvc'"><input class="ui-cardfield__demo" placeholder="CVC" @focus="focus = 'cvc'" @blur="focus = ''"></UiCardField>
        </div>
      </UiSection>
      <UiButton kind="primary" type="submit" icon="mdi-lock-outline" block>Payer 14,99 €</UiButton>
    </form>
    <template #foot>Paiement sécurisé par Adion Pay. Atelier Lumière encaisse ce paiement.</template>
  </UiPublicLayout>
</template>
