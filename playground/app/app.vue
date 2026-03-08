<template>
  <div class="flex min-h-screen font-sans">
    <!-- Sidebar -->
    <aside class="w-56 shrink-0 bg-white border-r border-agora-border flex flex-col py-6 px-4 min-h-screen sticky top-0 h-screen">
      <!-- Logo -->
      <div class="flex items-center gap-2 mb-8 px-3 text-agora-blue font-bold text-lg">
        <span>♻</span>
        <span>CO2 Impact</span>
      </div>

      <!-- Nav -->
      <nav class="flex flex-col gap-1 flex-1" aria-label="Main navigation">
        <NuxtLink to="/" exact-active-class="font-semibold text-agora-blue bg-agora-blueLight" class="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-agora-muted hover:bg-agora-blueLight hover:text-agora-blue transition-colors w-full text-left">
          {{ $t('nav.home') }}
        </NuxtLink>
        <NuxtLink to="/vehicle" active-class="font-semibold text-agora-blue bg-agora-blueLight" class="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-agora-muted hover:bg-agora-blueLight hover:text-agora-blue transition-colors w-full text-left">
          {{ $t('nav.vehicle') }}
        </NuxtLink>
        <NuxtLink to="/item" active-class="font-semibold text-agora-blue bg-agora-blueLight" class="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-agora-muted hover:bg-agora-blueLight hover:text-agora-blue transition-colors w-full text-left">
          {{ $t('nav.item') }}
        </NuxtLink>
        <NuxtLink to="/real-estate" active-class="font-semibold text-agora-blue bg-agora-blueLight" class="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-agora-muted hover:bg-agora-blueLight hover:text-agora-blue transition-colors w-full text-left">
          {{ $t('nav.realEstate') }}
        </NuxtLink>
        <NuxtLink to="/machinery" active-class="font-semibold text-agora-blue bg-agora-blueLight" class="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-agora-muted hover:bg-agora-blueLight hover:text-agora-blue transition-colors w-full text-left">
          {{ $t('nav.machinery') }}
        </NuxtLink>
        <NuxtLink to="/catalog" active-class="font-semibold text-agora-blue bg-agora-blueLight" class="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-agora-muted hover:bg-agora-blueLight hover:text-agora-blue transition-colors w-full text-left">
          {{ $t('nav.catalog') }}
        </NuxtLink>
      </nav>

      <!-- Language switcher -->
      <div class="mt-auto pt-4 border-t border-agora-border">
        <div class="flex gap-2">
          <button
            v-for="lc in locales"
            :key="lc.code"
            :aria-pressed="lc.code === locale"
            class="text-xs px-2 py-1 rounded transition-colors"
            :class="lc.code === locale ? 'bg-agora-blueLight text-agora-blue font-semibold' : 'text-agora-muted hover:text-agora-blue'"
            @click="setLocale(lc.code)"
          >
            {{ lc.code.toUpperCase() }}
          </button>
        </div>
      </div>
    </aside>

    <!-- Main content -->
    <main class="flex-1 min-h-screen bg-agora-bg py-8 px-8 overflow-y-auto">
      <NuxtPage />
    </main>
  </div>
</template>

<script setup lang="ts">
const { locale, locales, setLocale } = useI18n()
</script>
