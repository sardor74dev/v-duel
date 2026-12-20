<script setup>
import { useGameStore } from '../stores/game'

const gameStore = useGameStore()
</script>

<template>
    <main>
        <h1>Game Settings</h1>
        <p>Manage your moves here.</p>
        <ul>
            <li
                v-for="move in gameStore.moves"
                :key="move.id"
            >
                {{ move.name }}
            </li>
        </ul>
    </main>
</template>