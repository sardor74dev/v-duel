<script setup>
import { computed, onMounted, ref } from 'vue'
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
  gameStore.isRoundActive ? gameStore.roundMoves : gameStore.moves,
)

const playerMove = computed(() =>
  gameStore.roundMoves.find((move) => move.id === gameStore.playerMoveId),
)

const computerMove = computed(() =>
  gameStore.roundMoves.find((move) => move.id === gameStore.computerMoveId),
)

const canChooseMove = computed(() => gameStore.isValidConfiguration && gameStore.isRoundActive)

const verificationData = computed(() => ({
  algorithm: 'HMAC-SHA256',
  version: 1,
  commitmentHash: gameStore.commitmentHash,
  computerMoveId: gameStore.computerMoveId,
  secretKey: gameStore.secretKey,
  nonce: gameStore.nonce,
  moveIds: gameStore.roundMoveIds,
}))

const revealedVerificationFields = computed(() => [
  { label: 'Computer Move ID', value: gameStore.computerMoveId },
  { label: 'Secret Key', value: gameStore.secretKey },
  { label: 'Move IDs', value: gameStore.roundMoveIds },
  { label: 'Original Commitment Hash', value: gameStore.commitmentHash },
])

const copyFeedback = ref('')

async function copyValue(label, value) {
  try {
    await navigator.clipboard.writeText(value)
    copyFeedback.value = `${label} copied.`
  } catch {
    copyFeedback.value = `Could not copy ${label.toLowerCase()}. Check clipboard permissions and try again.`
  }
}

function copyVerificationData() {
  return copyValue('Verification data', JSON.stringify(verificationData.value, null, 2))
}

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
      class="verification-data"
      aria-label="Verification data"
    >
      <div class="verification-heading">
        <div>
          <h2>Verification data</h2>
          <p>Computer committed to its move before you chose.</p>
        </div>
        <button
          class="copy-button"
          type="button"
          @click="copyValue('Commitment hash', gameStore.commitmentHash)"
        >
          Copy hash
        </button>
      </div>

      <div class="verification-row commitment-row">
        <span>Commitment Hash</span>
        <code>{{ gameStore.commitmentHash }}</code>
      </div>

      <template v-if="gameStore.isRevealed">
        <div class="verification-fields">
          <div
            v-for="field in revealedVerificationFields"
            :key="field.label"
            class="verification-row"
          >
            <span>{{ field.label }}</span>
            <code>
              <template v-if="Array.isArray(field.value)">
                <template v-for="(moveId, index) in field.value" :key="`${moveId}-${index}`">
                  <span v-if="index > 0">, </span>{{ moveId }}
                </template>
              </template>
              <template v-else>{{ field.value }}</template>
            </code>
            <button
              class="copy-button"
              type="button"
              @click="
                copyValue(
                  field.label,
                  Array.isArray(field.value) ? field.value.join(', ') : field.value,
                )
              "
            >
              Copy
            </button>
          </div>
        </div>

        <button class="copy-json-button" type="button" @click="copyVerificationData">
          Copy verification JSON
        </button>

        <details class="independent-verification">
          <summary>How to verify independently</summary>
          <p>
            Use the copied JSON and the revealed Secret Key (hex-decoded as key bytes) to calculate
            an HMAC-SHA256 over this exact message:
          </p>
          <pre><code>JSON.stringify({
  version: 1,
  moveId: computerMoveId,
  moveIds,
  nonce
})</code></pre>
          <p>
            The calculated HMAC must match the Original Commitment Hash. This proves the revealed
            data matches the commitment published before you made a move; it does not prove that the
            computer selected its move randomly.
          </p>
        </details>
      </template>

      <p v-if="copyFeedback" class="copy-feedback" role="status" aria-live="polite">
        {{ copyFeedback }}
      </p>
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

      <div class="moves-result sm:max-w-[25%]">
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
        <template v-else-if="gameStore.verificationResult">Verification passed</template>
        <template v-else>Verification failed</template>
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

.verification-data {
  margin-bottom: 14px;
  padding: 14px;
  border: 1px solid #343740;
  border-radius: 6px;
  background: #191c23;
}

.verification-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.verification-heading h2 {
  margin: 0;
  color: #f1f1f2;
  font-size: 15px;
  font-weight: 650;
}

.verification-heading p,
.verification-row > span {
  color: #969ba6;
  font-size: 12px;
}

.verification-heading p {
  margin: 4px 0 0;
}

.verification-row {
  min-width: 0;
  padding: 10px 0;
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: center;
  gap: 6px 12px;
  border-top: 1px solid #343740;
}

.commitment-row {
  margin-top: 12px;
}

.verification-row > span {
  grid-column: 1;
}

.verification-row code {
  min-width: 0;
  grid-column: 1;
  overflow-wrap: anywhere;
  color: #c3becf;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 12px;
}

.verification-row .copy-button {
  grid-column: 2;
  grid-row: 1 / span 2;
}

.copy-button,
.copy-json-button {
  min-height: 32px;
  padding: 0 10px;
  border: 1px solid #454956;
  border-radius: 5px;
  background: #22252d;
  color: #d3d5dc;
  font-size: 12px;
  cursor: pointer;
}

.copy-button:hover,
.copy-json-button:hover {
  border-color: #8175f5;
  color: #f1f1f2;
}

.copy-json-button {
  margin-top: 10px;
}

.independent-verification {
  margin-top: 14px;
  padding-top: 12px;
  border-top: 1px solid #343740;
  color: #c3c6ce;
  font-size: 12px;
  line-height: 1.55;
}

.independent-verification summary {
  color: #b9b0ff;
  cursor: pointer;
  font-weight: 600;
}

.independent-verification p {
  margin: 10px 0;
}

.independent-verification pre {
  margin: 0;
  padding: 10px;
  overflow-x: auto;
  border: 1px solid #343740;
  border-radius: 5px;
  background: #14161c;
  color: #c3becf;
  font-size: 12px;
}

.copy-feedback {
  margin: 10px 0 0;
  color: #b9b0ff;
  font-size: 12px;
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
  border-left: 3px solid green;
}

.result-lose {
  border-left: 3px solid red;
}

.result-draw {
  border-left: 3px solid yellow;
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
