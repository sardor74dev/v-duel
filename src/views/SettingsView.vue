<script setup>
import { ref } from 'vue'
import { useGameStore } from '../stores/game'
import draggableComponent from 'vuedraggable'

const gameStore = useGameStore()
const newMoveName = ref('')
const errorMessage = ref('')

function handleAddMove() {
    try {
        gameStore.addMove(newMoveName.value)
        newMoveName.value = ''
        errorMessage = ''
    } catch (error) {
        errorMessage.value = error.message
    }
}

function handleRemoveMove(id) {
    try {
        gameStore.removeMove(id)
        errorMessage.value = ''
    } catch (error) {
        errorMessage.value = error.message
    }
}

function handleRenameMove(id, name) {
    try {
        gameStore.renameMove(id, name)
        errorMessage.value = ''
    } catch (error) {
        errorMessage.value = error.message
    }
}
</script>

<template>
    <main>
        <h1>Game Settings</h1>
        <h2>Moves configuration</h2>
        <p>Current moves: {{ gameStore.moves.length }}</p>
        <p v-if="!gameStore.isValidConfiguration">
            Configuration must contain an odd number of moves (minimum 3).
        </p>
        <draggable-component
            v-model="gameStore.moves"
            item-key="id"
            handle=".drag-handle"
            animation="200"
        >
            <template #item="{ element, index }">
                <div>
                    <span class="drag-handle">☰</span>
                    <span>{{ index + 1 }}.</span>
                    <input
                        :value="element.name"
                        @change="handleRenameMove(
                            element.id,
                            $event.target.value
                        )"
                    />
                    <button
                        :disabled="gameStore.moves.length <= 3"
                        @click="handleRemoveMove(element.id)"
                    >
                        Remove
                    </button>
                </div>
            </template>
        </draggable-component>
        <hr />
        <h3>Add new move</h3>
        <form @submit.prevent="handleAddMove">
            <input
                v-model="newMoveName"
                placeholder="Enter move name (optional)"
            />

            <button type="submit">
                Add move
            </button>
        </form>
        <p v-if="errorMessage">
            {{ errorMessage }}
        </p>
        <p>
            Leave the name empty to generate a random one.
        </p>
    </main>
</template>