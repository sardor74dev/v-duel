import { describe, expect, it } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'

import { useGameStore } from '../stores/game'
import { getGameResult } from '../utils/gameRules'
import {
  addMove,
  hasDuplicateMoveName,
  removeMove,
  reorderMoves,
  validateMoves,
} from '../utils/moveManager'
import { createCommitment, verifyCommitment } from '../utils/crypto'

describe('move configuration', () => {
  const moves = [
    { id: 'rock', name: 'Rock' },
    { id: 'paper', name: 'Paper' },
    { id: 'scissors', name: 'Scissors' },
  ]

  it('accepts only odd configurations with at least three moves', () => {
    expect(validateMoves(moves)).toBe(true)
    expect(validateMoves(moves.slice(0, 2))).toBe(false)
    expect(validateMoves([...moves, { id: 'lizard', name: 'Lizard' }])).toBe(false)
  })

  it('detects duplicate names and respects rename exclusions', () => {
    expect(hasDuplicateMoveName(moves, 'rock')).toBe(true)
    expect(hasDuplicateMoveName(moves, 'lizard')).toBe(false)
    expect(hasDuplicateMoveName(moves, 'paper', 'paper')).toBe(false)
  })

  it('adds, removes, and reorders moves without mutating the input', () => {
    const added = addMove(moves, 'Lizard')
    expect(moves).toHaveLength(3)
    expect(added).toHaveLength(4)

    const removed = removeMove(added, added.at(-1).id)
    expect(removed).toHaveLength(3)

    const reordered = reorderMoves(removed, 0, 2)
    expect(reordered.map((move) => move.id)).toEqual(['paper', 'scissors', 'rock'])
  })
})

describe('game rules', () => {
  it('calculates win, lose, and draw results', () => {
    expect(getGameResult(0, 0, 3)).toBe('draw')
    expect(getGameResult(0, 2, 3)).toBe('win')
    expect(getGameResult(2, 0, 3)).toBe('lose')
  })

  it('supports larger odd move sets', () => {
    expect(getGameResult(0, 0, 7)).toBe('draw')
    expect(getGameResult(3, 0, 7)).toBe('win')
    expect(getGameResult(4, 0, 7)).toBe('lose')
  })
})

describe('commitments', () => {
  it('verifies a commitment and rejects modified data', async () => {
    const moveIds = ['rock', 'paper', 'scissors']
    const commitment = await createCommitment('rock', moveIds)

    expect(
      await verifyCommitment({
        moveId: 'rock',
        moveIds,
        nonce: commitment.nonce,
        key: commitment.key,
        expectedHash: commitment.hash,
      }),
    ).toBe(true)

    expect(
      await verifyCommitment({
        moveId: 'paper',
        moveIds,
        nonce: commitment.nonce,
        key: commitment.key,
        expectedHash: commitment.hash,
      }),
    ).toBe(false)

    expect(
      await verifyCommitment({
        moveId: 'rock',
        moveIds: ['rock', 'paper', 'modified'],
        nonce: commitment.nonce,
        key: commitment.key,
        expectedHash: commitment.hash,
      }),
    ).toBe(false)
  })

  it('rejects changes to every exported commitment input', async () => {
    const moveIds = ['rock', 'paper', 'scissors']
    const commitment = await createCommitment('rock', moveIds)
    const exportedData = {
      commitmentHash: commitment.hash,
      computerMoveId: 'rock',
      secretKey: commitment.key,
      nonce: commitment.nonce,
      moveIds,
    }

    async function verifyExport(data) {
      return verifyCommitment({
        moveId: data.computerMoveId,
        moveIds: data.moveIds,
        nonce: data.nonce,
        key: data.secretKey,
        expectedHash: data.commitmentHash,
      })
    }

    expect(await verifyExport(exportedData)).toBe(true)
    expect(
      await verifyExport({
        ...exportedData,
        commitmentHash: `${commitment.hash[0] === '0' ? '1' : '0'}${commitment.hash.slice(1)}`,
      }),
    ).toBe(false)
    expect(await verifyExport({ ...exportedData, computerMoveId: 'paper' })).toBe(false)
    expect(
      await verifyExport({
        ...exportedData,
        secretKey: `${commitment.key[0] === '0' ? '1' : '0'}${commitment.key.slice(1)}`,
      }),
    ).toBe(false)
    expect(await verifyExport({ ...exportedData, nonce: `${commitment.nonce}00` })).toBe(false)
    expect(await verifyExport({ ...exportedData, moveIds: [...moveIds, 'lizard'] })).toBe(false)
  })
})

describe('game store', () => {
  it('starts a round and automatically verifies a completed round', async () => {
    setActivePinia(createPinia())
    const store = useGameStore()

    await store.startRound()

    expect(store.isRoundActive).toBe(true)
    expect(store.commitmentHash).toBeTruthy()
    expect(store.secretKey).toBeTruthy()
    expect(store.nonce).toBeTruthy()

    await store.playMove(store.roundMoves[0].id)

    expect(store.isRoundActive).toBe(false)
    expect(store.isRevealed).toBe(true)
    expect(store.verificationResult).toBe(true)

    await store.startRound()

    expect(store.result).toBe(null)
    expect(store.isRevealed).toBe(false)
    expect(store.verificationResult).toBe(null)
    expect(store.isRoundActive).toBe(true)
  })

  it('rejects round actions for invalid configurations', async () => {
    setActivePinia(createPinia())
    const store = useGameStore()
    store.moves = [
      { id: 'rock', name: 'Rock' },
      { id: 'paper', name: 'Paper' },
    ]

    await expect(store.startRound()).rejects.toThrow('Invalid game configuration')
  })
})
