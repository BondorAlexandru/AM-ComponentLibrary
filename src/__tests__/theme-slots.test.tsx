/**
 * Theme slots — classes for the *inside* of a compound component, set once in
 * `AmUiProvider`. Three promises, each pinned here:
 *
 *   (a) no theme → the exact class strings v0.4.3 rendered. The CMS sets no
 *       theme and must not move by a byte.
 *   (b) a slot lands on the element it names, and only that one.
 *   (c) the call site still wins: default → theme slot → call site.
 */

import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { AmUiProvider, type AmUiTheme } from '../theme.js'
import { Drawer, Modal } from '../primitives/Overlay.js'
import { SegmentedControl, Tabs } from '../primitives/Tabs.js'
import { MenuItem, MenuLabel, MenuSeparator, Popover } from '../primitives/Popover.js'
import { Dropdown } from '../primitives/Dropdown.js'
import { ConfirmDialog } from '../primitives/ConfirmDialog.js'

const items = [
  { id: 'a', label: 'Alpha' },
  { id: 'b', label: 'Beta' },
]
const options = [
  { value: 'a', label: 'Alpha' },
  { value: 'b', label: 'Beta' },
  { value: 'c', label: 'Gamma' },
]

function withTheme(theme: AmUiTheme, node: React.ReactNode) {
  return <AmUiProvider theme={theme}>{node}</AmUiProvider>
}
function classes(el: Element | null) {
  return (el?.getAttribute('class') ?? '').split(/\s+/).filter(Boolean)
}
const dialog = () => screen.getByRole('dialog')
/** Modal's panel is the second child of the dialog root (the first is the scrim). */
const modalParts = () => {
  const root = dialog()
  const scrim = root.children[0]
  const panel = root.children[1]
  return {
    scrim,
    panel,
    header: panel.querySelector('header')!,
    title: panel.querySelector('h2')!,
    description: panel.querySelector('p')!,
    body: panel.children[1],
    footer: panel.querySelector('footer')!,
    close: screen.getByLabelText('Close'),
  }
}

describe('(a) no theme — v0.4.3 class strings, exactly', () => {
  it('Modal', () => {
    render(<Modal open onClose={vi.fn()} title="T" description="D" footer={<b>f</b>}>body</Modal>)
    const p = modalParts()
    expect(p.scrim.getAttribute('class')).toBe('absolute inset-0 bg-[rgba(10,10,15,0.4)]')
    expect(p.panel.getAttribute('class')).toBe(
      'bg-surface text-ink rounded-card relative flex max-h-[88vh] w-full flex-col shadow-overlay outline-none max-w-[520px]',
    )
    expect(p.header.getAttribute('class')).toBe('flex items-start justify-between gap-4 px-6 pt-5 pb-4')
    expect(p.title.getAttribute('class')).toBe('text-[17px] font-semibold tracking-[-0.01em]')
    expect(p.description.getAttribute('class')).toBe('text-ink-2 mt-1 text-[13px] leading-relaxed')
    expect(p.body.getAttribute('class')).toBe('overflow-y-auto px-6 pb-2')
    expect(p.footer.getAttribute('class')).toBe('border-hairline flex items-center justify-end gap-2 border-t px-6 py-4')
    // The default close glyph is still the library's X at 16px.
    expect(p.close.querySelector('svg')?.getAttribute('width')).toBe('16')
  })

  it('Drawer', () => {
    render(<Drawer open onClose={vi.fn()} label="L">x</Drawer>)
    const root = dialog()
    expect(root.children[0].getAttribute('class')).toBe('absolute inset-0 bg-[rgba(10,10,15,0.4)]')
    expect(root.children[1].getAttribute('class')).toBe(
      'bg-canvas text-ink relative flex h-full w-full flex-col shadow-overlay outline-none max-w-[min(1120px,94vw)]',
    )
  })

  it('Tabs', () => {
    const { container } = render(<Tabs items={items} value="a" onChange={vi.fn()} />)
    expect(container.firstElementChild!.getAttribute('class')).toBe('border-hairline border-b')
    expect(screen.getByRole('tablist').getAttribute('class')).toBe(
      '-mb-px flex min-w-0 items-center gap-4 overflow-x-auto [scrollbar-width:none] sm:gap-6 [&::-webkit-scrollbar]:hidden',
    )
    const [active, idle] = screen.getAllByRole('tab')
    expect(classes(active)).toEqual(expect.arrayContaining(['text-accent-text', 'border-transparent']))
    expect(classes(idle)).toEqual(expect.arrayContaining(['text-ink-3', 'border-transparent']))
    expect(active.querySelector('span[aria-hidden]')!.getAttribute('class')).toBe('bg-accent absolute inset-x-0 -bottom-0.5 h-0.5')
  })

  it('SegmentedControl, both modes', () => {
    const { unmount } = render(<SegmentedControl items={items} value="a" onChange={vi.fn()} />)
    expect(screen.getByRole('tablist').getAttribute('class')).toBe('flex min-w-0 flex-wrap items-center gap-1')
    expect(screen.getAllByRole('tab')[0].querySelector('span[aria-hidden]')!.getAttribute('class')).toBe(
      'absolute inset-0 -z-10 bg-ink rounded-pill',
    )
    unmount()
    render(<SegmentedControl items={items} value="a" onChange={vi.fn()} variant="boxed" />)
    expect(screen.getByRole('tablist').getAttribute('class')).toBe(
      'inline-flex min-w-0 items-center rounded-[8px] border border-hairline bg-input gap-[2px] p-[4px]',
    )
    expect(screen.getAllByRole('tab')[0].querySelector('span[aria-hidden]')!.getAttribute('class')).toBe(
      'absolute inset-0 -z-10 bg-accent-soft rounded-[6px]',
    )
  })

  it('Popover and its menu parts', () => {
    render(
      <Popover trigger={({ toggle }) => <button onClick={toggle}>open</button>}>
        {() => (
          <>
            <MenuLabel>Label</MenuLabel>
            <MenuItem>Item</MenuItem>
            <MenuSeparator />
          </>
        )}
      </Popover>,
    )
    fireEvent.click(screen.getByText('open'))
    const label = screen.getByText('Label')
    const panel = label.parentElement!
    expect(panel.getAttribute('class')).toBe(
      'bg-surface border-hairline absolute z-40 mt-2 overflow-hidden rounded-card border p-1.5 shadow-raised left-0 w-56',
    )
    expect(label.getAttribute('class')).toBe(
      'text-ink-3 px-2.5 pt-2 pb-1 text-[10.5px] font-semibold tracking-[0.06em] uppercase',
    )
    expect(panel.lastElementChild!.getAttribute('class')).toBe('bg-hairline my-1.5 h-px')
  })

  it('Dropdown trigger, panel and options', () => {
    render(<Dropdown value="b" onChange={vi.fn()} options={options} aria-label="Pick" />)
    const trigger = screen.getByRole('button', { name: 'Pick' })
    expect(trigger.getAttribute('class')).toBe(
      'inline-flex items-center gap-1.5 disabled:opacity-60 disabled:cursor-not-allowed h-[var(--am-h-control-md,34px)] w-full rounded-[var(--am-radius-control,8px)] border border-line bg-input pl-[10px] pr-[8px] text-[12.5px] text-ink hover:border-accent/60 focus-visible:outline-none focus-visible:border-accent transition-colors',
    )
    fireEvent.click(trigger)
    const listbox = screen.getByRole('listbox')
    expect(listbox.getAttribute('class')).toBe(
      'z-[110] max-h-[280px] overflow-y-auto rounded-[var(--am-radius-panel,10px)] border border-hairline bg-surface p-[6px] shadow-[0_8px_12px_rgba(0,0,0,0.25)] flex flex-col gap-[2px] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden',
    )
    const selected = screen.getByRole('option', { name: 'Beta' })
    expect(selected.getAttribute('class')).toBe(
      'flex w-full items-center gap-2 rounded-[var(--am-radius-control,8px)] px-[10px] py-[7px] text-left text-[13px] transition-colors disabled:opacity-40 bg-accent-soft text-accent-text font-medium',
    )
  })
})

const SLOT_THEME: AmUiTheme = {
  components: {
    Modal: {
      slots: {
        scrim: 'slot-scrim',
        panel: 'slot-panel',
        header: 'slot-header',
        title: 'slot-title',
        description: 'slot-description',
        body: 'slot-body',
        footer: 'slot-footer',
        close: 'slot-close',
      },
    },
    Drawer: { slots: { scrim: 'slot-dscrim', panel: 'slot-dpanel' } },
    Tabs: { slots: { root: 'slot-root', list: 'slot-list', tab: 'slot-tab', tabActive: 'slot-active', indicator: 'slot-ind' } },
    SegmentedControl: {
      slots: {
        root: 'slot-root',
        option: 'slot-option',
        optionActive: 'slot-active',
        indicator: 'slot-ind',
        pillRoot: 'slot-pill-root',
        boxedRoot: 'slot-boxed-root',
        boxedOptionActive: 'slot-boxed-active',
      },
    },
    Popover: { slots: { panel: 'slot-panel', item: 'slot-item', itemActive: 'slot-iactive', label: 'slot-label', separator: 'slot-sep' } },
    Dropdown: { slots: { trigger: 'slot-trigger', panel: 'slot-panel', option: 'slot-option', optionActive: 'slot-active', optionHighlighted: 'slot-hl' } },
  },
}

describe('(b) slots land on the element they name', () => {
  it('Modal — every slot, on its own element', () => {
    render(withTheme(SLOT_THEME, <Modal open onClose={vi.fn()} title="T" description="D" footer={<b>f</b>}>body</Modal>))
    const p = modalParts()
    for (const [name, el] of Object.entries(p)) {
      expect(classes(el), name).toContain(`slot-${name}`)
    }
    // …and still carries its own defaults.
    expect(classes(p.header)).toContain('px-6')
  })

  it('Drawer', () => {
    render(withTheme(SLOT_THEME, <Drawer open onClose={vi.fn()} label="L">x</Drawer>))
    expect(classes(dialog().children[0])).toContain('slot-dscrim')
    expect(classes(dialog().children[1])).toContain('slot-dpanel')
  })

  it('Tabs — tabActive and indicator only on the selected tab', () => {
    const { container } = render(withTheme(SLOT_THEME, <Tabs items={items} value="a" onChange={vi.fn()} />))
    expect(classes(container.firstElementChild)).toContain('slot-root')
    expect(classes(screen.getByRole('tablist'))).toContain('slot-list')
    const [active, idle] = screen.getAllByRole('tab')
    expect(classes(active)).toEqual(expect.arrayContaining(['slot-tab', 'slot-active']))
    expect(classes(idle)).toContain('slot-tab')
    expect(classes(idle)).not.toContain('slot-active')
    expect(classes(active.querySelector('span[aria-hidden]'))).toContain('slot-ind')
  })

  it('SegmentedControl — shared slots in both modes, mode slots only in theirs', () => {
    const { unmount } = render(withTheme(SLOT_THEME, <SegmentedControl items={items} value="a" onChange={vi.fn()} />))
    let root = screen.getByRole('tablist')
    expect(classes(root)).toEqual(expect.arrayContaining(['slot-root', 'slot-pill-root']))
    expect(classes(root)).not.toContain('slot-boxed-root')
    let [active, idle] = screen.getAllByRole('tab')
    expect(classes(active)).toEqual(expect.arrayContaining(['slot-option', 'slot-active']))
    expect(classes(active)).not.toContain('slot-boxed-active')
    expect(classes(idle)).not.toContain('slot-active')
    expect(classes(active.querySelector('span[aria-hidden]'))).toContain('slot-ind')
    unmount()

    render(withTheme(SLOT_THEME, <SegmentedControl items={items} value="a" onChange={vi.fn()} variant="boxed" />))
    root = screen.getByRole('tablist')
    expect(classes(root)).toEqual(expect.arrayContaining(['slot-root', 'slot-boxed-root']))
    expect(classes(root)).not.toContain('slot-pill-root')
    ;[active, idle] = screen.getAllByRole('tab')
    expect(classes(active)).toEqual(expect.arrayContaining(['slot-active', 'slot-boxed-active']))
    expect(classes(idle)).not.toContain('slot-boxed-active')
  })

  it('Popover — panel, items, label, separator', () => {
    render(
      withTheme(
        SLOT_THEME,
        <Popover trigger={({ toggle }) => <button onClick={toggle}>open</button>}>
          {() => (
            <>
              <MenuLabel>Label</MenuLabel>
              <MenuItem active>On</MenuItem>
              <MenuItem>Off</MenuItem>
              <MenuSeparator />
            </>
          )}
        </Popover>,
      ),
    )
    fireEvent.click(screen.getByText('open'))
    const label = screen.getByText('Label')
    const panel = label.parentElement!
    expect(classes(panel)).toContain('slot-panel')
    expect(classes(label)).toContain('slot-label')
    expect(classes(panel.lastElementChild)).toContain('slot-sep')
    const on = screen.getByText('On').closest('button')
    const off = screen.getByText('Off').closest('button')
    expect(classes(on)).toEqual(expect.arrayContaining(['slot-item', 'slot-iactive']))
    expect(classes(off)).toContain('slot-item')
    expect(classes(off)).not.toContain('slot-iactive')
  })

  it('Dropdown — trigger, panel, selected and highlighted options', () => {
    render(withTheme(SLOT_THEME, <Dropdown value="b" onChange={vi.fn()} options={options} aria-label="Pick" />))
    const trigger = screen.getByRole('button', { name: 'Pick' })
    expect(classes(trigger)).toEqual(expect.arrayContaining(['slot-trigger', 'bg-input']))
    fireEvent.click(trigger)
    expect(classes(screen.getByRole('listbox'))).toContain('slot-panel')
    const selected = screen.getByRole('option', { name: 'Beta' })
    expect(classes(selected)).toEqual(expect.arrayContaining(['slot-option', 'slot-active']))
    fireEvent.mouseEnter(screen.getByRole('option', { name: 'Gamma' }))
    const gamma = screen.getByRole('option', { name: 'Gamma' })
    expect(classes(gamma)).toEqual(expect.arrayContaining(['slot-option', 'slot-hl']))
    expect(classes(gamma)).not.toContain('slot-active')
    expect(classes(screen.getByRole('option', { name: 'Alpha' }))).not.toContain('slot-hl')
  })

  it('ConfirmDialog renders unchanged under a Modal theme (it is not built on Modal)', () => {
    const markup = () =>
      screen.getByRole('alertdialog').parentElement!.outerHTML.replace(/style="[^"]*"/g, '').replace(/_r_[0-9a-z]+_/g, 'ID')
    const { unmount } = render(<ConfirmDialog isOpen onClose={vi.fn()} onConfirm={vi.fn()} title="T" message="M" />)
    const plain = markup()
    unmount()
    render(withTheme(SLOT_THEME, <ConfirmDialog isOpen onClose={vi.fn()} onConfirm={vi.fn()} title="T" message="M" />))
    expect(markup()).toBe(plain)
  })
})

describe('(c) the call site still wins', () => {
  const conflicting: AmUiTheme = {
    components: {
      Modal: { slots: { panel: 'rounded-none' } },
      Drawer: { slots: { panel: 'bg-surface' } },
      Tabs: { slots: { root: 'border-b-0' } },
      SegmentedControl: { slots: { root: 'gap-4' } },
      Dropdown: { slots: { trigger: 'h-12' } },
    },
  }

  it('Modal panel', () => {
    render(withTheme(conflicting, <Modal open onClose={vi.fn()} title="T" className="rounded-full" />))
    const c = classes(dialog().children[1])
    expect(c).toContain('rounded-full')
    expect(c).not.toContain('rounded-none')
  })

  it('Drawer panel', () => {
    render(withTheme(conflicting, <Drawer open onClose={vi.fn()} className="bg-input">x</Drawer>))
    const c = classes(dialog().children[1])
    expect(c).toContain('bg-input')
    expect(c).not.toContain('bg-surface')
  })

  it('Tabs root', () => {
    const { container } = render(withTheme(conflicting, <Tabs items={items} value="a" onChange={vi.fn()} className="border-b-4" />))
    const c = classes(container.firstElementChild)
    expect(c).toContain('border-b-4')
    expect(c).not.toContain('border-b-0')
  })

  it('SegmentedControl root', () => {
    render(withTheme(conflicting, <SegmentedControl items={items} value="a" onChange={vi.fn()} className="gap-8" />))
    const c = classes(screen.getByRole('tablist'))
    expect(c).toContain('gap-8')
    expect(c).not.toContain('gap-4')
  })

  it('Dropdown trigger — a call-site className still replaces the field look, and beats the slot', () => {
    render(withTheme(conflicting, <Dropdown value="a" onChange={vi.fn()} options={options} aria-label="Pick" className="h-8" />))
    const c = classes(screen.getByRole('button', { name: 'Pick' }))
    expect(c).toContain('h-8')
    expect(c).not.toContain('h-12')
    expect(c).not.toContain('bg-input')
  })
})

describe('Modal closeIcon', () => {
  it('takes a prop', () => {
    render(<Modal open onClose={vi.fn()} title="T" closeIcon={<span data-testid="mine" />} />)
    expect(screen.getByLabelText('Close').querySelector('[data-testid="mine"]')).not.toBeNull()
  })

  it('takes a theme default, which the call site can override', () => {
    const theme: AmUiTheme = { components: { Modal: { defaultProps: { closeIcon: <span data-testid="themed" /> } } } }
    const { unmount } = render(withTheme(theme, <Modal open onClose={vi.fn()} title="T" />))
    expect(screen.getByTestId('themed')).toBeInTheDocument()
    unmount()
    render(withTheme(theme, <Modal open onClose={vi.fn()} title="T" closeIcon={<span data-testid="local" />} />))
    expect(screen.getByTestId('local')).toBeInTheDocument()
    expect(screen.queryByTestId('themed')).toBeNull()
  })

  it('theme className reaches the panel, under the call site', () => {
    render(withTheme({ components: { Modal: { className: 'rounded-none' } } }, <Modal open onClose={vi.fn()} title="T" />))
    expect(classes(dialog().children[1])).toContain('rounded-none')
  })
})
