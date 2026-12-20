import { defineStore } from "pinia";
import { addMove as addMoveUtil, removeMove as removeMoveUtil, reorderMoves, reorderMoves as reorderMovesUtil, validateMoves as validateMovesUtil } from '@/utils/moveManager'
import { getGameResult, getComputerMove } from "@/utils/gameRules";

export const useGameStore = defineStore('game', {
  state: () => ({
    moves: [
      { id: 'rock', name: 'Rock' },
      { id: 'paper', name: 'Paper' },
      { id: 'scissors', name: 'Scissors' }
    ],
    roundMoves: [],
    playerMoveId: null,
    computerMoveId: null,
    result: null,
    isRoundActive: false
  }),
  getters: {
    isValidConfiguration: (state) => validateMovesUtil(state.moves)
  },
  actions: {
    addMove(name) {
      const normalizedName = name?.trim()
      if (normalizedName) {
        const duplicate = this.moves.some(move =>
          move.name.toLowerCase() === normalizedName.toLowerCase()
        )
        if (duplicate) {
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
      const duplicate = this.moves.some(move =>
        move.id !== id &&
        move.name.toLowerCase() === name.toLowerCase()
      )
      if (duplicate) {
        throw new Error('Move name already exists')
      }
      this.moves = this.moves.map(move =>
        move.id === id ? { ...move, name } : move
      )
    },
    reorderMoves(fromIndex, toIndex) {
      this.moves = reorderMovesUtil(
        this.moves,
        fromIndex,
        toIndex
      )
    },
    startRound() {
      if (!this.isValidConfiguration) {
        throw new Error('Invalid game configuration')
      }
      this.roundMoves = [...this.moves]
      const computerIndex = getComputerMove(this.roundMoves.length)
      this.computerMoveId = this.roundMoves[computerIndex].id
      this.playerMoveId = null
      this.result = null
      this.isRoundActive = true
    },
    playMove(playerMoveId) {
      if (!this.isRoundActive) {
        throw new Error('No active round')
      }
      const playerIndex = this.roundMoves.findIndex(
        move => move.id === playerMoveId
      )
      const computerIndex = this.roundMoves.findIndex(
        move => move.id === this.computerMoveId
      )

      if (playerIndex === -1) {
        throw new Error('Invalid player move')
      }
      this.playerMoveId = playerMoveId

      this.result = getGameResult(
        playerIndex,
        computerIndex,
        this.roundMoves.length
      )
      this.isRoundActive = false
    }
  }
})