<template>
  <div class="max-w-2xl">
    <nav class="flex items-center gap-2 text-xs text-agora-muted mb-5">
      <NuxtLink to="/" class="hover:text-agora-blue transition-colors">{{ $t('breadcrumb.home') }}</NuxtLink>
      <span>/</span>
      <span class="text-agora-dark">{{ $t('nav.realEstate') }}</span>
    </nav>

    <div class="mb-6">
      <h1 class="text-xl font-black tracking-tight mb-2 text-agora-dark">{{ $t('realEstate.title') }}</h1>
      <p class="text-sm text-agora-muted">{{ $t('realEstate.subtitle') }}</p>
    </div>

    <div class="bg-white rounded-lg border border-agora-border p-6">
      <form @submit.prevent="calculate">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6">
          <div class="p-2">
            <label class="block text-xs font-semibold text-agora-dark uppercase tracking-wide mb-1.5">{{ $t('realEstate.propertyType') }}</label>
            <select v-model="form.propertyType" class="w-full border border-agora-border rounded px-3 py-2.5 text-sm text-agora-dark bg-white placeholder-agora-medMuted focus:outline-none focus:ring-2 focus:ring-agora-blue focus:border-transparent transition-colors" required>
              <option value="" disabled>{{ $t('common.selectPlaceholder') }}</option>
              <option v-for="t in propertyTypes" :key="t" :value="t">{{ labelFor('realEstateType', t) }}</option>
            </select>
          </div>
         <div class="p-2">
            <label class="block text-xs font-semibold text-agora-dark uppercase tracking-wide mb-1.5">{{ $t('realEstate.surface') }}</label>
            <input v-model.number="form.surfaceM2" type="number" class="w-full border border-agora-border rounded px-3 py-2.5 text-sm text-agora-dark bg-white placeholder-agora-medMuted focus:outline-none focus:ring-2 focus:ring-agora-blue focus:border-transparent transition-colors" min="1" max="2000" :placeholder="$t('realEstate.surfacePlaceholder')" required />
          </div>

          <div class="p-2">
            <label class="block text-xs font-semibold text-agora-dark uppercase tracking-wide mb-1.5">{{ $t('realEstate.dpeLabel') }}</label>
            <select v-model="form.dpeLabel" class="w-full border border-agora-border rounded px-3 py-2.5 text-sm text-agora-dark bg-white placeholder-agora-medMuted focus:outline-none focus:ring-2 focus:ring-agora-blue focus:border-transparent transition-colors" required>
              <option value="" disabled>{{ $t('common.selectPlaceholder') }}</option>
              <option v-for="d in dpeLabels" :key="d" :value="d">{{ d }}</option>
            </select>
          </div>
          <div class="p-2">
            <label class="block text-xs font-semibold text-agora-dark uppercase tracking-wide mb-1.5">{{ $t('realEstate.yearOfConstruction') }}</label>
            <input v-model.number="form.yearOfConstruction" type="number" class="w-full border border-agora-border rounded px-3 py-2.5 text-sm text-agora-dark bg-white placeholder-agora-medMuted focus:outline-none focus:ring-2 focus:ring-agora-blue focus:border-transparent transition-colors" :min="1900" :max="currentYear" :placeholder="$t('realEstate.yearPlaceholder')" required />
          </div>
        </div>

        <button type="submit" class="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded font-semibold cursor-pointer transition-all duration-150 text-sm focus:outline-none focus:ring-2 focus:ring-offset-2 bg-agora-gold text-agora-dark hover:bg-agora-goldDark focus:ring-agora-gold disabled:opacity-50 disabled:cursor-not-allowed w-full" :disabled="loading">
          <span v-if="loading">{{ $t('common.calculating') }}</span>
          <span v-else>{{ $t('common.calculate') }}</span>
        </button>
      </form>
    </div>

    <div v-if="error" class="mt-4 p-4 rounded-lg border border-red-200 bg-red-50 flex items-start gap-3">
      <span class="text-red-500 text-lg shrink-0">⚠</span>
      <p class="text-sm text-red-600">{{ error }}</p>
    </div>

    <ResultCard v-if="resultForCard" :result="resultForCard">
      <div class="p-3 rounded border border-agora-border bg-agora-bg flex items-center justify-between">
        <div>
          <p class="text-xs font-bold uppercase tracking-widest text-agora-muted">{{ $t('realEstate.result.annualCO2Label') }}</p>
          <p class="text-xs text-agora-muted mt-0.5">{{ $t('realEstate.result.annualCO2Sub') }}</p>
        </div>
        <p class="text-sm font-bold text-agora-dark">{{ Math.round(result.annualEnergyCO2Kg).toLocaleString() }} {{ $t('realEstate.result.annualCO2Unit') }}</p>
      </div>
    </ResultCard>
  </div>
</template>

<script setup lang="ts">
import type { RealEstateCO2Result } from '@co2-impact/sdk';

useHead({ title: 'Immobilier — CO2 Impact' });

const api = useApi();
const { labelFor } = useCatalogLabels();
const currentYear = new Date().getFullYear();

const propertyTypes = ref<string[]>([]);
const dpeLabels = ref<string[]>([]);
const loading = ref(false);
const error = ref<string | null>(null);
const result = ref<RealEstateCO2Result | null>(null);
const resultForCard = computed(() =>
  result.value
    ? { ...result.value, manufacturingCO2SavedKg: result.value.constructionCO2SavedKg, remainingUsageCO2Kg: result.value.annualEnergyCO2Kg }
    : null
);

const form = reactive({ propertyType: '', surfaceM2: 80, yearOfConstruction: 1980, dpeLabel: '' });

onMounted(async () => {
  const catalog = await api.catalog.get().catch(() => null);
  if (catalog) {
    propertyTypes.value = catalog.realEstate.propertyTypes;
    dpeLabels.value = catalog.realEstate.dpeLabels;
  }
});

async function calculate() {
  loading.value = true;
  error.value = null;
  result.value = null;
  try {
    result.value = await api.realEstate.calculate({
      propertyType: form.propertyType as never,
      surfaceM2: form.surfaceM2,
      yearOfConstruction: form.yearOfConstruction,
      dpeLabel: form.dpeLabel as never,
    });
  } catch (e: unknown) {
    error.value = e instanceof Error ? e.message : String(e);
  } finally {
    loading.value = false;
  }
}
</script>
