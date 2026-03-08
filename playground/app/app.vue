<template>
  <div class="flex min-h-screen font-sans">
    <!-- Sidebar -->
    <aside class="sidebar sticky top-0 h-screen">
      <!-- Logo -->
      <div class="sidebar-logo">
        <span>♻</span>
        <span>CO2 Impact</span>
      </div>

      <!-- Nav -->
      <nav class="sidebar-nav">
        <NuxtLink to="/" exact-active-class="sidebar-link-active" class="sidebar-link">
          {{ $t('nav.home') }}
        </NuxtLink>
        <NuxtLink to="/vehicle" active-class="sidebar-link-active" class="sidebar-link">
          {{ $t('nav.vehicle') }}
        </NuxtLink>
        <NuxtLink to="/item" active-class="sidebar-link-active" class="sidebar-link">
          {{ $t('nav.item') }}
        </NuxtLink>
        <NuxtLink to="/real-estate" active-class="sidebar-link-active" class="sidebar-link">
          {{ $t('nav.realEstate') }}
        </NuxtLink>
        <NuxtLink to="/machinery" active-class="sidebar-link-active" class="sidebar-link">
          {{ $t('nav.machinery') }}
        </NuxtLink>
        <NuxtLink to="/catalog" active-class="sidebar-link-active" class="sidebar-link">
          {{ $t('nav.catalog') }}
        </NuxtLink>
      </nav>

      <!-- Language switcher -->
      <div class="sidebar-footer">
        <div class="flex gap-2">
          <button
            v-for="locale in availableLocales"
            :key="locale.code"
            class="text-xs px-2 py-1 rounded transition-colors"
            :class="locale.code === currentLocale ? 'bg-agora-blueLight text-agora-blue font-semibold' : 'text-agora-muted hover:text-agora-blue'"
            @click="setLocale(locale.code)"
          >
            {{ locale.code.toUpperCase() }}
          </button>
        </div>
      </div>
    </aside>

    <!-- Main content -->
    <main class="app-content">
      <NuxtPage />
    </main>
  </div>
</template>

<script setup lang="ts">
const { locale, locales, setLocale } = useI18n()
const currentLocale = computed(() => locale.value)
const availableLocales = computed(() => locales.value)
</script>
