/**
 * 0.4.7: opt-in roving keyboard model for Tabs and SegmentedControl,
 * Form.Range `thumbSize`, RadioCards `text`/`iconActive` slots.
 */

import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { AmUiProvider } from '../theme.js'
import { SegmentedControl, Tabs, type TabItem } from '../primitives/Tabs.js'
import { Form } from '../primitives/Form.js'
import { RadioCards } from '../primitives/RadioCards.js'

const cls = (el: Element | null | undefined) => (el?.getAttribute('class') ?? '').split(/\s+/).filter(Boolean)
const ITEMS: TabItem[] = [
  { id: 'a', label: 'Alpha' },
  { id: 'b', label: 'Beta', disabled: true },
  { id: 'c', label: 'Gamma' },
  { id: 'd', label: 'Delta' },
]

function Live({ kind, roving, variant }: { kind: 'tabs' | 'seg'; roving?: boolean; variant?: 'pill' | 'boxed' }) {
  const [v, setV] = useState('a')
  return kind === 'tabs' ? (
    <Tabs items={ITEMS} value={v} onChange={setV} roving={roving} aria-label="T" />
  ) : (
    <SegmentedControl items={ITEMS} value={v} onChange={setV} roving={roving} variant={variant} aria-label="T" />
  )
}

describe.each([
  ['Tabs', 'tabs' as const, undefined],
  ['SegmentedControl pill', 'seg' as const, 'pill' as const],
  ['SegmentedControl boxed', 'seg' as const, 'boxed' as const],
])('%s — roving', (_name, kind, variant) => {
  it('off by default: no tabindex, arrows do nothing (unchanged behaviour)', async () => {
    const user = userEvent.setup()
    render(<Live kind={kind} variant={variant} />)
    const tabs = screen.getAllByRole('tab')
    for (const t of tabs) expect(t).not.toHaveAttribute('tabindex')
    await user.tab()
    expect(tabs[0]).toHaveFocus()
    await user.keyboard('{ArrowRight}')
    expect(tabs[0]).toHaveFocus()
    expect(tabs[0]).toHaveAttribute('aria-selected', 'true')
  })

  it('one tab stop; arrows move + select, skip disabled, wrap; Home/End', async () => {
    const user = userEvent.setup()
    render(<Live kind={kind} variant={variant} roving />)
    const tabs = screen.getAllByRole('tab')
    expect(tabs.map((t) => t.tabIndex)).toEqual([0, -1, -1, -1])
    await user.tab()
    expect(tabs[0]).toHaveFocus()
    await user.keyboard('{ArrowRight}')
    expect(tabs[2]).toHaveFocus()
    expect(tabs[2]).toHaveAttribute('aria-selected', 'true')
    expect(tabs.map((t) => t.tabIndex)).toEqual([-1, -1, 0, -1])
    await user.keyboard('{ArrowRight}{ArrowRight}')
    expect(tabs[0]).toHaveFocus()
    await user.keyboard('{ArrowLeft}')
    expect(tabs[3]).toHaveFocus()
    expect(tabs[3]).toHaveAttribute('aria-selected', 'true')
    await user.keyboard('{Home}')
    expect(tabs[0]).toHaveAttribute('aria-selected', 'true')
    await user.keyboard('{End}')
    expect(tabs[3]).toHaveAttribute('aria-selected', 'true')
  })

  it('click still selects', async () => {
    const user = userEvent.setup()
    render(<Live kind={kind} variant={variant} roving />)
    await user.click(screen.getByRole('tab', { name: 'Delta' }))
    expect(screen.getByRole('tab', { name: 'Delta' })).toHaveAttribute('aria-selected', 'true')
  })
})

describe('roving from the theme', () => {
  it('defaultProps.roving turns it on; the prop still wins', () => {
    render(
      <AmUiProvider theme={{ components: { SegmentedControl: { defaultProps: { roving: true } }, Tabs: { defaultProps: { roving: true } } } }}>
        <SegmentedControl items={ITEMS} value="c" onChange={vi.fn()} aria-label="S" />
        <Tabs items={ITEMS} value="a" onChange={vi.fn()} aria-label="T" roving={false} />
      </AmUiProvider>,
    )
    const [seg, tabs] = screen.getAllByRole('tablist')
    expect(Array.from(seg.querySelectorAll('[role=tab]')).map((t) => (t as HTMLElement).tabIndex)).toEqual([-1, -1, 0, -1])
    for (const t of tabs.querySelectorAll('[role=tab]')) expect(t).not.toHaveAttribute('tabindex')
  })

  it('a disabled selected item puts the tab stop on the first enabled one', () => {
    render(<SegmentedControl items={ITEMS} value="b" onChange={vi.fn()} roving aria-label="S" />)
    expect(screen.getAllByRole('tab').map((t) => t.tabIndex)).toEqual([0, -1, -1, -1])
  })
})

describe('Form.Range thumbSize', () => {
  it('unset or 16 keeps the original classes and no --am-range-thumb', () => {
    const { container } = render(<Form.Range value={50} onChange={vi.fn()} aria-label="v" thumbSize={16} />)
    const row = screen.getByRole('slider').parentElement as HTMLElement
    expect(row.style.getPropertyValue('--am-range-thumb')).toBe('')
    expect(row.getAttribute('class')).toBe('relative flex h-5 items-center')
    expect(container.querySelector('[class*="(100%-16px)+8px"]')).not.toBeNull()
  })

  it('a custom size sets the variable and drives thumb, fill, row and native hit area from it', () => {
    render(<Form.Range value={50} onChange={vi.fn()} aria-label="v" thumbSize={26} />)
    const input = screen.getByRole('slider')
    const row = input.parentElement as HTMLElement
    expect(row.style.getPropertyValue('--am-range-thumb')).toBe('26px')
    expect(row.style.getPropertyValue('--am-range-frac')).toBe('0.5')
    expect(cls(row)).toContain('h-[max(20px,var(--am-range-thumb))]')
    // Native thumb hit area matches the drawn thumb.
    expect(cls(input)).toEqual(
      expect.arrayContaining(['[&::-webkit-slider-thumb]:h-[var(--am-range-thumb)]', '[&::-webkit-slider-thumb]:w-[var(--am-range-thumb)]', '[&::-moz-range-thumb]:w-[var(--am-range-thumb)]']),
    )
    expect(cls(input)).not.toContain('[&::-webkit-slider-thumb]:w-4')
    const thumb = row.lastElementChild!
    expect(cls(thumb)).toEqual(expect.arrayContaining(['left-[calc(var(--am-range-frac)*(100%-var(--am-range-thumb)))]', 'w-[var(--am-range-thumb)]']))
    const fill = row.firstElementChild!.firstElementChild!
    expect(cls(fill)).toContain('w-[calc(var(--am-range-frac)*(100%-var(--am-range-thumb))+var(--am-range-thumb)/2)]')
  })

  it('comes from theme defaultProps too', () => {
    render(
      <AmUiProvider theme={{ components: { Range: { defaultProps: { thumbSize: 24 } } } }}>
        <Form.Range value={1} onChange={vi.fn()} aria-label="v" />
      </AmUiProvider>,
    )
    expect((screen.getByRole('slider').parentElement as HTMLElement).style.getPropertyValue('--am-range-thumb')).toBe('24px')
  })
})

describe('RadioCards — text and iconActive slots', () => {
  const OPTIONS = [
    { value: 'a', label: 'A', description: 'first', icon: <svg data-testid="ia" /> },
    { value: 'b', label: 'B', icon: <svg data-testid="ib" /> },
  ]
  it('no slots: the text column keeps its literal class', () => {
    render(<RadioCards options={OPTIONS} value="a" onChange={vi.fn()} aria-label="R" />)
    expect(screen.getByText('A').parentElement!.getAttribute('class')).toBe('min-w-0 flex-1')
  })

  it('theme text/iconActive, then classNames', () => {
    render(
      <AmUiProvider theme={{ components: { RadioCards: { slots: { text: 's-text', iconActive: 's-iactive' } } } }}>
        <RadioCards options={OPTIONS} value="a" onChange={vi.fn()} aria-label="R" classNames={{ text: 'c-text', iconActive: 'c-iactive' }} />
      </AmUiProvider>,
    )
    expect(cls(screen.getByText('A').parentElement)).toEqual(expect.arrayContaining(['s-text', 'c-text']))
    expect(cls(screen.getByTestId('ia').parentElement)).toEqual(expect.arrayContaining(['s-iactive', 'c-iactive']))
    expect(cls(screen.getByTestId('ib').parentElement)).not.toContain('s-iactive')
  })
})
