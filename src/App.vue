<script setup>
import { RouterLink, RouterView } from 'vue-router'
</script>

<template>
  <div class="app-shell min-h-screen">
    <header class="site-header">
      <div class="site-header-inner">
        <RouterLink to="/" class="brand" aria-label="v-duel home">v-duel</RouterLink>
        <nav class="main-nav" aria-label="Main navigation">
          <RouterLink to="/" class="nav-link" exact-active-class="nav-link-active">
            Game
          </RouterLink>
          <RouterLink to="/settings" class="nav-link" active-class="nav-link-active">
            Settings
          </RouterLink>
        </nav>
      </div>
    </header>
    <RouterView />
  </div>
</template>
