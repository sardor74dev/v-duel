import { defineStore } from 'pinia'

import {
  addMove as addMoveUtil,
  removeMove as removeMoveUtil,
  reorderMoves as reorderMovesUtil,
  validateMoves as validateMovesUtil,
  hasDuplicateMoveName,
} from '@/utils/moveManager'

import { getGameResult } from '@/utils/gameRules'

import { generateSecureIndex, createCommitment, verifyCommitment } from '@/utils/crypto'

export const useGameStore = defineStore('game', {
  state: () => ({
    moves: [
      { id: 'rock', name: 'Rock' },
      { id: 'paper', name: 'Paper' },
      { id: 'scissors', name: 'Scissors' },
    ],

    roundMoves: [],
    roundMoveIds: [],

    playerMoveId: null,
    computerMoveId: null,
    result: null,

    isRoundActive: false,
    commitmentHash: null,
    secretKey: null,
    nonce: null,

    isRevealed: false,
    verificationResult: null,
  }),

  getters: {
    isValidConfiguration: (state) => validateMovesUtil(state.moves),
  },

  actions: {
    addMove(name) {
      const normalizedName = name?.trim()

      if (normalizedName) {
        if (hasDuplicateMoveName(this.moves, normalizedName)) {
          throw new Error('Move name already exists')
        }
      }

      this.moves = addMoveUtil(this.moves, normalizedName || undefined)
    },

    removeMove(id) {
      this.moves = removeMoveUtil(this.moves, id)
    },

    renameMove(id, newName) {
      const name = newName.trim()

      if (!name) {
        throw new Error('Move name cannot be empty')
      }
      if (hasDuplicateMoveName(this.moves, name, id)) {
        throw new Error('Move name already exists')
      }

      this.moves = this.moves.map((move) => (move.id === id ? { ...move, name } : move))
    },

    reorderMoves(fromIndex, toIndex) {
      this.moves = reorderMovesUtil(this.moves, fromIndex, toIndex)
    },

    async startRound() {
      if (!this.isValidConfiguration) {
        throw new Error('Invalid game configuration')
      }

      this.isRoundActive = false
      this.playerMoveId = null
      this.computerMoveId = null
      this.result = null
      this.commitmentHash = null
      this.secretKey = null
      this.nonce = null
      this.isRevealed = false
      this.verificationResult = null

      const roundMoves = this.moves.map((move) => ({ ...move }))
      const moveIds = roundMoves.map((move) => move.id)

      const computerIndex = generateSecureIndex(roundMoves.length)
      const computerMoveId = moveIds[computerIndex]

      const commitment = await createCommitment(computerMoveId, moveIds)

      this.roundMoves = roundMoves
      this.roundMoveIds = moveIds
      this.computerMoveId = computerMoveId
      this.commitmentHash = commitment.hash
      this.secretKey = commitment.key
      this.nonce = commitment.nonce
      this.isRoundActive = true
    },

    async playMove(playerMoveId) {
      if (!this.isRoundActive) throw new Error('No active round')

      const playerIndex = this.roundMoves.findIndex((move) => move.id === playerMoveId)

      const computerIndex = this.roundMoves.findIndex((move) => move.id === this.computerMoveId)

      if (playerIndex === -1) throw new Error('Invalid player move')

      this.playerMoveId = playerMoveId
      this.result = getGameResult(playerIndex, computerIndex, this.roundMoves.length)

      this.isRoundActive = false
      this.isRevealed = true
      await this.verifyRound()
    },

    async verifyRound() {
      if (!this.isRevealed) {
        throw new Error('Round has not been revealed')
      }

      this.verificationResult = await verifyCommitment({
        moveId: this.computerMoveId,
        moveIds: this.roundMoveIds,
        nonce: this.nonce,
        key: this.secretKey,
        expectedHash: this.commitmentHash,
      })

      return this.verificationResult
    },
  },
})
