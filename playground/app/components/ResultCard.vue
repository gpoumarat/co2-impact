<template>
  <div class="mt-6 rounded border overflow-hidden shadow-sm" :class="borderClass">
    <!-- Colour band with main value -->
    <div class="px-6 py-5 flex items-center justify-between" :class="headerClass">
      <div>
        <p class="text-xs font-bold uppercase tracking-widest mb-1 opacity-70 text-white">{{ $t('result.manufacturingSaved') }}</p>
        <p class="text-3xl font-black tracking-tight text-white leading-none">
          {{ formatKg(result.manufacturingCO2SavedKg) }}
        </p>
      </div>
      <div class="text-right">
        <span class="inline-block px-3 py-1.5 rounded text-xs font-bold uppercase tracking-wide bg-white/20 text-white border border-white/30">
          {{ badgeLabel }}
        </span>
        <p class="text-xs opacity-60 mt-1.5 text-white">{{ $t('result.impactLabel') }} {{ badgeSub }}</p>
      </div>
    </div>

    <div class="bg-white p-6 space-y-5">
      <!-- Life remaining bar -->
      <div>
        <div class="flex justify-between items-center mb-2">
          <span class="text-xs font-bold uppercase tracking-widest text-agora-muted">{{ $t('result.lifeRemaining') }}</span>
          <span class="text-sm font-bold" :class="valueClass">{{ result.percentLifeRemaining.toFixed(0) }}%</span>
        </div>
        <div class="w-full bg-agora-bg rounded-full h-2 overflow-hidden">
          <div
            class="h-2 rounded-full transition-all duration-700"
            :class="barClass"
            :style="{ width: `${result.percentLifeRemaining}%` }"
          />
        </div>
      </div>

      <!-- Slot for domain-specific fields -->
      <slot />

      <div class="border-t border-agora-border" />

      <!-- Equivalences -->
      <div>
        <p class="text-xs font-bold uppercase tracking-widest text-agora-muted mb-3">{{ $t('result.equivalences') }}</p>
        <div class="grid grid-cols-2 gap-3">
          <div
            v-for="eq in equivalences"
            :key="eq.label"
            class="p-4 rounded-lg border border-agora-border bg-white"
          >
            <div>
              <p class="text-sm font-bold leading-none text-agora-dark">{{ eq.value }}</p>
              <p class="text-xs mt-0.5 text-agora-muted">{{ eq.label }}</p>
            </div>
          </div>
        </div>
      </div>

      <!-- CO2 usage remaining -->
      <div class="flex items-center justify-between p-3 rounded border" :class="usageBorderClass">
        <div>
          <p class="text-xs font-bold uppercase tracking-widest text-agora-muted">{{ $t('result.usageRemaining') }}</p>
          <p class="text-xs mt-0.5 text-agora-muted">{{ $t('result.usageRemainingSub') }}</p>
        </div>
        <p class="text-base font-bold" :class="valueClass">{{ formatKg(result.remainingUsageCO2Kg) }}</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { CO2Equivalences, SavingsCategory } from '@co2-impact/sdk';

interface ResultLike {
  manufacturingCO2SavedKg: number;
  savingsCategory: SavingsCategory;
  percentLifeRemaining: number;
  equivalences: CO2Equivalences;
  remainingUsageCO2Kg: number;
}

const props = defineProps<{ result: ResultLike }>();
const { t } = useI18n();

function formatKg(kg: number): string {
  if (kg >= 1000) return `${(kg / 1000).toFixed(1)} t CO2`;
  return `${Math.round(kg)} kg CO2`;
}

type CategoryConfig = {
  header: string; border: string;
  bar: string; value: string; usageBorder: string;
};

const categoryStyles: Record<SavingsCategory, CategoryConfig> = {
  excellent: {
    header:      'bg-[#57c677]',
    border:      'border-[#57c677]/40',
    bar:         'bg-[#57c677]',
    value:       'text-[#0d8f45]',
    usageBorder: 'border-[#57c677]/20 bg-[#edfff4]',
  },
  good: {
    header:      'bg-agora-blue',
    border:      'border-agora-blue/30',
    bar:         'bg-agora-blue',
    value:       'text-agora-blue',
    usageBorder: 'border-agora-blue/20 bg-agora-blueLight',
  },
  moderate: {
    header:      'bg-agora-orange',
    border:      'border-agora-orange/30',
    bar:         'bg-agora-orange',
    value:       'text-agora-orange',
    usageBorder: 'border-agora-orange/20 bg-agora-orangeLight',
  },
  low: {
    header:      'bg-agora-medMuted',
    border:      'border-agora-border',
    bar:         'bg-agora-medMuted',
    value:       'text-agora-muted',
    usageBorder: 'border-agora-border bg-agora-bg',
  },
};

const cfg            = computed(() => categoryStyles[props.result.savingsCategory]);
const headerClass    = computed(() => cfg.value.header);
const borderClass    = computed(() => cfg.value.border);
const barClass       = computed(() => cfg.value.bar);
const valueClass     = computed(() => cfg.value.value);
const usageBorderClass = computed(() => cfg.value.usageBorder);
const badgeLabel     = computed(() => t(`result.category.${props.result.savingsCategory}`));
const badgeSub       = computed(() => t(`result.impact.${props.result.savingsCategory}`));

const equivalences = computed(() => [
  { value: `${props.result.equivalences.treesPlantedForYear.toFixed(1)} ${t('result.eq.treesUnit')}`, label: t('result.eq.trees') },
  { value: `${Math.round(props.result.equivalences.carKmEquivalent).toLocaleString()} km`, label: t('result.eq.car') },
  { value: `${props.result.equivalences.parisNycFlights.toFixed(2)}`, label: t('result.eq.flight') },
  { value: `${props.result.equivalences.beefKgEquivalent.toFixed(0)} kg`, label: t('result.eq.beef') },
]);
</script>
