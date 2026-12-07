/**
 * 0.4.6: Button/IconButton `pressed`, Form.Range, Avatar, Form.TagInput,
 * RadioCards — behaviour, ARIA roles and slots — plus the per-instance
 * `classNames` prop on every slotted component, and its precedence:
 *
 *   default → theme slot → classNames[slot] → className
 */

import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { AmUiProvider, type AmUiTheme } from '../theme.js'
import { Button, IconButton } from '../primitives/Button.js'
import { Form } from '../primitives/Form.js'
import { Avatar } from '../primitives/Avatar.js'
import { RadioCards } from '../primitives/RadioCards.js'
import { SegmentedControl, Tabs } from '../primitives/Tabs.js'
import { Modal } from '../primitives/Overlay.js'
import { Dropdown } from '../primitives/Dropdown.js'
import { EmptyState } from '../primitives/EmptyState.js'
import { ProgressBar, Stat } from '../primitives/Metrics.js'
import { MenuItem, Popover } from '../primitives/Popover.js'

const cls = (el: Element | null | undefined) => (el?.getAttribute('class') ?? '').split(/\s+/).filter(Boolean)
const themed = (theme: AmUiTheme, node: React.ReactNode) => render(<AmUiProvider theme={theme}>{node}</AmUiProvider>)

describe('Button / IconButton — pressed', () => {
  it('without pressed: no aria-pressed, no pressed classes', () => {
    render(<Button>Go</Button>)
    const b = screen.getByRole('button')
    expect(b).not.toHaveAttribute('aria-pressed')
    expect(cls(b)).not.toContain('bg-accent-soft')
  })

  it('pressed={false} announces not-pressed and keeps the variant look', () => {
    render(<Button variant="secondary" pressed={false}>Bold</Button>)
    const b = screen.getByRole('button', { pressed: false })
    expect(cls(b)).not.toContain('bg-accent-soft')
  })

  it('pressed adds aria-pressed and the default pressed look', () => {
    render(<Button variant="secondary" pressed>Bold</Button>)
    const b = screen.getByRole('button', { pressed: true })
    expect(cls(b)).toEqual(expect.arrayContaining(['bg-accent-soft', 'text-accent-text']))
  })

  it('pressed slot (theme), then classNames, then className', () => {
    themed(
      { components: { Button: { slots: { pressed: 'bg-ink text-canvas ring-1' } }, IconButton: { slots: { pressed: 'bg-ok' } } } },
      <>
        <Button pressed data-testid="a">A</Button>
        <Button pressed classNames={{ pressed: 'bg-surface' }} data-testid="b">B</Button>
        <Button pressed classNames={{ pressed: 'bg-surface' }} className="bg-input" data-testid="c">C</Button>
        <Button data-testid="d">D</Button>
        <IconButton pressed aria-label="i" icon={<i />} />
      </>,
    )
    expect(cls(screen.getByTestId('a'))).toEqual(expect.arrayContaining(['bg-ink', 'text-canvas', 'ring-1']))
    expect(cls(screen.getByTestId('a'))).not.toContain('bg-accent-soft')
    expect(cls(screen.getByTestId('b'))).toContain('bg-surface')
    expect(cls(screen.getByTestId('b'))).not.toContain('bg-ink')
    expect(cls(screen.getByTestId('c'))).toContain('bg-input')
    expect(cls(screen.getByTestId('c'))).not.toContain('bg-surface')
    expect(cls(screen.getByTestId('d'))).not.toContain('ring-1')
    const icon = screen.getByLabelText('i')
    expect(icon).toHaveAttribute('aria-pressed', 'true')
    expect(cls(icon)).toContain('bg-ok')
  })
})

function LiveRange(props: Partial<React.ComponentProps<typeof Form.Range>>) {
  const [v, setV] = useState(40)
  return <Form.Range value={v} onChange={setV} label="Budget" {...props} />
}

describe('Form.Range', () => {
  it('is a labelled native slider that reports numbers', () => {
    const onChange = vi.fn()
    render(<Form.Range value={20} onChange={onChange} min={0} max={50} step={5} label="Budget" />)
    const s = screen.getByRole('slider', { name: 'Budget' })
    expect(s).toHaveAttribute('min', '0')
    expect(s).toHaveAttribute('max', '50')
    expect(s).toHaveAttribute('step', '5')
    fireEvent.change(s, { target: { value: '35' } })
    expect(onChange).toHaveBeenCalledWith(35)
  })

  it('shows the formatted value and exposes it as aria-valuetext', () => {
    render(<LiveRange formatValue={(v) => `${v}%`} />)
    expect(screen.getByText('40%')).toBeInTheDocument()
    expect(screen.getByRole('slider')).toHaveAttribute('aria-valuetext', '40%')
    fireEvent.change(screen.getByRole('slider'), { target: { value: '75' } })
    expect(screen.getByText('75%')).toBeInTheDocument()
  })

  it('takes aria-label when there is no visible label', () => {
    render(<Form.Range value={1} onChange={vi.fn()} aria-label="Volume" />)
    expect(screen.getByRole('slider', { name: 'Volume' })).toBeInTheDocument()
  })

  it('drives the fill from a custom property, clamped to 0–1', () => {
    const { container } = render(<Form.Range value={150} onChange={vi.fn()} aria-label="v" />)
    const row = screen.getByRole('slider').parentElement as HTMLElement
    expect(row.style.getPropertyValue('--am-range-frac')).toBe('1')
    expect(container.querySelector('[class*="w-[calc(var(--am-range-frac)"]')).not.toBeNull()
  })

  it('slots: theme then classNames then className on root; parts reachable', () => {
    themed(
      { components: { Range: { slots: { root: 'mt-1', track: 's-track', fill: 's-fill', thumb: 's-thumb', value: 's-value' } } } },
      <Form.Range value={5} onChange={vi.fn()} label="L" classNames={{ root: 'mt-2', thumb: 'c-thumb' }} className="mt-3" />,
    )
    const row = screen.getByRole('slider').parentElement!
    const root = row.parentElement!
    expect(cls(root)).toContain('mt-3')
    expect(cls(root)).not.toContain('mt-2')
    expect(cls(row.children[0])).toContain('s-track')
    expect(cls(row.children[0].firstElementChild)).toContain('s-fill')
    expect(cls(row.lastElementChild)).toEqual(expect.arrayContaining(['s-thumb', 'c-thumb']))
    expect(cls(screen.getByText('5'))).toContain('s-value')
  })
})

describe('Avatar', () => {
  it('names itself and shows initials', () => {
    render(<Avatar name="Ana Maria Pop" />)
    const a = screen.getByRole('img', { name: 'Ana Maria Pop' })
    expect(a).toHaveTextContent('AP')
    expect(cls(a)).toEqual(expect.arrayContaining(['h-8', 'w-8', 'bg-accent-soft']))
  })

  it('decorative avatars are hidden from assistive tech', () => {
    const { container } = render(<Avatar name="Jonah" decorative />)
    expect(container.firstElementChild).toHaveAttribute('aria-hidden', 'true')
    expect(screen.queryByRole('img')).toBeNull()
  })

  it('shows the image, then falls back to initials when it fails', () => {
    const { container } = render(<Avatar name="Priya Shah" src="/p.jpg" size="xl" tint="bg-ok text-on-ok" />)
    const img = container.querySelector('img')!
    expect(img).toHaveAttribute('src', '/p.jpg')
    fireEvent.error(img)
    expect(container.querySelector('img')).toBeNull()
    expect(screen.getByRole('img')).toHaveTextContent('PS')
    expect(cls(screen.getByRole('img'))).toEqual(expect.arrayContaining(['h-12', 'bg-ok', 'text-on-ok']))
  })

  it('slots and classNames', () => {
    themed(
      { components: { Avatar: { slots: { root: 'ring-1', initials: 's-initials' } } } },
      <Avatar name="Ioana" classNames={{ root: 'ring-2' }} className="ring-4" />,
    )
    const a = screen.getByRole('img')
    expect(cls(a)).toContain('ring-4')
    expect(cls(a)).not.toContain('ring-2')
    expect(cls(a.firstElementChild)).toContain('s-initials')
  })
})

function LiveTags(props: Partial<React.ComponentProps<typeof Form.TagInput>>) {
  const [v, setV] = useState<string[]>(['beauty'])
  return <Form.TagInput value={v} onChange={setV} aria-label="Tags" {...props} />
}

describe('Form.TagInput', () => {
  it('Enter and comma add, duplicates are ignored, Backspace on empty removes the last', async () => {
    const user = userEvent.setup()
    render(<LiveTags />)
    const input = screen.getByRole('textbox', { name: 'Tags' })
    await user.type(input, 'travel{Enter}food,')
    expect(screen.getByText('travel')).toBeInTheDocument()
    expect(screen.getByText('food')).toBeInTheDocument()
    await user.type(input, 'Beauty{Enter}')
    expect(screen.getAllByText(/beauty/i)).toHaveLength(1)
    await user.type(input, '{Backspace}')
    expect(screen.queryByText('food')).toBeNull()
  })

  it('remove buttons are named', async () => {
    const user = userEvent.setup()
    render(<LiveTags />)
    await user.click(screen.getByRole('button', { name: 'Remove beauty' }))
    expect(screen.queryByText('beauty')).toBeNull()
  })

  it('suggestions: combobox + listbox, arrows and Enter pick', async () => {
    const user = userEvent.setup()
    render(<LiveTags suggestions={['beauty', 'fashion', 'fitness', 'food']} />)
    const input = screen.getByRole('combobox', { name: 'Tags' })
    await user.type(input, 'f')
    expect(input).toHaveAttribute('aria-expanded', 'true')
    const listbox = screen.getByRole('listbox')
    expect(screen.getAllByRole('option').map((o) => o.textContent)).toEqual(['fashion', 'fitness', 'food'])
    await user.keyboard('{ArrowDown}{ArrowDown}')
    expect(input.getAttribute('aria-activedescendant')).toBe(screen.getAllByRole('option')[1].id)
    await user.keyboard('{Enter}')
    expect(screen.getByText('fitness')).toBeInTheDocument()
    expect(listbox).toBeInTheDocument()
  })

  it('has the TextInput field box', () => {
    const { container } = render(<LiveTags />)
    const box = container.firstElementChild!.firstElementChild!
    expect(cls(box)).toEqual(expect.arrayContaining(['min-h-[var(--am-h-field-md,40px)]', 'rounded-[var(--am-radius-control,8px)]', 'bg-input', 'border-line']))
  })

  it('slots: root precedence, tag, tagRemove, input', () => {
    const { container } = themed(
      { components: { TagInput: { slots: { root: 'px-1', tag: 's-tag', tagRemove: 's-remove', input: 's-input' } } } },
      <LiveTags classNames={{ root: 'px-2', tag: 'c-tag' }} className="px-3" />,
    )
    const box = container.firstElementChild!.firstElementChild!
    expect(cls(box)).toContain('px-3')
    expect(cls(box)).not.toContain('px-2')
    expect(cls(screen.getByText('beauty').parentElement)).toEqual(expect.arrayContaining(['s-tag', 'c-tag']))
    expect(cls(screen.getByRole('button', { name: 'Remove beauty' }))).toContain('s-remove')
    expect(cls(screen.getByRole('textbox'))).toContain('s-input')
  })
})

const PLANS = [
  { value: 'solo', label: 'Solo', description: 'One seat.' },
  { value: 'team', label: 'Team', description: 'Up to ten.' },
  { value: 'old', label: 'Legacy', disabled: true },
  { value: 'ent', label: 'Enterprise', icon: <svg data-testid="ent-icon" /> },
]
function LivePlans(props: Partial<React.ComponentProps<typeof RadioCards>>) {
  const [v, setV] = useState<string | undefined>('team')
  return <RadioCards options={PLANS} value={v} onChange={setV} aria-label="Plan" {...props} />
}

describe('RadioCards', () => {
  it('is a radiogroup of radios with one tab stop on the checked card', () => {
    render(<LivePlans />)
    expect(screen.getByRole('radiogroup', { name: 'Plan' })).toBeInTheDocument()
    const radios = screen.getAllByRole('radio')
    expect(radios).toHaveLength(4)
    expect(radios[1]).toHaveAttribute('aria-checked', 'true')
    expect(radios.map((r) => r.tabIndex)).toEqual([-1, 0, -1, -1])
  })

  it('arrow keys move and select, skipping disabled cards and wrapping', async () => {
    const user = userEvent.setup()
    render(<LivePlans />)
    await user.tab()
    expect(screen.getByRole('radio', { name: /Team/ })).toHaveFocus()
    await user.keyboard('{ArrowRight}')
    const ent = screen.getByRole('radio', { name: /Enterprise/ })
    expect(ent).toHaveFocus()
    expect(ent).toHaveAttribute('aria-checked', 'true')
    await user.keyboard('{ArrowDown}')
    expect(screen.getByRole('radio', { name: /Solo/ })).toHaveAttribute('aria-checked', 'true')
    await user.keyboard('{End}')
    expect(ent).toHaveAttribute('aria-checked', 'true')
  })

  it('click selects; nothing chosen puts the tab stop on the first card', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<RadioCards options={PLANS} value={undefined} onChange={onChange} aria-label="Plan" />)
    expect(screen.getAllByRole('radio')[0].tabIndex).toBe(0)
    await user.click(screen.getByRole('radio', { name: /Solo/ }))
    expect(onChange).toHaveBeenCalledWith('solo')
  })

  it('slots: card/cardActive/icon/label/description and root precedence', () => {
    themed(
      { components: { RadioCards: { slots: { root: 'gap-1', card: 's-card', cardActive: 's-active', icon: 's-icon', label: 's-label', description: 's-desc' } } } },
      <LivePlans classNames={{ root: 'gap-3', cardActive: 'c-active' }} className="gap-5" value="ent" />,
    )
    const group = screen.getByRole('radiogroup')
    expect(cls(group)).toContain('gap-5')
    expect(cls(group)).not.toContain('gap-3')
    const ent = screen.getByRole('radio', { name: /Enterprise/ })
    expect(cls(ent)).toEqual(expect.arrayContaining(['s-card', 's-active', 'c-active']))
    expect(cls(screen.getByRole('radio', { name: /Solo/ }))).not.toContain('s-active')
    expect(cls(screen.getByTestId('ent-icon').parentElement)).toContain('s-icon')
    expect(cls(screen.getByText('Solo'))).toContain('s-label')
    expect(cls(screen.getByText('One seat.'))).toContain('s-desc')
  })
})

describe('classNames — per-instance slots on the 0.4.4/0.4.5 components', () => {
  const items = [
    { id: 'a', label: 'A' },
    { id: 'b', label: 'B' },
  ]

  it('SegmentedControl: theme slot, then classNames, then className on the root', () => {
    themed(
      { components: { SegmentedControl: { slots: { root: 'bg-surface', indicator: 'bg-accent' } } } },
      <SegmentedControl items={items} value="a" onChange={vi.fn()} classNames={{ root: 'bg-input', indicator: 'bg-ink' }} />,
    )
    const root = screen.getByRole('tablist')
    expect(cls(root)).toContain('bg-input')
    expect(cls(root)).not.toContain('bg-surface')
    const tile = screen.getAllByRole('tab')[0].querySelector('span[aria-hidden]')
    expect(cls(tile)).toContain('bg-ink')
    expect(cls(tile)).not.toContain('bg-accent')
  })

  it('classNames alone (no theme) still applies', () => {
    render(<SegmentedControl items={items} value="a" onChange={vi.fn()} classNames={{ option: 'c-option' }} className="c-root" />)
    expect(cls(screen.getAllByRole('tab')[1])).toContain('c-option')
    expect(cls(screen.getByRole('tablist'))).toContain('c-root')
  })

  it('className beats classNames.root', () => {
    const { container } = render(<Tabs items={items} value="a" onChange={vi.fn()} classNames={{ root: 'border-b-0' }} className="border-b-4" />)
    expect(cls(container.firstElementChild)).toContain('border-b-4')
    expect(cls(container.firstElementChild)).not.toContain('border-b-0')
  })

  it('reaches Modal, Dropdown, EmptyState, Stat, ProgressBar, Popover parts', () => {
    render(
      <>
        <Modal open onClose={vi.fn()} title="T" classNames={{ title: 'c-title' }} />
        <Dropdown value="a" onChange={vi.fn()} options={[{ value: 'a', label: 'A' }]} aria-label="dd" classNames={{ trigger: 'c-trigger' }} />
        <EmptyState title="E" classNames={{ title: 'c-etitle' }} />
        <Stat label="S" value="1" classNames={{ value: 'c-value' }} />
        <ProgressBar value={1} classNames={{ fill: 'c-fill' }} />
        <Popover trigger={({ toggle }) => <button onClick={toggle}>open</button>} classNames={{ panel: 'c-panel' }}>
          {() => <MenuItem classNames={{ item: 'c-item' }}>Item</MenuItem>}
        </Popover>
      </>,
    )
    expect(cls(screen.getByText('T'))).toContain('c-title')
    expect(cls(screen.getByRole('button', { name: 'dd' }))).toContain('c-trigger')
    expect(cls(screen.getByText('E'))).toContain('c-etitle')
    expect(cls(screen.getByText('1'))).toContain('c-value')
    expect(cls(screen.getByRole('progressbar').firstElementChild)).toContain('c-fill')
    fireEvent.click(screen.getByText('open'))
    const item = screen.getByText('Item').closest('button')!
    expect(cls(item)).toContain('c-item')
    expect(cls(item.parentElement)).toContain('c-panel')
  })
})
