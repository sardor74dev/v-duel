import { afterEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'

import GameView from '../views/GameView.vue'
import { useGameStore } from '../stores/game'

function prepareGameStore({ revealed = false } = {}) {
  setActivePinia(createPinia())
  const store = useGameStore()
  store.roundMoves = store.moves.map((move) => ({ ...move }))
  store.roundMoveIds = store.roundMoves.map((move) => move.id)
  store.isRoundActive = !revealed
  store.isRevealed = revealed
  store.commitmentHash = 'published-hash'
  store.computerMoveId = 'rock'
  store.secretKey = 'secret-key'
  store.nonce = 'round-nonce'
  store.result = revealed ? 'draw' : null
  store.verificationResult = null
  return store
}

function mockClipboard() {
  const writeText = vi.fn().mockResolvedValue()
  Object.defineProperty(navigator, 'clipboard', {
    configurable: true,
    value: { writeText },
  })
  return writeText
}

describe('game verification data', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('shows only the commitment before the player makes a move', () => {
    prepareGameStore()
    const wrapper = mount(GameView)

    expect(wrapper.text()).toContain('Verification data')
    expect(wrapper.text()).toContain('Computer committed to its move before you chose.')
    expect(wrapper.text()).toContain('published-hash')
    expect(wrapper.text()).not.toContain('Secret Key')
    expect(wrapper.text()).not.toContain('Computer Move ID')
    expect(wrapper.text()).not.toContain('round-nonce')
    expect(wrapper.text()).not.toContain('Move IDs')
  })

  it('reveals values and copies individual data and the formatted JSON', async () => {
    prepareGameStore({ revealed: true })
    const writeText = mockClipboard()
    const wrapper = mount(GameView)

    expect(wrapper.text()).toContain('Checking fairness...')
    expect(wrapper.text()).toContain('secret-key')
    expect(wrapper.text()).toContain('round-nonce')
    expect(wrapper.text()).toContain('rock')
    expect(wrapper.text()).toContain('How to verify independently')

    await wrapper.find('.verification-row button').trigger('click')
    expect(writeText).toHaveBeenLastCalledWith('rock')

    await wrapper.get('.copy-json-button').trigger('click')
    const copiedData = JSON.parse(writeText.mock.calls.at(-1)[0])
    expect(copiedData).toEqual({
      algorithm: 'HMAC-SHA256',
      version: 1,
      commitmentHash: 'published-hash',
      computerMoveId: 'rock',
      secretKey: 'secret-key',
      nonce: 'round-nonce',
      moveIds: ['rock', 'paper', 'scissors'],
    })
    expect(wrapper.text()).toContain('Verification data copied.')

    useGameStore().verificationResult = true
    await wrapper.vm.$nextTick()
    expect(wrapper.text()).toContain('Verification passed')
  })

  it('reports clipboard failures', async () => {
    prepareGameStore()
    const writeText = mockClipboard()
    writeText.mockRejectedValueOnce(new Error('clipboard unavailable'))
    const wrapper = mount(GameView)

    await wrapper.get('.verification-heading .copy-button').trigger('click')

    expect(wrapper.text()).toContain(
      'Could not copy commitment hash. Check clipboard permissions and try again.',
    )
  })
})
