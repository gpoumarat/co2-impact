<template>
  <div class="max-w-2xl mx-auto">
    <nav class="flex items-center gap-2 text-xs text-agora-muted mb-5">
      <NuxtLink to="/" class="hover:text-agora-blue transition-colors">{{ $t('breadcrumb.home') }}</NuxtLink>
      <span>/</span>
      <span style="color:#1C2431">{{ $t('nav.item') }}</span>
    </nav>

    <div class="mb-6">
      <div class="flex items-center gap-3 mb-2">
        <div class="w-9 h-9 rounded-lg flex items-center justify-center text-xl" style="background:#f0f0ff">📦</div>
        <h1 class="text-xl font-black tracking-tight" style="color:#1C2431">{{ $t('item.title') }}</h1>
      </div>
      <p class="text-sm text-agora-muted">{{ $t('item.subtitle') }}</p>
    </div>

    <div class="card mb-6">
      <div class="flex items-center justify-between mb-5 pb-4 border-b border-agora-border">
        <p class="text-xs font-bold uppercase tracking-widest text-agora-muted">{{ $t('common.params') }}</p>
        <span class="badge badge-blue">📦 {{ $t('nav.item') }}</span>
      </div>

      <form @submit.prevent="calculate">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
          <div>
            <label class="label">{{ $t('item.domain') }}</label>
            <select v-model="form.domain" class="input" required @change="form.itemType = ''">
              <option value="" disabled>{{ $t('common.selectPlaceholder') }}</option>
              <option v-for="d in domains" :key="d" :value="d">{{ labelFor('itemDomain', d) }}</option>
            </select>
          </div>
          <div>
            <label class="label">{{ $t('item.itemType') }}</label>
            <select v-model="form.itemType" class="input" required :disabled="!form.domain">
              <option value="" disabled>{{ form.domain ? $t('item.itemTypePlaceholderReady') : $t('item.itemTypePlaceholderInit') }}</option>
              <option v-for="t in filteredItemTypes" :key="t" :value="t">{{ labelFor('itemType', t) }}</option>
            </select>
          </div>

          <div>
            <label class="label">{{ $t('item.condition') }}</label>
            <select v-model="form.condition" class="input" required>
              <option value="" disabled>{{ $t('common.selectPlaceholder') }}</option>
              <option v-for="opt in conditionOptions" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
            </select>
          </div>
          <div>
            <label class="label">{{ $t('common.yearOfManufacture') }}</label>
            <input v-model.number="form.yearOfManufacture" type="number" class="input" :min="1990" :max="currentYear" required />
          </div>
        </div>

        <button type="submit" class="btn-primary w-full" :disabled="loading">
          {{ loading ? $t('item.calculating') : $t('item.calculate') }}
        </button>
      </form>
    </div>

    <p v-if="error" class="text-red-600 bg-red-50 border border-red-200 rounded-lg p-3 mb-4 text-sm">{{ error }}</p>

    <ResultCard v-if="result" :result="result">
      <div class="mt-4 p-3 bg-gray-50 rounded-lg text-sm text-gray-600 flex justify-between">
        <span>{{ $t('item.result.remainingLifeLabel') }}</span>
        <span class="font-medium">{{ result.remainingLifeYears.toFixed(1) }} {{ $t('item.result.remainingLifeUnit') }}</span>
      </div>
    </ResultCard>
  </div>
</template>

<script setup lang="ts">
import type { ItemCO2Result } from '@co2-impact/sdk';

useHead({ title: 'Objet — CO2 Impact' });

const { t } = useI18n();
const { toOptions, labelFor } = useCatalogLabels();
const api = useApi();
const currentYear = new Date().getFullYear();

const domains = ref<string[]>([]);
const rawConditions = ref<string[]>([]);
const byDomain = ref<Record<string, string[]>>({});
const loading = ref(false);
const error = ref<string | null>(null);
const result = ref<ItemCO2Result | null>(null);

const form = reactive({
  domain: '',
  itemType: '',
  yearOfManufacture: 2019,
  condition: '',
});

const filteredItemTypes = computed(() =>
  form.domain ? (byDomain.value[form.domain] ?? []) : [],
);

const conditionOptions = computed(() => toOptions('itemCondition', rawConditions.value));

onMounted(async () => {
  const catalog = await api.catalog.get().catch(() => null);
  if (catalog) {
    domains.value = catalog.items.domains;
    rawConditions.value = catalog.items.conditions;
    byDomain.value = catalog.items.byDomain;
  }
});

async function calculate() {
  loading.value = true;
  error.value = null;
  result.value = null;
  try {
    result.value = await api.item.calculate({
      domain: form.domain as never,
      itemType: form.itemType as never,
      yearOfManufacture: form.yearOfManufacture,
      condition: form.condition as never,
    });
  } catch (e: unknown) {
    error.value = e instanceof Error ? e.message : String(e);
  } finally {
    loading.value = false;
  }
}
</script>
