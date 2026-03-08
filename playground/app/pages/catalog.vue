<template>
  <div>
    <nav class="flex items-center gap-2 text-xs text-agora-muted mb-5">
      <NuxtLink to="/" class="hover:text-agora-blue transition-colors">{{ $t('breadcrumb.home') }}</NuxtLink>
      <span>/</span>
      <span class="text-agora-dark">{{ $t('nav.catalog') }}</span>
    </nav>

    <div class="mb-6">
      <h1 class="text-xl font-black tracking-tight mb-2 text-agora-dark">{{ $t('catalog.title') }}</h1>
      <p class="text-sm text-agora-muted">{{ $t('catalog.subtitle') }}</p>
    </div>

    <div v-if="loading" class="bg-white rounded border border-agora-border shadow-sm p-6 text-center py-16 text-agora-muted">
      <p class="text-2xl mb-2">⏳</p>
      <p class="text-sm">{{ $t('catalog.loading') }}</p>
    </div>

    <div v-else-if="error" class="p-4 rounded-lg border border-red-200 bg-red-50 flex items-start gap-3">
      <span class="text-red-500 text-lg shrink-0">⚠</span>
      <p class="text-sm text-red-600">{{ error }}</p>
    </div>

    <div v-else-if="catalog" class="space-y-4">
      <!-- Vehicle -->
      <div class="bg-white rounded border border-agora-border shadow-sm p-6">
        <div class="flex items-center gap-3 mb-5 pb-4 border-b border-agora-border">
          <div>
            <p class="text-sm font-bold text-agora-dark">{{ $t('catalog.sections.vehicle.title') }}</p>
            <p class="text-xs text-agora-muted">{{ $t('catalog.sections.vehicle.meta', { categories: catalog.vehicle.categories.length, fuels: catalog.vehicle.fuelTypes.length }) }}</p>
          </div>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <p class="text-xs font-bold uppercase tracking-widest text-agora-muted mb-3">{{ $t('catalog.sections.vehicle.categories') }}</p>
            <div class="flex flex-wrap gap-1.5">
              <span v-for="c in catalog.vehicle.categories" :key="c" class="px-2 py-1 bg-agora-bg border border-agora-border rounded text-xs text-agora-dark">
                <span class="font-mono text-agora-muted">{{ c }}</span>
                <span class="ml-1.5">{{ labelFor('vehicleCategory', c) }}</span>
              </span>
            </div>
          </div>
          <div>
            <p class="text-xs font-bold uppercase tracking-widest text-agora-muted mb-3">{{ $t('catalog.sections.vehicle.fuels') }}</p>
            <div class="flex flex-wrap gap-1.5">
              <span v-for="f in catalog.vehicle.fuelTypes" :key="f" class="inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-bold uppercase tracking-wide bg-green-100 text-green-700">{{ labelFor('fuelType', f) }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Items -->
      <div class="bg-white rounded border border-agora-border shadow-sm p-6">
        <div class="flex items-center gap-3 mb-5 pb-4 border-b border-agora-border">
          <div>
            <p class="text-sm font-bold text-agora-dark">{{ $t('catalog.sections.items.title') }}</p>
            <p class="text-xs text-agora-muted">{{ $t('catalog.sections.items.meta', { domains: catalog.items.domains.length, conditions: catalog.items.conditions.length }) }}</p>
          </div>
        </div>
        <div class="mb-5">
          <p class="text-xs font-bold uppercase tracking-widest text-agora-muted mb-3">{{ $t('catalog.sections.items.conditions') }}</p>
          <div class="flex flex-wrap gap-1.5">
            <span v-for="c in catalog.items.conditions" :key="c" class="inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-bold uppercase tracking-wide bg-agora-blue text-white">{{ labelFor('itemCondition', c) }}</span>
          </div>
        </div>
        <div>
          <p class="text-xs font-bold uppercase tracking-widest text-agora-muted mb-3">{{ $t('catalog.sections.items.domainsAndTypes') }}</p>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div v-for="domain in catalog.items.domains" :key="domain" class="p-3 rounded border border-agora-border bg-agora-bg">
              <p class="text-xs font-bold uppercase tracking-wide mb-2 text-agora-dark">{{ labelFor('itemDomain', domain) }}</p>
              <div class="flex flex-wrap gap-1">
                <span
                  v-for="t in catalog.items.byDomain[domain] ?? []"
                  :key="t"
                  class="px-1.5 py-0.5 bg-white border border-agora-border rounded text-xs text-agora-dark"
                >
                  <span class="font-mono text-agora-muted">{{ t }}</span>
                  <span class="ml-1">{{ labelFor('itemType', t) }}</span>
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Real Estate -->
      <div class="bg-white rounded border border-agora-border shadow-sm p-6">
        <div class="flex items-center gap-3 mb-5 pb-4 border-b border-agora-border">
          <div>
            <p class="text-sm font-bold text-agora-dark">{{ $t('catalog.sections.realEstate.title') }}</p>
            <p class="text-xs text-agora-muted">{{ $t('catalog.sections.realEstate.meta', { types: catalog.realEstate.propertyTypes.length, dpe: catalog.realEstate.dpeLabels.length }) }}</p>
          </div>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <p class="text-xs font-bold uppercase tracking-widest text-agora-muted mb-3">{{ $t('catalog.sections.realEstate.propertyTypes') }}</p>
            <div class="flex flex-wrap gap-1.5">
              <span v-for="t in catalog.realEstate.propertyTypes" :key="t" class="px-2 py-1 bg-agora-bg border border-agora-border rounded text-xs text-agora-dark">{{ labelFor('realEstateType', t) }}</span>
            </div>
          </div>
          <div>
            <p class="text-xs font-bold uppercase tracking-widest text-agora-muted mb-3">{{ $t('catalog.sections.realEstate.dpe') }}</p>
            <div class="flex flex-wrap gap-1.5">
              <span
                v-for="d in catalog.realEstate.dpeLabels"
                :key="d"
                class="inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-bold uppercase tracking-wide"
                :class="dpeClass(d)"
              >{{ d }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Machinery -->
      <div v-if="catalog.machinery" class="bg-white rounded border border-agora-border shadow-sm p-6">
        <div class="flex items-center gap-3 mb-5 pb-4 border-b border-agora-border">
          <div>
            <p class="text-sm font-bold text-agora-dark">{{ $t('catalog.sections.machinery.title') }}</p>
            <p class="text-xs text-agora-muted">{{ $t('catalog.sections.machinery.meta', { categories: catalog.machinery.categories.length, fuels: catalog.machinery.fuelTypes.length }) }}</p>
          </div>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <p class="text-xs font-bold uppercase tracking-widest text-agora-muted mb-3">{{ $t('catalog.sections.machinery.categories') }}</p>
            <div class="flex flex-wrap gap-1.5">
              <span v-for="c in catalog.machinery.categories" :key="c" class="px-2 py-1 bg-agora-bg border border-agora-border rounded text-xs text-agora-dark">
                <span class="font-mono text-agora-muted">{{ c }}</span>
                <span class="ml-1.5">{{ labelFor('machineryCategory', c) }}</span>
              </span>
            </div>
          </div>
          <div>
            <p class="text-xs font-bold uppercase tracking-widest text-agora-muted mb-3">{{ $t('catalog.sections.machinery.fuels') }}</p>
            <div class="flex flex-wrap gap-1.5">
              <span v-for="f in catalog.machinery.fuelTypes" :key="f" class="inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-bold uppercase tracking-wide bg-agora-orangeLight text-agora-orange border border-agora-orange/20">{{ labelFor('machineryFuelType', f) }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { CatalogResponse } from '@co2-impact/sdk';

useHead({ title: 'Catalogue — CO2 Impact' });

const api = useApi();
const { labelFor } = useCatalogLabels();
const catalog = ref<CatalogResponse | null>(null);
const loading = ref(true);
const error = ref<string | null>(null);

onMounted(async () => {
  try {
    catalog.value = await api.catalog.get();
  } catch (e: unknown) {
    error.value = e instanceof Error ? e.message : String(e);
  } finally {
    loading.value = false;
  }
});

function dpeClass(label: string): string {
  const map: Record<string, string> = {
    A: 'bg-green-100 text-green-700',
    B: 'bg-green-100 text-green-700',
    C: 'bg-agora-blue text-white',
    D: 'bg-agora-blue text-white',
    E: 'bg-agora-orangeLight text-agora-orange border border-agora-orange/20',
    F: 'bg-agora-orangeLight text-agora-orange border border-agora-orange/20',
    G: 'bg-red-50 text-red-700 border border-red-200',
  };
  return map[label] ?? 'bg-gray-100 text-gray-600';
}
</script>
