<script setup>
import { RouterLink, RouterView } from 'vue-router'
</script>

<template>
    <div>
        <nav>
            <RouterLink to="/">Game</RouterLink> |
            <RouterLink to="/settings">Settings</RouterLink>
        </nav>
        <RouterView />
    </div>
</template>