<script setup>
import { onMounted } from 'vue';
import { useGameStore } from '../stores/game'

const gameStore = useGameStore()

onMounted(() => {
    gameStore.startRound()
})
</script>

<template>
    <main>
        <h1>RPS Arena</h1>
        <p>Choose your move!</p>
        <div>
            <button
                v-for="move in gameStore.moves"
                :key="move.id"
                @click="gameStore.playMove(move.id)"
            >
                {{ move.name }}
            </button>
        </div>
        <div v-if="gameStore.result">
            <h2>Result: {{ gameStore.result }}</h2>
            <p>
                Your move:
                {{ gameStore.roundMoves.find(
                    move => move.id === gameStore.playerMoveId
                )?.name }}
            </p>
            <p>
                Computer:
                {{ gameStore.roundMoves.find(
                    move => move.id === gameStore.computerMoveId
                )?.name }}
            </p>
            <button @click="gameStore.startRound()">
                Play again
            </button>
        </div>
    </main>
</template>