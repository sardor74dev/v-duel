<script setup>
import { computed, onMounted, ref } from 'vue'
import { useGameStore } from '../stores/game'
import AIHelpBot from '@/components/AIHelpBot.vue'

const gameStore = useGameStore()
const moveSymbols = ['◈', '✦', '⬡', '⌁', '✧', '◉', '⌘']
const moveAccents = ['#9b8cff', '#59c9e6', '#e7a974', '#71c9a7', '#dd8fb5', '#8eb8f0', '#d2bc75']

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
const resultLabel = computed(() => {
  if (gameStore.result === 'win') return 'WIN'
  if (gameStore.result === 'lose') return 'LOSE'
  if (gameStore.result === 'draw') return 'DRAW'
  return ''
})

function symbolForMove(move) {
  const index = gameStore.roundMoves.findIndex((item) => item.id === move?.id)
  return moveSymbols[index % moveSymbols.length] || '◈'
}

const verificationLoading = ref(false)
const verificationError = ref('')

async function verifyRound() {
    verificationLoading.value = true
    verificationError.value = ''
    try {
        await gameStore.verifyRound()
    } catch (error) {
        verificationError.value = error.message
    } finally {
        verificationLoading.value = false
    }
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
  <main class="game-main mx-auto w-full grow px-6">
    <section class="game-heading">
      <div class="eyebrow">
        <span class="eyebrow-dot"></span>
        THE ARENA IS YOURS
      </div>
      <div class="heading-row">
        <div>
          <h1>Choose your move<span class="heading-period">.</span></h1>
          <p class="heading-copy">Read the room. Trust your instinct. Beat the computer.</p>
        </div>
        <div class="move-count" aria-live="polite">
          <span class="count-number">{{ availableMoves.length }}</span>
          <span>moves<br />in play</span>
        </div>
      </div>
    </section>
    <section
      v-if="gameStore.commitmentHash"
      class="commitment-panel"
      aria-label="Computer commitment"
    >
      <div class="commitment-heading">
        <span>COMPUTER COMMITMENT</span>
        <span class="commitment-status">
          {{ gameStore.isRevealed ? 'REVEALED' : 'SEALED' }}
        </span>
      </div>
      <p class="commitment-description">
        The computer has committed to its move. Its secret will be revealed
        after your choice.
      </p>
      <code class="commitment-hash">
        {{ gameStore.commitmentHash }}
      </code>
    </section>
    <section class="arena-board" aria-label="Choose a move">
      <div class="board-topline">
        <span>YOUR NEXT MOVE</span>
        <span v-if="canChooseMove" class="turn-indicator"> <span></span> YOUR TURN </span>
        <span v-else-if="gameStore.result" class="turn-indicator turn-complete">
          ROUND COMPLETE
        </span>
      </div>
      <div class="move-grid" role="group" aria-label="Available moves">
        <button
          v-for="(move, index) in availableMoves"
          :key="move.id"
          class="move-card"
          :class="{ 'move-card-disabled': !canChooseMove }"
          :style="{ '--move-accent': moveAccents[index % moveAccents.length] }"
          :disabled="!canChooseMove"
          @click="gameStore.playMove(move.id)"
        >
          <span class="move-symbol" aria-hidden="true">
            {{ moveSymbols[index % moveSymbols.length] }}
          </span>
          <span class="move-name">{{ move.name }}</span>
          <span class="move-index">{{ String(index + 1).padStart(2, '0') }}</span>
        </button>
      </div>
      <div
        v-if="gameStore.result"
        class="result-panel"
        :class="`result-${gameStore.result}`"
        aria-live="polite"
        aria-atomic="true"
      >
        <div class="result-heading">
          <div class="result-kicker">THE ROUND</div>
          <h2>{{ resultLabel }}<span>.</span></h2>
          <p>
            {{
              gameStore.result === 'win'
                ? 'Well played. The arena is yours.'
                : gameStore.result === 'lose'
                  ? 'The computer takes this one. Run it back?'
                  : 'A perfect match. Ready for another?'
            }}
          </p>
        </div>
        <div class="versus-row">
          <div class="versus-player">
            <span class="versus-label">YOU</span>
            <span class="versus-symbol" aria-hidden="true">{{ symbolForMove(playerMove) }}</span>
            <strong>{{ playerMove?.name }}</strong>
          </div>
          <span class="versus-divider" aria-hidden="true">VS</span>
          <div class="versus-player">
            <span class="versus-label">COMPUTER</span>
            <span class="versus-symbol computer-symbol" aria-hidden="true">{{
              symbolForMove(computerMove)
            }}</span>
            <strong>{{ computerMove?.name }}</strong>
          </div>
        </div>
        <div v-if="gameStore.isRevealed" class="verification-panel">
        <div class="verification-heading">
          <span>FAIR PLAY PROOF</span>
          <span>REVEALED</span>
        </div>
        <div class="verification-data">
          <div class="verification-field">
            <span>COMPUTER MOVE ID</span>
            <code>{{ gameStore.computerMoveId }}</code>
          </div>
          <div class="verification-field">
            <span>SECRET KEY</span>
            <code>{{ gameStore.secretKey }}</code>
          </div>
          <div class="verification-field">
            <span>NONCE</span>
            <code>{{ gameStore.nonce }}</code>
          </div>
        </div>
        <button
          class="verify-button"
          :disabled="verificationLoading"
          @click="verifyRound"
        >
          {{ verificationLoading ? 'Verifying...' : 'Verify fairness' }}
        </button>
        <div
          v-if="gameStore.verificationResult !== null"
          class="verification-result"
          :class="gameStore.verificationResult ? 'verification-success' : 'verification-failed'"
          aria-live="polite"
        >
          {{
            gameStore.verificationResult
              ? '✓ Verification successful. The commitment is valid.'
              : '✕ Verification failed. The commitment does not match.'
          }}
        </div>
        <p v-if="verificationError" class="verification-error">
          {{ verificationError }}
        </p>
        </div>
        <button
          class="play-again-button"
          :disabled="!gameStore.isValidConfiguration"
          :title="
            !gameStore.isValidConfiguration
              ? 'Fix your move configuration in Settings first'
              : undefined
          "
          @click="gameStore.startRound()"
        >
          Play again
        </button>
      </div>
      <div v-else class="ready-state" aria-live="polite">
        <span class="ready-icon" aria-hidden="true">↗</span>
        <div>
          <strong>
            {{
              gameStore.isValidConfiguration
                ? 'Waiting on you'
                : 'The arena needs an odd number of moves'
            }}
          </strong>
          <p v-if="gameStore.isValidConfiguration">Pick a move above to start the round.</p>
          <p v-else>Add or remove a move in Settings so each move can beat half of the others.</p>
        </div>
        <RouterLink v-if="!gameStore.isValidConfiguration" to="/settings" class="settings-shortcut">
          Fix setup <span aria-hidden="true">→</span>
        </RouterLink>
      </div>
    </section>
    <AIHelpBot :moves="gameStore.moves" />
    <p class="game-footnote">
      <span aria-hidden="true">✦</span>
      Every round is a fresh read of the room.
    </p>
  </main>
</template>

<style scoped>
.game-main {
  max-width: 1120px;
  padding-top: 57px;
  padding-bottom: 30px;
}

.game-heading {
  margin-bottom: 31px;
}

.eyebrow,
.board-topline,
.result-kicker,
.versus-label {
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.14em;
}

.eyebrow {
  display: flex;
  align-items: center;
  gap: 9px;
  margin-bottom: 17px;
  color: #a7a9b5;
}

.eyebrow-dot,
.turn-indicator span {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #49c6e5;
}

.heading-row {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 20px;
}

h1 {
  margin: 0;
  color: #f4f4f7;
  font-size: clamp(32px, 5vw, 46px);
  font-weight: 650;
  letter-spacing: -0.055em;
  line-height: 1.1;
}

.heading-period {
  color: #8175f5;
}

.heading-copy {
  margin: 12px 0 0;
  color: #969ba6;
  font-size: 14px;
}

.move-count {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 13px 8px 9px;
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

.arena-board {
  padding: 22px;
  border: 1px solid #343740;
  border-radius: 14px;
  background: #191c23;
}

.board-topline {
  min-height: 18px;
  margin: 0 2px 18px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  color: #7f8290;
}

.turn-indicator {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  color: #79cee0;
  font-size: 9px;
}

.turn-indicator span {
  width: 6px;
  height: 6px;
}

.turn-complete {
  color: #aaa4e7;
}

.move-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 130px), 1fr));
  gap: 12px;
}

.move-card {
  position: relative;
  min-width: 0;
  min-height: 142px;
  padding: 18px 16px 14px;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  overflow: hidden;
  border: 1px solid #343740;
  border-radius: 10px;
  background: #22252d;
  color: #f1f1f2;
  text-align: left;
  cursor: pointer;
  transition:
    transform 170ms ease,
    border-color 170ms ease,
    background 170ms ease;
}

.move-card:not(:disabled):hover {
  transform: translateY(-3px);
  border-color: #494d58;
  background: #2a2e38;
}

.move-card:active:not(:disabled) {
  transform: translateY(-1px) scale(0.99);
}

.move-card-disabled {
  cursor: default;
}

.move-symbol {
  width: 37px;
  height: 37px;
  margin-bottom: 19px;
  display: grid;
  place-items: center;
  border: 1px solid #343740;
  border-radius: 9px;
  background: #2a2e38;
  color: var(--move-accent);
  font-size: 19px;
  line-height: 1;
}

.move-name {
  max-width: 100%;
  overflow: hidden;
  font-size: 14px;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.move-index {
  position: absolute;
  top: 16px;
  right: 15px;
  color: #656977;
  font-size: 9px;
  font-weight: 600;
  letter-spacing: 0.06em;
}

.result-panel {
  margin-top: 16px;
  padding: 22px;
  display: grid;
  grid-template-columns: minmax(160px, 1fr) minmax(230px, 1.15fr) auto;
  align-items: center;
  gap: 20px;
  border: 1px solid #49445f;
  border-radius: 10px;
  background: #24232f;
  animation: result-enter 240ms ease-out both;
}

.result-lose {
  border-color: #51404a;
  background: #292329;
}

.result-draw {
  border-color: #3b5057;
  background: #20282d;
}

.result-kicker {
  color: #a29bbd;
  font-size: 9px;
}

.result-heading h2 {
  margin: 5px 0 3px;
  color: #b7afff;
  font-size: 26px;
  font-weight: 650;
  letter-spacing: -0.04em;
  line-height: 1.1;
}

.result-lose .result-heading h2 {
  color: #e4a6c2;
}

.result-draw .result-heading h2 {
  color: #83d2e7;
}

.result-heading h2 span {
  color: #f1f1f2;
}

.result-heading p {
  margin: 0;
  color: #9295a3;
  font-size: 11px;
  line-height: 1.5;
}

.versus-row {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 13px;
}

.versus-player {
  min-width: 74px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
}

.versus-label {
  color: #777b89;
  font-size: 8px;
}

.versus-symbol {
  color: #bdb4ff;
  font-size: 25px;
  line-height: 1;
}

.computer-symbol {
  color: #79c9dd;
}

.versus-player strong {
  max-width: 100px;
  overflow: hidden;
  color: #dedee5;
  font-size: 11px;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.versus-divider {
  color: #6f7280;
  font-size: 8px;
  font-weight: 700;
  letter-spacing: 0.08em;
}

.play-again-button {
  min-height: 42px;
  padding: 0 15px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  border: 1px solid #8175f5;
  border-radius: 8px;
  background: #8175f5;
  color: white;
  font-size: 11px;
  font-weight: 650;
  white-space: nowrap;
  cursor: pointer;
  transition:
    background 150ms ease,
    transform 150ms ease;
}

.play-again-button:not(:disabled):hover {
  transform: translateY(-1px);
  background: #7165df;
}

.play-again-button:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.ready-state {
  min-height: 72px;
  margin-top: 16px;
  padding: 14px 17px;
  display: flex;
  align-items: center;
  gap: 13px;
  border: 1px solid #343740;
  border-radius: 9px;
  background: #191c23;
}

.ready-icon {
  width: 34px;
  height: 34px;
  flex: none;
  display: grid;
  place-items: center;
  border-radius: 8px;
  background: #20282d;
  color: #68cce4;
  font-size: 16px;
}

.ready-state strong {
  color: #d7d8df;
  font-size: 11px;
  font-weight: 600;
}

.ready-state p {
  margin: 4px 0 0;
  color: #858895;
  font-size: 11px;
  line-height: 1.45;
}

.settings-shortcut {
  margin-left: auto;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  color: #b9b0ff;
  font-size: 11px;
  font-weight: 600;
  text-decoration: none;
  white-space: nowrap;
}

.settings-shortcut:hover {
  color: #d4ceff;
}

.game-footnote {
  margin: 18px 2px 0;
  color: #686c79;
  font-size: 10px;
  text-align: center;
}

.game-footnote span {
  margin-right: 5px;
  color: #9287ef;
}


.commitment-panel,
.verification-panel {
  border: 1px solid var(--border-color, #343740);
  border-radius: 14px;
  background: var(--card-bg, #22252d);
  padding: 20px;
}

.commitment-panel {
  margin-bottom: 24px;
}

.commitment-heading,
.verification-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  color: var(--text-secondary, #969ba6);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.1em;
}

.commitment-status,
.verification-heading > span:last-child {
  color: #8175f5;
}

.commitment-description {
  margin: 12px 0;
  color: var(--text-secondary, #969ba6);
  font-size: 13px;
  line-height: 1.6;
}

.commitment-hash,
.verification-field code {
  display: block;
  overflow-wrap: anywhere;
  color: #a99fff;
  font-family: monospace;
  font-size: 12px;
  line-height: 1.7;
}

.commitment-hash {
  padding: 12px;
  border-radius: 8px;
  background: var(--secondary-bg, #191c23);
}

.verification-panel {
  margin-top: 24px;
  text-align: left;
}

.verification-data {
  display: grid;
  gap: 16px;
  margin-top: 20px;
}

.verification-field > span {
  display: block;
  margin-bottom: 7px;
  color: var(--text-secondary, #969ba6);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.08em;
}

.verification-field code {
  padding: 10px;
  border-radius: 8px;
  background: var(--secondary-bg, #191c23);
}

.verify-button {
  margin-top: 20px;
  padding: 11px 18px;
  border: 1px solid #8175f5;
  border-radius: 8px;
  background: #8175f5;
  color: white;
  font-weight: 600;
  cursor: pointer;
}

.verify-button:disabled {
  cursor: not-allowed;
  opacity: 0.6;
}

.verification-result,
.verification-error {
  margin-top: 14px;
  padding: 12px;
  border-radius: 8px;
  font-size: 13px;
  line-height: 1.5;
}

.verification-success {
  background: rgb(113 201 167 / 10%);
  color: #71c9a7;
}

.verification-failed,
.verification-error {
  background: rgb(220 100 100 / 10%);
  color: #e58a8a;
}

@keyframes result-enter {
  from {
    transform: translateY(5px);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

@media (max-width: 760px) {
  .game-main {
    padding-top: 43px;
  }

  .result-panel {
    grid-template-columns: 1fr 1fr;
    gap: 18px 10px;
  }

  .result-heading {
    grid-column: 1 / -1;
  }

  .versus-row {
    justify-content: flex-start;
  }
}

@media (min-width: 900px) and (max-width: 1119px) {
  .move-grid {
    grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  }
}

@media (max-width: 520px) {
  .game-main {
    padding-right: 16px;
    padding-left: 16px;
    padding-top: 34px;
  }

  .game-heading {
    margin-bottom: 23px;
  }

  .heading-row {
    align-items: flex-start;
  }

  h1 {
    max-width: 255px;
    font-size: 34px;
  }

  .heading-copy {
    max-width: 240px;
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

  .arena-board {
    padding: 16px 13px;
  }

  .move-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 9px;
  }

  .move-card {
    min-height: 125px;
    padding: 14px 12px 12px;
  }

  .move-symbol {
    width: 34px;
    height: 34px;
    margin-bottom: 14px;
  }

  .move-index {
    top: 13px;
    right: 12px;
  }

  .result-panel {
    padding: 17px 14px;
    grid-template-columns: 1fr;
  }

  .result-heading {
    grid-column: auto;
  }

  .versus-row {
    justify-content: center;
  }

  .play-again-button {
    width: 100%;
  }

  .ready-state {
    align-items: flex-start;
    flex-wrap: wrap;
  }

  .ready-state > div {
    flex: 1;
    min-width: 160px;
  }

  .settings-shortcut {
    margin-left: 47px;
  }
}
</style>
