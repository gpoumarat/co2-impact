<template>
  <div class="max-w-2xl">
    <nav class="flex items-center gap-2 text-xs text-agora-muted mb-5">
      <NuxtLink to="/" class="hover:text-agora-blue transition-colors">{{ $t('breadcrumb.home') }}</NuxtLink>
      <span>/</span>
      <span style="color:#1C2431">{{ $t('nav.realEstate') }}</span>
    </nav>

    <div class="mb-6">
      <div class="flex items-center gap-3 mb-2">
        <div class="w-9 h-9 rounded-lg flex items-center justify-center text-xl" style="background:#FEF3E7">🏠</div>
        <h1 class="text-xl font-black tracking-tight" style="color:#1C2431">{{ $t('realEstate.title') }}</h1>
      </div>
      <p class="text-sm text-agora-muted">{{ $t('realEstate.subtitle') }}</p>
    </div>

    <div class="card">
      <div class="flex items-center justify-between mb-5 pb-4 border-b border-agora-border">
        <p class="text-xs font-bold uppercase tracking-widest text-agora-muted">{{ $t('common.params') }}</p>
        <span class="badge badge-blue">🏠 {{ $t('nav.realEstate') }}</span>
      </div>

      <form @submit.prevent="calculate">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
          <div>
            <label class="label">{{ $t('realEstate.propertyType') }}</label>
            <select v-model="form.propertyType" class="input" required>
              <option value="" disabled>{{ $t('common.selectPlaceholder') }}</option>
              <option v-for="t in propertyTypes" :key="t" :value="t">{{ labelFor('realEstateType', t) }}</option>
            </select>
          </div>
          <div>
            <label class="label">{{ $t('realEstate.surface') }}</label>
            <input v-model.number="form.surfaceM2" type="number" class="input" min="1" max="2000" :placeholder="$t('realEstate.surfacePlaceholder')" required />
          </div>

          <div>
            <label class="label">{{ $t('realEstate.dpeLabel') }}</label>
            <select v-model="form.dpeLabel" class="input" required>
              <option value="" disabled>{{ $t('common.selectPlaceholder') }}</option>
              <option v-for="d in dpeLabels" :key="d" :value="d">{{ d }}</option>
            </select>
          </div>
          <div>
            <label class="label">{{ $t('realEstate.yearOfConstruction') }}</label>
            <input v-model.number="form.yearOfConstruction" type="number" class="input" :min="1900" :max="currentYear" :placeholder="$t('realEstate.yearPlaceholder')" required />
          </div>
        </div>

        <button type="submit" class="btn-primary w-full" :disabled="loading">
          <span v-if="loading">{{ $t('common.calculating') }}</span>
          <span v-else>{{ $t('common.calculate') }}</span>
        </button>
      </form>
    </div>

    <div v-if="error" class="mt-4 p-4 rounded-lg border border-red-200 bg-red-50 flex items-start gap-3">
      <span class="text-red-500 text-lg shrink-0">⚠</span>
      <p class="text-sm text-red-600">{{ error }}</p>
    </div>

    <ResultCard v-if="result" :result="result">
      <div class="p-3 rounded border border-agora-border bg-agora-bg flex items-center justify-between">
        <div>
          <p class="text-xs font-bold uppercase tracking-widest text-agora-muted">{{ $t('realEstate.result.annualCO2Label') }}</p>
          <p class="text-xs text-agora-muted mt-0.5">{{ $t('realEstate.result.annualCO2Sub') }}</p>
        </div>
        <p class="text-sm font-bold" style="color:#1C2431">{{ Math.round(result.annualEnergyCO2Kg).toLocaleString() }} {{ $t('realEstate.result.annualCO2Unit') }}</p>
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
