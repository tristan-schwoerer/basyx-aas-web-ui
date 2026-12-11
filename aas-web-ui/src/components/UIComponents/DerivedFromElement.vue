<template>
  <v-container class="pa-0" fluid>
    <v-list-item v-if="hasKeys" class="pb-2" data-testid="derived-from-element">
      <!-- Tooltip with the referenced keys -->
      <v-tooltip activator="parent" transition="slide-x-transition">
        <div v-for="(key, i) in derivedFromObject.keys" :key="i" class="text-body-small">
          <span class="font-weight-bold">{{ '(' + key.type + ') ' }}</span>{{ key.value }}
        </div>
      </v-tooltip>
      <!-- Title -->
      <template #title>
        <div class="text-title-small mt-1">{{ derivedFromTitle + ':' }}</div>
      </template>
      <!-- Referenced keys -->
      <v-list-item-subtitle v-for="(key, i) in derivedFromObject.keys" :key="i">
        <div class="pt-2">
          <v-chip border class="mr-2" label size="x-small">{{ key.type }}</v-chip>
          <span>{{ key.value }}</span>
        </div>
      </v-list-item-subtitle>
      <!-- Jump to the AAS this AAS is derived from -->
      <template #append>
        <v-btn
          aria-label="Jump to the AAS this AAS is derived from"
          color="primary"
          data-testid="derived-from-jump"
          :disabled="!referenceAvailable"
          icon="mdi-arrow-right-circle-outline"
          :loading="loading"
          size="small"
          variant="text"
          @click.stop="jumpToReference(derivedFromObject)"
        />
      </template>
    </v-list-item>
  </v-container>
</template>

<script setup lang="ts">
  import { useReferenceComposable } from '@/composables/AAS/ReferenceComposable'
  import { useJumpHandling } from '@/composables/JumpHandling'

  // Props
  const props = defineProps({
    derivedFromObject: {
      type: Object as any,
      default: null,
    },
    derivedFromTitle: {
      type: String,
      default: 'Derived From',
    },
  })

  // Composables
  const { checkReference } = useReferenceComposable()
  const { jumpToReference } = useJumpHandling()

  // Data
  const loading = ref(false)
  const referenceAvailable = ref(false)
  let checkGeneration = 0

  // Computed Properties
  const hasKeys = computed(() => Array.isArray(props.derivedFromObject?.keys) && props.derivedFromObject.keys.length > 0)

  // Watchers
  watch(() => props.derivedFromObject, checkAvailability, { deep: true, immediate: true })

  // Methods
  async function checkAvailability (): Promise<void> {
    const generation = ++checkGeneration
    referenceAvailable.value = false
    // derivedFrom is a ModelReference to an AAS; checking anything else would only raise warnings
    if (!hasKeys.value || props.derivedFromObject.type !== 'ModelReference') {
      loading.value = false
      return
    }

    loading.value = true
    let available = false
    try {
      available = await checkReference(props.derivedFromObject)
    } catch (error) {
      console.error('Error checking derivedFrom reference:', error)
    }
    if (generation === checkGeneration) {
      referenceAvailable.value = available
      loading.value = false
    }
  }
</script>
