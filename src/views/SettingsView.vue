<script setup>
import { computed, ref } from 'vue'
import { useGameStore } from '../stores/game'
import draggableComponent from 'vuedraggable'

const gameStore = useGameStore()
const newMoveName = ref('')
const errorMessage = ref('')
const isOddCount = computed(() => gameStore.moves.length % 2 === 1)

function handleAddMove() {
  try {
    gameStore.addMove(newMoveName.value)
    newMoveName.value = ''
    errorMessage.value = ''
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

function handleRenameMove(id, name, event) {
  try {
    gameStore.renameMove(id, name)
    errorMessage.value = ''
  } catch (error) {
    errorMessage.value = error.message
    event.target.value = gameStore.moves.find((move) => move.id === id)?.name ?? ''
  }
}
</script>

<template>
  <main class="settings-main mx-auto w-full grow px-5">
    <header class="settings-heading">
      <h1>Moves</h1>
      <span>{{ gameStore.moves.length }} moves</span>
    </header>

    <div v-if="!gameStore.isValidConfiguration" class="configuration-warning" role="status">
      Use at least 3 moves and an odd number of moves. You have {{ gameStore.moves.length }}.
    </div>
    <div v-else-if="!isOddCount" class="configuration-warning" role="status">
      Move count must be odd.
    </div>

    <draggable-component
      v-model="gameStore.moves"
      item-key="id"
      handle=".drag-handle"
      animation="120"
      class="settings-list"
      aria-label="Move list"
    >
      <template #item="{ element, index }">
        <div class="move-row">
          <button
            class="drag-handle"
            type="button"
            title="Drag to reorder"
            aria-label="Drag to reorder"
          >
            ::
          </button>
          <span class="row-index">{{ index + 1 }}</span>
          <label class="sr-only" :for="`move-${element.id}`">Move {{ index + 1 }} name</label>
          <input
            :id="`move-${element.id}`"
            class="move-input"
            :value="element.name"
            :aria-describedby="errorMessage ? 'settings-error' : undefined"
            @change="handleRenameMove(element.id, $event.target.value, $event)"
          />
          <button
            class="remove-button"
            type="button"
            :disabled="gameStore.moves.length <= 3"
            :title="
              gameStore.moves.length <= 3
                ? 'At least 3 moves are required'
                : `Remove ${element.name}`
            "
            @click="handleRemoveMove(element.id)"
          >
            Remove
          </button>
        </div>
      </template>
    </draggable-component>

    <p v-if="errorMessage" id="settings-error" class="error-message" role="alert">
      {{ errorMessage }}
    </p>

    <form class="add-move-section" @submit.prevent="handleAddMove">
      <label for="new-move-name">Add move</label>
      <input
        id="new-move-name"
        v-model="newMoveName"
        class="new-move-input"
        placeholder="Name (optional)"
        maxlength="32"
      />
      <button class="add-button" type="submit">Add</button>
    </form>
  </main>
</template>

<style scoped>
.settings-main {
  max-width: 760px;
  padding-top: 36px;
  padding-bottom: 48px;
}

.settings-heading {
  margin-bottom: 18px;
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 16px;
}

.settings-heading h1 {
  margin: 0;
  color: #f1f1f2;
  font-size: 22px;
  font-weight: 650;
  letter-spacing: -0.02em;
}

.settings-heading > span {
  color: #969ba6;
  font-size: 13px;
}

.configuration-warning {
  margin-bottom: 10px;
  padding: 10px 12px;
  border: 1px solid #514735;
  border-radius: 6px;
  background: #191c23;
  color: #c8bca6;
  font-size: 12px;
  line-height: 1.5;
}

.settings-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.move-row {
  min-width: 0;
  min-height: 52px;
  padding: 6px;
  display: grid;
  grid-template-columns: 32px 24px minmax(0, 1fr) auto;
  align-items: center;
  gap: 6px;
  border: 1px solid #343740;
  border-radius: 6px;
  background: #191c23;
}

.drag-handle {
  width: 32px;
  height: 36px;
  border: 0;
  border-radius: 4px;
  background: transparent;
  color: #777d89;
  font-size: 14px;
  letter-spacing: -2px;
  cursor: grab;
}

.drag-handle:hover {
  background: #22252d;
  color: #b5b7bf;
}

.row-index {
  color: #777d89;
  font-size: 12px;
  text-align: center;
}

.move-input,
.new-move-input {
  min-width: 0;
  height: 38px;
  padding: 0 10px;
  border: 1px solid transparent;
  border-radius: 5px;
  background: transparent;
  color: #f1f1f2;
  font-size: 13px;
}

.move-input:hover {
  border-color: #343740;
}

.move-input:focus,
.new-move-input:focus {
  border-color: #8175f5;
  background: #111318;
  outline: none;
}

.remove-button {
  min-height: 36px;
  padding: 0 10px;
  border: 1px solid #343740;
  border-radius: 5px;
  background: #22252d;
  color: #c7c8ce;
  font-size: 12px;
  cursor: pointer;
}

.remove-button:not(:disabled):hover {
  border-color: #785666;
  color: #efb4ce;
}

.remove-button:disabled {
  opacity: 0.38;
  cursor: not-allowed;
}

.error-message {
  margin: 8px 0 0;
  color: #e8a9b8;
  font-size: 12px;
}

.add-move-section {
  margin-top: 14px;
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: center;
  gap: 8px;
}

.add-move-section label {
  color: #969ba6;
  font-size: 13px;
}

.new-move-input {
  width: 100%;
  border-color: #343740;
  background: #191c23;
}

.new-move-input::placeholder {
  color: #777d89;
}

.add-button {
  min-height: 38px;
  padding: 0 12px;
  border: 1px solid #8175f5;
  border-radius: 5px;
  background: #8175f5;
  color: white;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
}

.add-button:hover {
  background: #7165df;
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

@media (max-width: 520px) {
  .settings-main {
    padding: 28px 16px 36px;
  }

  .move-row {
    grid-template-columns: 30px 20px minmax(0, 1fr) auto;
  }

  .remove-button {
    width: 64px;
  }

  .add-move-section {
    grid-template-columns: 1fr auto;
  }

  .add-move-section label {
    grid-column: 1 / -1;
  }
}
</style>
