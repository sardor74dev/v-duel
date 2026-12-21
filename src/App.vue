<script setup>
import { RouterLink, RouterView } from 'vue-router'
</script>

<template>
  <div class="app-shell min-h-screen">
    <header class="site-header">
      <div class="site-header-inner">
        <RouterLink to="/" class="brand" aria-label="RPS Arena home">
          <span class="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 32 32" fill="none">
              <path d="M16 3.5 27 9.75v12.5L16 28.5 5 22.25V9.75L16 3.5Z" />
              <path d="m11 18 3.25-7 2.5 5 2-3 3.25 6" />
            </svg>
          </span>
          <span>RPS <span class="brand-light">ARENA</span></span>
        </RouterLink>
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
    <footer class="site-footer">
      <span>RPS ARENA</span>
      <span>Make your move.</span>
    </footer>
  </div>
</template>
