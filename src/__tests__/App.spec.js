import { describe, it, expect } from 'vitest'

import { mount } from '@vue/test-utils'
import App from '../App.vue'

describe('App', () => {
  it('mounts renders properly', () => {
    const wrapper = mount(App, {
      global: {
        stubs: {
          RouterLink: {
            template: '<a><slot /></a>',
          },
          RouterView: true,
        },
      },
    })

    expect(wrapper.text()).toContain('RPS')
    expect(wrapper.text()).toContain('ARENA')
    expect(wrapper.text()).toContain('Game')
    expect(wrapper.text()).toContain('Settings')
  })
})
