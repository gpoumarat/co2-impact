<template>
  <div class="max-w-2xl">
    <div class="mb-8">
      <h1 class="text-2xl font-bold text-agora-dark mb-2">{{ $t('index.title') }}</h1>
      <p class="text-sm text-agora-muted">{{ $t('index.subtitle') }}</p>
    </div>

    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <NuxtLink
        v-for="(calc, key) in calculators"
        :key="key"
        :to="calc.to"
        class="bg-white rounded border border-agora-border shadow-sm p-6 hover:shadow-md hover:border-agora-blue/30 transition-all cursor-pointer block"
      >
        <div class="text-base font-semibold text-agora-dark mb-1">{{ $t(`index.calculators.${key}.label`) }}</div>
        <div class="text-sm text-agora-muted">{{ $t(`index.calculators.${key}.description`) }}</div>
      </NuxtLink>
    </div>
  </div>
</template>

<script setup lang="ts">
const calculators: Record<string, { to: string }> = {
  vehicle:    { to: '/vehicle' },
  item:       { to: '/item' },
  realEstate: { to: '/real-estate' },
  machinery:  { to: '/machinery' },
}
</script>
