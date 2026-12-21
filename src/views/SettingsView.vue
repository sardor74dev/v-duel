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
  <main class="settings-main mx-auto w-full grow px-6">
    <header class="settings-heading">
      <div class="eyebrow">
        <span class="eyebrow-dot"></span>
        MAKE IT YOURS
      </div>
      <div class="settings-heading-row">
        <div>
          <h1>Shape the arena<span>.</span></h1>
          <p>Build a move set that feels like yours. Drag to change the order.</p>
        </div>
        <div class="move-count">
          <span class="count-number">{{ gameStore.moves.length }}</span>
          <span>moves<br />configured</span>
        </div>
      </div>
    </header>

    <section class="settings-section" aria-labelledby="moves-title">
      <div class="section-header">
        <div>
          <h2 id="moves-title">Your moves</h2>
          <p>Hold the handle to reorder. Select a name to edit it.</p>
        </div>
        <span class="count-label">{{ gameStore.moves.length }} TOTAL</span>
      </div>

      <div v-if="!gameStore.isValidConfiguration" class="configuration-warning" role="status">
        <span class="warning-symbol" aria-hidden="true">!</span>
        <p>
          <strong>One more step to a fair match.</strong>
          Keep an odd number of moves (3 minimum). That way, each move defeats exactly half of the
          others. You have {{ gameStore.moves.length }} right now.
        </p>
      </div>
      <div v-else-if="!isOddCount" class="configuration-warning" role="status">
        <span class="warning-symbol" aria-hidden="true">!</span>
        <p>Move count must be odd to keep the game fair.</p>
      </div>

      <draggable-component
        v-model="gameStore.moves"
        item-key="id"
        handle=".drag-handle"
        animation="180"
        class="settings-list"
        aria-label="Your move list"
      >
        <template #item="{ element, index }">
          <div class="move-row">
            <span class="drag-handle" aria-hidden="true" title="Drag to reorder">⠿</span>
            <span class="row-index">{{ String(index + 1).padStart(2, '0') }}</span>
            <label class="sr-only" :for="`move-${element.id}`"> Move {{ index + 1 }} name </label>
            <input
              :id="`move-${element.id}`"
              class="move-input"
              :value="element.name"
              :aria-describedby="errorMessage ? 'settings-error' : undefined"
              @change="handleRenameMove(element.id, $event.target.value, $event)"
            />
            <button
              class="remove-button"
              :disabled="gameStore.moves.length <= 3"
              :title="
                gameStore.moves.length <= 3
                  ? 'At least 3 moves are required'
                  : `Remove ${element.name}`
              "
              @click="handleRemoveMove(element.id)"
            >
              <span aria-hidden="true">−</span>
              <span class="remove-label">Remove</span>
            </button>
          </div>
        </template>
      </draggable-component>

      <p v-if="errorMessage" id="settings-error" class="error-message" role="alert">
        <span aria-hidden="true">!</span>
        {{ errorMessage }}
      </p>

      <div class="add-move-section">
        <div class="add-copy">
          <h3>Add a move</h3>
          <p>Leave the name empty and we’ll dream one up for you.</p>
        </div>
        <form class="add-form" @submit.prevent="handleAddMove">
          <label class="sr-only" for="new-move-name">New move name (optional)</label>
          <input
            id="new-move-name"
            v-model="newMoveName"
            class="new-move-input"
            placeholder="Name your move"
            maxlength="32"
          />
          <button class="add-button" type="submit">
            <span aria-hidden="true">+</span> Add move
          </button>
        </form>
      </div>
    </section>

    <p class="settings-footnote">
      <span aria-hidden="true">✦</span>
      A balanced arena needs an odd number of moves — 3, 5, 7 and beyond.
    </p>
  </main>
</template>

<style scoped>
.settings-main {
  max-width: 860px;
  padding-top: 57px;
  padding-bottom: 30px;
}

.settings-heading {
  margin-bottom: 31px;
}

.eyebrow {
  margin-bottom: 17px;
  display: flex;
  align-items: center;
  gap: 9px;
  color: #a7a9b5;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.14em;
}

.eyebrow-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #49c6e5;
}

.settings-heading-row {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 20px;
}

h1 {
  margin: 0;
  color: #f4f4f7;
  font-size: clamp(32px, 5vw, 44px);
  font-weight: 650;
  letter-spacing: -0.055em;
  line-height: 1.1;
}

h1 span {
  color: #8175f5;
}

.settings-heading p {
  margin: 12px 0 0;
  color: #969ba6;
  font-size: 13px;
}

.move-count {
  flex: none;
  padding: 8px 13px 8px 9px;
  display: flex;
  align-items: center;
  gap: 10px;
  border: 1px solid #343740;
  border-radius: 9px;
  color: #969ba6;
  font-size: 10px;
  line-height: 1.35;
}

.count-number {
  width: 32px;
  height: 32px;
  display: grid;
  place-items: center;
  border-radius: 7px;
  background: #292638;
  color: #c3bcff;
  font-size: 14px;
  font-weight: 700;
}

.settings-section {
  padding: 22px;
  border: 1px solid #343740;
  border-radius: 14px;
  background: #191c23;
}

.section-header {
  margin: 0 1px 17px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.section-header h2,
.add-copy h3 {
  margin: 0;
  color: #edecf2;
  font-size: 15px;
  font-weight: 650;
  letter-spacing: -0.02em;
}

.section-header p,
.add-copy p {
  margin: 5px 0 0;
  color: #858895;
  font-size: 11px;
  line-height: 1.5;
}

.count-label {
  color: #777b89;
  font-size: 9px;
  font-weight: 650;
  letter-spacing: 0.12em;
  white-space: nowrap;
}

.configuration-warning {
  margin-bottom: 13px;
  padding: 11px 13px;
  display: flex;
  align-items: flex-start;
  gap: 10px;
  border: 1px solid #514735;
  border-radius: 8px;
  background: #29251f;
}

.warning-symbol {
  width: 18px;
  height: 18px;
  flex: none;
  display: grid;
  place-items: center;
  border: 1px solid rgb(232 177 105 / 38%);
  border-radius: 50%;
  color: #e5b772;
  font-size: 11px;
  font-weight: 700;
}

.configuration-warning p {
  margin: 0;
  color: #bdad91;
  font-size: 11px;
  line-height: 1.55;
}

.configuration-warning strong {
  margin-right: 4px;
  color: #e2c28e;
  font-weight: 650;
}

.settings-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.move-row {
  min-width: 0;
  min-height: 58px;
  padding: 8px 11px;
  display: grid;
  grid-template-columns: 26px 30px minmax(0, 1fr) auto;
  align-items: center;
  gap: 8px;
  border: 1px solid #343740;
  border-radius: 8px;
  background: #22252d;
  transition:
    border-color 150ms ease,
    background 150ms ease;
}

.move-row:hover {
  border-color: #494d58;
  background: #2a2e38;
}

.drag-handle {
  width: 26px;
  height: 32px;
  display: grid;
  place-items: center;
  border-radius: 5px;
  color: #747887;
  font-size: 21px;
  cursor: grab;
  user-select: none;
}

.drag-handle:hover {
  background: #2a2e38;
  color: #b6b8c2;
}

.drag-handle:active {
  cursor: grabbing;
}

.row-index {
  color: #6f7380;
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.04em;
}

.move-input,
.new-move-input {
  width: 100%;
  min-width: 0;
  height: 38px;
  padding: 0 11px;
  border: 1px solid transparent;
  border-radius: 6px;
  background: transparent;
  color: #e7e7ed;
  font-size: 12px;
  transition:
    border-color 150ms ease,
    background 150ms ease;
}

.move-input:hover {
  border-color: #494d58;
}

.move-input:focus,
.new-move-input:focus {
  border-color: #8175f5;
  background: #191c23;
  outline: none;
}

.remove-button {
  min-width: 82px;
  min-height: 36px;
  padding: 0 9px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  border: 1px solid #51404a;
  border-radius: 6px;
  background: #292329;
  color: #d997b5;
  font-size: 10px;
  cursor: pointer;
  transition:
    border-color 150ms ease,
    background 150ms ease,
    color 150ms ease;
}

.remove-button:not(:disabled):hover {
  border-color: #785666;
  background: #32262e;
  color: #efb4ce;
}

.remove-button > span:first-child {
  font-size: 15px;
  line-height: 0.7;
}

.remove-button:disabled {
  border-color: #343740;
  background: #191c23;
  color: #5e616d;
  cursor: not-allowed;
}

.error-message {
  margin: 11px 0 0;
  display: flex;
  align-items: center;
  gap: 7px;
  color: #e8a9b8;
  font-size: 11px;
}

.error-message span {
  width: 16px;
  height: 16px;
  display: grid;
  place-items: center;
  border: 1px solid rgb(232 169 184 / 45%);
  border-radius: 50%;
  font-size: 10px;
  font-weight: 700;
}

.add-move-section {
  margin-top: 20px;
  padding-top: 18px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  border-top: 1px solid rgb(255 255 255 / 7%);
}

.add-copy h3 {
  font-size: 12px;
}

.add-copy p {
  max-width: 255px;
  font-size: 10px;
}

.add-form {
  display: flex;
  gap: 8px;
}

.new-move-input {
  width: 190px;
  height: 40px;
  border-color: #343740;
  background: #14161c;
  font-size: 11px;
}

.new-move-input::placeholder {
  color: #6e7280;
}

.add-button {
  min-height: 40px;
  padding: 0 13px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  border: 1px solid #8175f5;
  border-radius: 7px;
  background: #8175f5;
  color: white;
  font-size: 11px;
  font-weight: 600;
  white-space: nowrap;
  cursor: pointer;
  transition:
    background 150ms ease,
    transform 150ms ease;
}

.add-button:hover {
  transform: translateY(-1px);
  background: #7165df;
}

.add-button span {
  font-size: 16px;
  font-weight: 400;
}

.settings-footnote {
  margin: 17px 2px 0;
  color: #777b89;
  font-size: 10px;
  text-align: center;
}

.settings-footnote span {
  margin-right: 5px;
  color: #9287ef;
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

@media (max-width: 680px) {
  .settings-main {
    padding-top: 43px;
  }

  .add-move-section {
    align-items: flex-start;
    flex-direction: column;
    gap: 13px;
  }

  .add-form {
    width: 100%;
  }

  .new-move-input {
    flex: 1;
    width: auto;
  }
}

@media (max-width: 520px) {
  .settings-main {
    padding: 34px 16px 25px;
  }

  .settings-heading {
    margin-bottom: 23px;
  }

  .settings-heading-row {
    align-items: flex-start;
    gap: 8px;
  }

  h1 {
    max-width: 250px;
    font-size: 33px;
  }

  .settings-heading p {
    max-width: 235px;
    font-size: 12px;
    line-height: 1.5;
  }

  .move-count {
    gap: 7px;
    padding: 6px 8px 6px 6px;
    font-size: 9px;
  }

  .count-number {
    width: 29px;
    height: 29px;
  }

  .settings-section {
    padding: 15px 12px;
  }

  .section-header {
    align-items: flex-start;
  }

  .section-header h2 {
    font-size: 14px;
  }

  .section-header p {
    max-width: 220px;
    font-size: 10px;
  }

  .count-label {
    margin-top: 3px;
    font-size: 8px;
  }

  .move-row {
    grid-template-columns: 23px 24px minmax(0, 1fr) 36px;
    gap: 5px;
    padding: 7px;
  }

  .drag-handle {
    width: 23px;
  }

  .remove-button {
    min-width: 34px;
    width: 34px;
    padding: 0;
  }

  .remove-label {
    display: none;
  }

  .remove-button > span:first-child {
    font-size: 18px;
  }

  .add-form {
    gap: 6px;
  }

  .add-button {
    padding: 0 10px;
  }

  .settings-footnote {
    line-height: 1.5;
  }
}
</style>
