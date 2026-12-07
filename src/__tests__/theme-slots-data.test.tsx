/**
 * Theme slots, 0.4.5: EmptyState, Stat, Delta, ProgressBar, SegmentedBar.
 * Same three promises as theme-slots.test.tsx — (a) no theme renders the 0.4.4
 * strings exactly, (b) a slot lands on its element, (c) the call site wins.
 */

import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { AmUiProvider, type AmUiTheme } from '../theme.js'
import { EmptyState } from '../primitives/EmptyState.js'
import { Delta, ProgressBar, SegmentedBar, Stat } from '../primitives/Metrics.js'

const cls = (el: Element | null | undefined) => (el?.getAttribute('class') ?? '').split(/\s+/).filter(Boolean)
const raw = (el: Element | null | undefined) => el?.getAttribute('class')
const themed = (theme: AmUiTheme, node: React.ReactNode) => render(<AmUiProvider theme={theme}>{node}</AmUiProvider>)

function emptyParts(container: HTMLElement) {
  const root = container.firstElementChild!
  return {
    root,
    icon: root.children[0],
    title: root.querySelector('h3'),
    description: root.querySelector('p'),
    action: root.lastElementChild,
  }
}
function statParts(container: HTMLElement) {
  const root = container.firstElementChild!
  return { root, label: root.children[0], value: root.children[1], meta: root.children[2], hint: root.children[2]?.lastElementChild }
}
function barParts(container: HTMLElement) {
  const root = container.firstElementChild!
  const row = root.children[0]
  return { root, labelRow: row, label: row.children[0], value: row.children[1], track: screen.getByRole('progressbar'), fill: screen.getByRole('progressbar').firstElementChild }
}
const segs = [{ key: 'a', value: 2, label: 'A' }, { key: 'b', value: 1, label: 'B', className: 'bg-ok' }]

describe('(a) no theme — 0.4.4 class strings', () => {
  it('EmptyState', () => {
    const { container } = render(<EmptyState title="T" description="D" icon={<svg />} action={<b>a</b>} />)
    const p = emptyParts(container)
    expect(cls(p.root)).toEqual(['flex', 'flex-col', 'items-center', 'justify-center', 'text-center', 'py-12', 'bg-surface', 'rounded-[var(--am-radius-card,var(--radius-card,12px))]', 'border', 'border-hairline'])
    expect(cls(p.icon)).toEqual(['w-16', 'h-16', 'mb-4', 'text-ink-3'])
    expect(raw(p.title)).toBe('text-lg font-semibold tracking-tight text-ink mb-2')
    expect(raw(p.description)).toBe('text-sm text-ink-2 mb-4 max-w-md')
    expect(raw(p.action)).toBe('mt-2')
  })

  it('Stat and Delta', () => {
    const { container } = render(<Stat label="L" value="9" hint="h" delta={3} />)
    const p = statParts(container)
    expect(raw(p.root)).toBe('min-w-0')
    expect(raw(p.label)).toBe('text-ink-3 truncate text-[11px]')
    // No `leading-none`: tailwind-merge has always dropped it in favour of the
    // later font-size class. Pinned as shipped, not as written.
    expect(raw(p.value)).toBe('text-ink mt-0.5 font-bold tabular-nums text-[17px] tracking-[-0.02em]')
    expect(raw(p.meta)).toBe('mt-1 flex items-center gap-1.5')
    expect(raw(p.hint)).toBe('text-ink-3 text-[10.5px]')
    expect(raw(p.meta.firstElementChild)).toBe('inline-flex items-center gap-0.5 text-xs font-medium text-ok')
  })

  it('ProgressBar', () => {
    const { container } = render(<ProgressBar value={40} label="L" showValue />)
    const p = barParts(container)
    expect(raw(p.root)).toBe('min-w-0')
    expect(raw(p.labelRow)).toBe('mb-1.5 flex items-baseline justify-between gap-3')
    expect(raw(p.label)).toBe('text-ink-2 truncate text-[12px]')
    expect(raw(p.value)).toBe('text-ink-3 shrink-0 text-[11.5px] tabular-nums')
    expect(raw(p.track)).toBe('bg-input w-full overflow-hidden rounded-pill h-2')
    expect(raw(p.fill)).toBe('h-full rounded-pill bg-accent')
  })

  it('SegmentedBar', () => {
    const { container } = render(<SegmentedBar segments={segs} />)
    expect(raw(container.firstElementChild)).toBe('bg-input flex w-full gap-0.5 overflow-hidden rounded-pill h-2')
    expect(raw(screen.getByLabelText('A'))).toBe('rounded-pill transition-opacity cursor-default bg-accent')
    expect(raw(screen.getByLabelText('B'))).toBe('rounded-pill transition-opacity cursor-default bg-ok')
  })
})

describe('(b) slots land on their elements', () => {
  it('EmptyState — every slot; chrome only while the card is drawn', () => {
    const theme: AmUiTheme = {
      components: {
        EmptyState: {
          slots: { root: 's-root', chrome: 's-chrome', icon: 'w-14 h-14 rounded-full bg-accent-soft', title: 's-title', description: 's-description', action: 's-action' },
        },
      },
    }
    const { container, unmount } = themed(theme, <EmptyState title="T" description="D" icon={<svg />} action={<b>a</b>} />)
    const p = emptyParts(container)
    expect(cls(p.root)).toEqual(expect.arrayContaining(['s-root', 's-chrome']))
    // The icon slot replaces the size's w/h rather than sitting beside it.
    expect(cls(p.icon)).toEqual(expect.arrayContaining(['w-14', 'h-14', 'rounded-full', 'bg-accent-soft']))
    expect(cls(p.icon)).not.toContain('w-16')
    expect(cls(p.title)).toContain('s-title')
    expect(cls(p.description)).toContain('s-description')
    expect(cls(p.action)).toContain('s-action')
    unmount()
    const { container: bare } = themed(theme, <EmptyState title="T" chrome={false} />)
    expect(cls(bare.firstElementChild)).toContain('s-root')
    expect(cls(bare.firstElementChild)).not.toContain('s-chrome')
  })

  it('EmptyState — chrome and size come from theme defaultProps', () => {
    const { container } = themed({ components: { EmptyState: { defaultProps: { chrome: false, size: 'sm' } } } }, <EmptyState title="T" />)
    expect(cls(container.firstElementChild)).not.toContain('bg-surface')
    expect(cls(container.firstElementChild)).toContain('py-8')
  })

  it('Stat and Delta', () => {
    const { container } = themed(
      { components: { Stat: { slots: { root: 's-root', label: 's-label', value: 's-value', meta: 's-meta', hint: 's-hint' } }, Delta: { slots: { root: 's-delta', icon: 's-dicon' } } } },
      <Stat label="L" value="9" hint="h" delta={-1} />,
    )
    const p = statParts(container)
    for (const [k, el] of Object.entries(p)) expect(cls(el), k).toContain(`s-${k}`)
    expect(cls(p.meta.firstElementChild)).toContain('s-delta')
    expect(cls(p.meta.firstElementChild!.querySelector('svg'))).toContain('s-dicon')
  })

  it('ProgressBar', () => {
    const { container } = themed(
      { components: { ProgressBar: { slots: { root: 's-root', labelRow: 's-labelRow', label: 's-label', value: 's-value', track: 's-track', fill: 's-fill' } } } },
      <ProgressBar value={40} label="L" showValue />,
    )
    for (const [k, el] of Object.entries(barParts(container))) expect(cls(el), k).toContain(`s-${k}`)
  })

  it('SegmentedBar — the slot beats the default fill, a segment class beats the slot', () => {
    const { container } = themed({ components: { SegmentedBar: { slots: { track: 's-track', segment: 'bg-warn' } } } }, <SegmentedBar segments={segs} />)
    expect(cls(container.firstElementChild)).toContain('s-track')
    expect(cls(screen.getByLabelText('A'))).toContain('bg-warn')
    expect(cls(screen.getByLabelText('A'))).not.toContain('bg-accent')
    expect(cls(screen.getByLabelText('B'))).toContain('bg-ok')
    expect(cls(screen.getByLabelText('B'))).not.toContain('bg-warn')
  })
})

describe('(c) the call site wins', () => {
  it('EmptyState root', () => {
    const { container } = themed({ components: { EmptyState: { slots: { root: 'py-4' } } } }, <EmptyState title="T" className="py-20" />)
    expect(cls(container.firstElementChild)).toContain('py-20')
    expect(cls(container.firstElementChild)).not.toContain('py-4')
  })

  it('EmptyState chrome prop beats the theme default', () => {
    const { container } = themed({ components: { EmptyState: { defaultProps: { chrome: false } } } }, <EmptyState title="T" chrome />)
    expect(cls(container.firstElementChild)).toContain('bg-surface')
  })

  it('Stat root', () => {
    const { container } = themed({ components: { Stat: { slots: { root: 'p-2' } } } }, <Stat label="L" value="1" className="p-6" />)
    expect(cls(container.firstElementChild)).toContain('p-6')
    expect(cls(container.firstElementChild)).not.toContain('p-2')
  })

  it('ProgressBar root and SegmentedBar track', () => {
    const { container } = themed(
      { components: { ProgressBar: { slots: { root: 'mt-2' } }, SegmentedBar: { slots: { track: 'h-4' } } } },
      <>
        <ProgressBar value={1} className="mt-8" />
        <SegmentedBar segments={segs} className="h-1" />
      </>,
    )
    expect(cls(container.children[0])).toContain('mt-8')
    expect(cls(container.children[0])).not.toContain('mt-2')
    expect(cls(container.children[1])).toContain('h-1')
    expect(cls(container.children[1])).not.toContain('h-4')
  })
})

describe('Delta alone', () => {
  it('renders unchanged without a theme', () => {
    const { container } = render(<Delta value={0} />)
    expect(raw(container.firstElementChild)).toBe('inline-flex items-center gap-0.5 text-xs font-medium text-ink-3')
    expect(raw(container.querySelector('svg'))).toContain('w-3.5 h-3.5')
  })
})
