<script setup>
import { computed, onMounted } from 'vue'
import { useGameStore } from '../stores/game'
import AIHelpBot from '@/components/AIHelpBot.vue'

const gameStore = useGameStore()

const roundMatchesMoves = computed(
  () =>
    gameStore.roundMoves.length === gameStore.moves.length &&
    gameStore.roundMoves.every((move, index) => {
      const configuredMove = gameStore.moves[index]
      return move.id === configuredMove?.id && move.name === configuredMove?.name
    }),
)

const availableMoves = computed(() =>
  gameStore.isRoundActive && gameStore.isValidConfiguration
    ? gameStore.roundMoves
    : gameStore.moves,
)

const playerMove = computed(() =>
  gameStore.roundMoves.find((move) => move.id === gameStore.playerMoveId),
)

const computerMove = computed(() =>
  gameStore.roundMoves.find((move) => move.id === gameStore.computerMoveId),
)

const canChooseMove = computed(() => gameStore.isValidConfiguration && gameStore.isRoundActive)

onMounted(async () => {
  if (
    !gameStore.result &&
    gameStore.isValidConfiguration &&
    (!gameStore.isRoundActive || !roundMatchesMoves.value)
  ) {
    await gameStore.startRound()
  }
})
</script>

<template>
  <main class="game-main mx-auto w-full grow px-5">
    <header class="game-heading">
      <h1>Choose a move</h1>
      <span>{{ availableMoves.length }} moves</span>
    </header>

    <section
      v-if="gameStore.commitmentHash"
      class="commitment"
      aria-label="Computer commitment hash"
    >
      <span>Commitment</span>
      <code>{{ gameStore.commitmentHash }}</code>
    </section>

    <section aria-label="Available moves">
      <div class="move-grid" role="group" aria-label="Available moves">
        <button
          v-for="move in availableMoves"
          :key="move.id"
          class="move-card"
          :disabled="!canChooseMove"
          @click="gameStore.playMove(move.id)"
        >
          {{ move.name }}
        </button>
      </div>
    </section>

    <section
      v-if="gameStore.result"
      class="result-panel"
      :class="`result-${gameStore.result}`"
      aria-live="polite"
      aria-atomic="true"
    >
      <div class="result-top">
        <h2>
          {{ gameStore.result === 'win' ? 'Win' : gameStore.result === 'lose' ? 'Lose' : 'Draw' }}
        </h2>
        <button
          class="play-again-button"
          :disabled="!gameStore.isValidConfiguration"
          @click="gameStore.startRound()"
        >
          Play again
        </button>
      </div>

      <div class="moves-result">
        <div>
          <span>You</span>
          <strong>{{ playerMove?.name }}</strong>
        </div>
        <span class="versus">vs</span>
        <div>
          <span>Computer</span>
          <strong>{{ computerMove?.name }}</strong>
        </div>
      </div>

      <p v-if="gameStore.isRevealed" class="verification-result">
        <template v-if="gameStore.verificationResult === null">Checking fairness...</template>
        <template v-else-if="gameStore.verificationResult">Fairness verified</template>
        <template v-else>Fairness verification failed</template>
      </p>
    </section>

    <section v-else-if="!gameStore.isValidConfiguration" class="invalid-config" aria-live="polite">
      <p>Choose at least 3 moves and an odd number of moves.</p>
      <RouterLink to="/settings">Open settings</RouterLink>
    </section>

    <AIHelpBot :moves="gameStore.moves" />
  </main>
</template>

<style scoped>
.game-main {
  max-width: 960px;
  padding-top: 36px;
  padding-bottom: 48px;
}

.game-heading {
  margin-bottom: 18px;
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 16px;
}

.game-heading h1 {
  margin: 0;
  color: #f1f1f2;
  font-size: 22px;
  font-weight: 650;
  letter-spacing: -0.02em;
}

.game-heading > span {
  color: #969ba6;
  font-size: 13px;
}

.commitment {
  margin-bottom: 14px;
  padding: 10px 12px;
  display: flex;
  align-items: center;
  gap: 12px;
  border: 1px solid #343740;
  border-radius: 6px;
  background: #191c23;
  color: #969ba6;
  font-size: 12px;
}

.commitment code {
  min-width: 0;
  overflow: hidden;
  color: #c3becf;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.move-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(145px, 1fr));
  gap: 8px;
}

.move-card {
  min-height: 82px;
  padding: 12px;
  border: 1px solid #343740;
  border-radius: 7px;
  background: #22252d;
  color: #f1f1f2;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  transition:
    background 120ms ease,
    border-color 120ms ease;
}

.move-card:not(:disabled):hover {
  border-color: #8175f5;
  background: #2a2e38;
}

.move-card:active:not(:disabled) {
  border-color: #8175f5;
  background: #8175f5;
}

.move-card:disabled {
  opacity: 0.48;
  cursor: default;
}

.result-panel {
  margin-top: 14px;
  margin-bottom: 24px;
  padding: 14px;
  border: 1px solid #343740;
  border-radius: 7px;
  background: #191c23;
}

.result-win {
  border-left: 3px solid #8175f5;
}

.result-lose {
  border-left: 3px solid #343740;
}

.result-draw {
  border-left: 3px solid #969ba6;
}

.result-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.result-top h2 {
  margin: 0;
  color: #f1f1f2;
  font-size: 18px;
  font-weight: 700;
}

.play-again-button {
  min-height: 38px;
  padding: 0 12px;
  border: 1px solid #8175f5;
  border-radius: 6px;
  background: #8175f5;
  color: white;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}

.play-again-button:hover {
  background: #7165df;
}

.play-again-button:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.moves-result {
  margin-top: 12px;
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  gap: 12px;
}

.moves-result div {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.moves-result div:last-child {
  text-align: right;
}

.moves-result span {
  color: #969ba6;
  font-size: 11px;
}

.moves-result strong {
  color: #f1f1f2;
  font-size: 14px;
}

.moves-result .versus {
  color: #777d89;
  text-transform: lowercase;
}

.verification-result {
  margin: 12px 0 0;
  padding-top: 10px;
  border-top: 1px solid #343740;
  color: #969ba6;
  font-size: 12px;
}

.invalid-config {
  margin: 14px 0 24px;
  padding: 12px;
  display: flex;
  justify-content: space-between;
  gap: 12px;
  border: 1px solid #514735;
  border-radius: 6px;
  background: #191c23;
  font-size: 13px;
}

.invalid-config p {
  margin: 0;
  color: #c8bca6;
}

.invalid-config a {
  color: #b9b0ff;
  white-space: nowrap;
}

@media (max-width: 520px) {
  .game-main {
    padding: 28px 16px 36px;
  }

  .commitment {
    align-items: flex-start;
    flex-direction: column;
    gap: 5px;
  }

  .commitment code {
    width: 100%;
  }

  .move-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .move-card {
    min-height: 72px;
  }

  .invalid-config {
    align-items: flex-start;
    flex-direction: column;
  }
}
</style>
