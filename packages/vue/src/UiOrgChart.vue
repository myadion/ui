<script setup>
import UiPortrait from './UiPortrait.vue'

/*
 * UN ORGANIGRAMME (Adion UI, mode outil, 2026-11-18) : qui depend de qui, en
 * trois etages - la direction, ses responsables (leur etat-major a cote, relie
 * d'un trait pointille), puis les equipes en tuiles qui passent a la ligne. Un
 * membre qui en encadre d'autres les porte sous lui. L'arbre vient de l'API.
 *
 *   roots  [{ id, name, sub, initials, color, tone, title, open,
 *             staff: [noeuds], children: [noeuds] }]
 *          tone : le point d'etat du portrait ; open : la carte s'ouvre d'un clic
 *   @open(id)  la carte choisie
 */
defineProps({
  roots: { type: Array, default: () => [] },
})
const emit = defineEmits(['open'])
const pick = (node) => { if (node.open) emit('open', node.id) }
</script>

<template>
  <div class="ui-org">
    <template v-for="root in roots" :key="root.id">
      <div class="ui-org__level">
        <component :is="root.open ? 'button' : 'div'" :type="root.open ? 'button' : undefined" class="ui-org__card" :class="{ 'is-open': root.open }" :title="root.title || root.name" @click="pick(root)">
          <UiPortrait :initials="root.initials" :color="root.color" :tone="root.tone" /><span class="ui-org__text"><strong>{{ root.name }}</strong><span>{{ root.sub }}</span></span>
        </component>
      </div>
      <template v-for="lead in root.children || []" :key="lead.id">
        <span class="ui-org__down" aria-hidden="true" />
        <div class="ui-org__level">
          <component :is="lead.open ? 'button' : 'div'" :type="lead.open ? 'button' : undefined" class="ui-org__card" :class="{ 'is-open': lead.open }" :title="lead.title || lead.name" @click="pick(lead)">
            <UiPortrait :initials="lead.initials" :color="lead.color" :tone="lead.tone" /><span class="ui-org__text"><strong>{{ lead.name }}</strong><span>{{ lead.sub }}</span></span>
          </component>
          <template v-for="aide in lead.staff || []" :key="aide.id">
            <span class="ui-org__aside" aria-hidden="true" />
            <component :is="aide.open ? 'button' : 'div'" :type="aide.open ? 'button' : undefined" class="ui-org__card" :class="{ 'is-open': aide.open }" :title="aide.title || aide.name" @click="pick(aide)">
              <UiPortrait :initials="aide.initials" :color="aide.color" :tone="aide.tone" /><span class="ui-org__text"><strong>{{ aide.name }}</strong><span>{{ aide.sub }}</span></span>
            </component>
          </template>
        </div>
        <span class="ui-org__down" aria-hidden="true" />
        <div class="ui-org__teams">
          <div v-for="unit in lead.children || []" :key="unit.id" class="ui-org__unit">
            <component :is="unit.open ? 'button' : 'div'" :type="unit.open ? 'button' : undefined" class="ui-org__card" :class="{ 'is-open': unit.open }" :title="unit.title || unit.name" @click="pick(unit)">
              <UiPortrait :initials="unit.initials" :color="unit.color" :tone="unit.tone" /><span class="ui-org__text"><strong>{{ unit.name }}</strong><span>{{ unit.sub }}</span></span>
            </component>
            <div v-if="unit.children?.length" class="ui-org__members">
              <template v-for="member in unit.children" :key="member.id">
                <component :is="member.open ? 'button' : 'div'" :type="member.open ? 'button' : undefined" class="ui-org__card" :class="{ 'is-open': member.open }" :title="member.title || member.name" @click="pick(member)">
                  <UiPortrait :initials="member.initials" :color="member.color" :tone="member.tone" /><span class="ui-org__text"><strong>{{ member.name }}</strong><span>{{ member.sub }}</span></span>
                </component>
              </template>
            </div>
          </div>
        </div>
      </template>
    </template>
  </div>
</template>
