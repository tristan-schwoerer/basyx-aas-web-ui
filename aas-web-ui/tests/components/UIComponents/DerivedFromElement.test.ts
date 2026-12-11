import { flushPromises, mount } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createVuetify } from 'vuetify'
import DerivedFromElement from '@/components/UIComponents/DerivedFromElement.vue'

const mocks = vi.hoisted(() => ({
  checkReference: vi.fn(),
  jumpToReference: vi.fn(),
}))

vi.mock('@/composables/AAS/ReferenceComposable', () => ({
  useReferenceComposable: () => ({ checkReference: mocks.checkReference }),
}))

vi.mock('@/composables/JumpHandling', () => ({
  useJumpHandling: () => ({ jumpToReference: mocks.jumpToReference }),
}))

const typeAasReference = {
  type: 'ModelReference',
  keys: [{ type: 'AssetAdministrationShell', value: 'https://example.com/ids/aas/type' }],
}

function mountElement (derivedFromObject: any) {
  return mount(DerivedFromElement, {
    props: { derivedFromObject },
    global: { plugins: [createVuetify()] },
  })
}

describe('DerivedFromElement.vue', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.checkReference.mockResolvedValue(true)
  })

  it('shows the referenced type AAS', async () => {
    const wrapper = mountElement(typeAasReference)
    await flushPromises()

    expect(wrapper.text()).toContain('Derived From:')
    expect(wrapper.text()).toContain('AssetAdministrationShell')
    expect(wrapper.text()).toContain('https://example.com/ids/aas/type')
  })

  it('jumps to the type AAS when it is available', async () => {
    const wrapper = mountElement(typeAasReference)
    await flushPromises()

    const jump = wrapper.get('[data-testid="derived-from-jump"]')
    expect(jump.attributes('disabled')).toBeUndefined()
    await jump.trigger('click')

    expect(mocks.checkReference).toHaveBeenCalledWith(typeAasReference)
    expect(mocks.jumpToReference).toHaveBeenCalledWith(typeAasReference)
  })

  it('disables the jump when the type AAS cannot be found', async () => {
    mocks.checkReference.mockResolvedValue(false)
    const wrapper = mountElement(typeAasReference)
    await flushPromises()

    expect(wrapper.get('[data-testid="derived-from-jump"]').attributes('disabled')).toBeDefined()
  })

  it('does not check an ExternalReference', async () => {
    const wrapper = mountElement({ type: 'ExternalReference', keys: [{ type: 'GlobalReference', value: 'urn:x' }] })
    await flushPromises()

    expect(mocks.checkReference).not.toHaveBeenCalled()
    expect(wrapper.get('[data-testid="derived-from-jump"]').attributes('disabled')).toBeDefined()
  })

  it('renders nothing without reference keys', async () => {
    const wrapper = mountElement({ type: 'ModelReference', keys: [] })
    await flushPromises()

    expect(wrapper.find('[data-testid="derived-from-element"]').exists()).toBe(false)
    expect(mocks.checkReference).not.toHaveBeenCalled()
  })
})
