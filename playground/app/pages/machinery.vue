<template>
  <div class="max-w-2xl">
    <nav class="flex items-center gap-2 text-xs text-agora-muted mb-5">
      <NuxtLink to="/" class="hover:text-agora-blue transition-colors">{{ $t('breadcrumb.home') }}</NuxtLink>
      <span>/</span>
      <span class="text-agora-dark">{{ $t('nav.machinery') }}</span>
    </nav>

    <div class="mb-6">
      <h1 class="text-xl font-black tracking-tight mb-2 text-agora-dark">{{ $t('machinery.title') }}</h1>
      <p class="text-sm text-agora-muted">{{ $t('machinery.subtitle') }}</p>
    </div>

    <div class="bg-white rounded-lg border border-agora-border p-6">
      <form @submit.prevent="calculate">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
          <div>
            <label class="label">{{ $t('machinery.category') }}</label>
            <select v-model="form.machineryCategory" class="input" required>
              <option value="" disabled>{{ $t('common.selectPlaceholder') }}</option>
              <option v-for="opt in categoryOptions" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
            </select>
          </div>
          <div>
            <label class="label">{{ $t('common.fuelType') }}</label>
            <select v-model="form.fuelType" class="input" required>
              <option value="" disabled>{{ $t('common.selectPlaceholder') }}</option>
              <option v-for="opt in fuelOptions" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
            </select>
          </div>

          <div>
            <label class="label">{{ $t('machinery.engineHours') }}</label>
            <input v-model.number="form.engineHoursUsed" type="number" class="input" min="0" :placeholder="$t('machinery.engineHoursPlaceholder')" required />
          </div>
          <div>
            <label class="label">{{ $t('common.yearOfManufacture') }}</label>
            <input v-model.number="form.yearOfManufacture" type="number" class="input" :min="1990" :max="currentYear" :placeholder="$t('machinery.yearPlaceholder')" required />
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
      <div class="grid grid-cols-2 gap-3">
        <div class="p-3 rounded border border-agora-border bg-agora-bg flex items-center justify-between col-span-2 sm:col-span-1">
          <div>
            <p class="text-xs font-bold uppercase tracking-widest text-agora-muted">{{ $t('machinery.result.remainingHoursLabel') }}</p>
            <p class="text-xs text-agora-muted mt-0.5">{{ $t('machinery.result.remainingHoursSub') }}</p>
          </div>
          <p class="text-sm font-bold text-agora-dark">{{ result.remainingLifeHours.toLocaleString() }} h</p>
        </div>
        <div class="p-3 rounded border border-agora-border bg-agora-bg flex items-center justify-between col-span-2 sm:col-span-1">
          <div>
            <p class="text-xs font-bold uppercase tracking-widest text-agora-muted">{{ $t('machinery.result.remainingYearsLabel') }}</p>
            <p class="text-xs text-agora-muted mt-0.5">{{ $t('machinery.result.remainingYearsSub') }}</p>
          </div>
          <p class="text-sm font-bold text-agora-dark">{{ result.remainingLifeYears.toFixed(1) }} {{ $t('machinery.result.remainingYearsUnit') }}</p>
        </div>
      </div>
    </ResultCard>
  </div>
</template>

<script setup lang="ts">
import type { MachineryCO2Result } from '@co2-impact/sdk';

useHead({ title: 'Engins — CO2 Impact' });

const { toOptions } = useCatalogLabels();
const api = useApi();
const currentYear = new Date().getFullYear();

const rawCategories = ref<string[]>([]);
const rawFuelTypes = ref<string[]>([]);
const loading = ref(false);
const error = ref<string | null>(null);
const result = ref<MachineryCO2Result | null>(null);

const form = reactive({ machineryCategory: '', fuelType: '', yearOfManufacture: 2016, engineHoursUsed: 4000 });

const categoryOptions = computed(() => toOptions('machineryCategory', rawCategories.value));
const fuelOptions = computed(() => toOptions('machineryFuelType', rawFuelTypes.value));

onMounted(async () => {
  const catalog = await api.catalog.get().catch(() => null);
  if (catalog?.machinery) {
    rawCategories.value = catalog.machinery.categories;
    rawFuelTypes.value = catalog.machinery.fuelTypes;
  }
});

async function calculate() {
  loading.value = true;
  error.value = null;
  result.value = null;
  try {
    result.value = await api.machinery.calculate({
      machineryCategory: form.machineryCategory as never,
      fuelType: form.fuelType as never,
      yearOfManufacture: form.yearOfManufacture,
      engineHoursUsed: form.engineHoursUsed,
    });
  } catch (e: unknown) {
    error.value = e instanceof Error ? e.message : String(e);
  } finally {
    loading.value = false;
  }
}
</script>
