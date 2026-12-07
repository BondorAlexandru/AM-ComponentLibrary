import { useState } from 'react'
import { AmUiProvider, Badge, SegmentedControl, Stepper, Tabs } from '@am/ui'
import { BarChart3, FileText, Image, Moon, Settings, Sun } from '@am/ui/icons'
import type { DocEntry } from '../types.ts'

type TabId = 'overview' | 'traffic' | 'content' | 'locked'

const TAB_ITEMS = [
  { id: 'overview' as TabId, label: 'Overview' },
  { id: 'traffic' as TabId, label: 'Traffic' },
  { id: 'content' as TabId, label: 'Content' },
  { id: 'locked' as TabId, label: 'Locked', disabled: true },
]

function LiveTabs(props: Partial<Parameters<typeof Tabs<TabId>>[0]>) {
  const [value, setValue] = useState<TabId>('overview')
  return <Tabs items={TAB_ITEMS} value={value} onChange={setValue} aria-label="Sections" {...props} />
}

function LiveSegmented(props: Partial<Parameters<typeof SegmentedControl<TabId>>[0]>) {
  const [value, setValue] = useState<TabId>('overview')
  return (
    <SegmentedControl
      items={TAB_ITEMS.slice(0, 3)}
      value={value}
      onChange={setValue}
      aria-label="Views"
      {...props}
    />
  )
}

function IconOnlySegmented() {
  const [value, setValue] = useState<'dark' | 'light'>('dark')
  return (
    <SegmentedControl
      variant="boxed"
      size="sm"
      aria-label="Theme"
      value={value}
      onChange={setValue}
      items={[
        { id: 'dark', icon: <Moon className="h-[13px] w-[13px]" />, label: <span className="sr-only">Dark theme</span> },
        { id: 'light', icon: <Sun className="h-[13px] w-[13px]" />, label: <span className="sr-only">Light theme</span> },
      ]}
    />
  )
}

export const tabsEntry: DocEntry = {
  id: 'tabs',
  name: 'Tabs & SegmentedControl',
  group: 'Navigation',
  origin: 'cms',
  covers: ['Tabs', 'SegmentedControl'],
  requires: ['--radius-pill'],
  imports: "import { Tabs, SegmentedControl } from '@am/ui'",
  summary:
    'Two ways to switch between sibling views, and they are not interchangeable. `Tabs` is the underline row for page-level sections. `SegmentedControl` is the pill group for switching a view inside a panel, where an underline would compete with the panel’s own borders. Underline to navigate a page, pills to filter a panel.',
  props: [
    {
      title: 'Both',
      rows: [
        { name: 'items', type: 'TabItem[]', required: true, note: '{ id, label, icon?, badge?, disabled? }. id is what onChange reports back.' },
        { name: 'value', type: 'string', required: true, note: 'Controlled. Neither component holds its own state — a tab that forgets which one is open on re-render is worse than no tabs.' },
        { name: 'onChange', type: '(id) => void', required: true, note: 'Receives the item’s id. Typed to the union of your ids, so a typo is a compile error.' },
        { name: 'aria-label', type: 'string', note: 'Names the tablist. Set it when a page has more than one.' },
        { name: 'size', type: "'sm' | 'md'", default: "'md'", note: 'Tabs: 13px/14px with tighter padding. SegmentedControl: 12px/12.5px (pill), or 12px/13px in a 32px tray (boxed).' },
        { name: 'roving', type: 'boolean', default: 'false', note: '0.4.7. The WAI-ARIA keyboard model: one tab stop (the selected item); Left/Right (and Up/Down), Home/End move, wrap at the ends, skip disabled items, and select as they move. Off by default so the CMS keeps today’s behaviour; turn it on app-wide with theme.components.Tabs / SegmentedControl .defaultProps.roving.' },
        { name: 'classNames', type: 'SlotClassNames<…Slot>', note: '0.4.6. Per-instance slot classes, after the theme’s.' },
      ],
    },
    {
      title: 'SegmentedControl only',
      rows: [
        { name: 'variant', type: "'pill' | 'boxed'", default: "'pill'", note: 'pill is the AM Campaigns treatment: an ink pill travelling along an open row. boxed is the CMS one: a bordered bg-input tray with an accent-soft tile for the active segment, as in the insights range picker, the heat-map filters and the theme toggle.' },
      ],
    },
    {
      title: 'Theme slots — theme.components.Tabs.slots',
      rows: [
        { name: 'root', type: 'ClassValue', note: 'The outer hairline row. Before the call-site className.' },
        { name: 'list', type: 'ClassValue', note: 'The scrolling tablist inside it — gaps and alignment live here.' },
        { name: 'tab', type: 'ClassValue', note: 'Every tab button.' },
        { name: 'tabActive', type: 'ClassValue', note: 'Added on top of tab for the selected one.' },
        { name: 'indicator', type: 'ClassValue', note: 'The sliding underline. Only rendered while motion is on; with motion off the active tab’s own border is the underline, so style tabActive too.' },
      ],
    },
    {
      title: 'Theme slots — theme.components.SegmentedControl.slots',
      rows: [
        { name: 'root / option / optionActive / indicator', type: 'ClassValue', note: 'The tray, every segment, the selected segment (on top of option), and the moving active tile. Apply in both modes.' },
        { name: 'pillRoot / pillOption / pillOptionActive / pillIndicator', type: 'ClassValue', note: 'The same four, only when variant="pill", merged after the unprefixed one. For an app that styles its two modes differently.' },
        { name: 'boxedRoot / boxedOption / boxedOptionActive / boxedIndicator', type: 'ClassValue', note: 'The same four, only when variant="boxed".' },
      ],
    },
  ],
  notes: [
    'Both indicators slide. The underline and the pill are single motion.span elements carrying a layoutId, so switching tabs animates the marker from the old tab to the new one on the snappy spring instead of repainting it. Nothing else moves — the labels only change colour.',
    'layoutId is built from useId(), so it is unique per instance. Two tab bars sharing one id would animate into each other — clicking in the first would slide the second’s underline across the page to meet it. There is a specimen of two bars side by side below; they ignore each other.',
    'With motion on, the active tab’s border-b is transparent and the sliding span *is* the underline; the active pill likewise comes from the span rather than a bg-ink class. With theme.motion.enabled: false the classes take over instead, so the marker is in the right place on frame one either way.',
    'The CMS had this underline row written out by hand in four places — app/page.tsx, ProjectDashboardClient, ChatbotAdminClient and ComponentWorkbench — with small drifts. The version with role="tablist"/aria-selected and a focus ring won.',
    'Tabs widens its hit area with a ::before pseudo-element rather than padding, because padding would push the text away from the underline it is supposed to sit on.',
    'Arrow-key roving focus is opt-in (roving, 0.4.7). Without it every item is its own tab stop and arrows do nothing — what the CMS ships, kept so its behaviour does not move. With it, focus and selection move together (automatic activation). The roles are unchanged: both stay role="tablist"/"tab" with aria-selected, which is right for Tabs and acceptable for SegmentedControl as a view switcher; nothing renders a tabpanel, so there is no aria-controls.',
    'variant="boxed" needs no --radius-pill: its radii are literal (8px tray, 6px tile), so the CMS adopts it without a new token. The sliding tile is the same layoutId span, recoloured accent-soft.',
    'For icon-only segments such as the theme toggle, pass the glyph as icon and an sr-only label so each tab keeps a name.',
    'SegmentedControl’s active pill is `bg-ink text-canvas` — ink-on-canvas inverts with the theme, so it is near-black on light and near-white on dark. Check it in both.',
    'Theme slots (0.4.4) restyle the tray, the segments and the moving tile without forking. Unset, nothing changes. The indicator only exists while motion is on — with theme.motion.enabled: false the active background comes from the segment’s own class, so style optionActive as well. A live specimen is under Foundations → Customising.',
  ],
  states: [
    {
      title: 'Keyboard — roving',
      note: 'Tab into a row, then use the arrow keys, Home and End. “Locked” is disabled and is skipped. The off specimen is the default: Tab walks through every item instead.',
      cols: 1,
      items: [
        { label: 'Tabs roving', wide: true, node: <div className="w-full"><LiveTabs roving aria-label="Roving tabs" /></div> },
        { label: 'SegmentedControl roving (pill)', wide: true, node: <LiveSegmented roving items={TAB_ITEMS} aria-label="Roving pills" /> },
        { label: 'SegmentedControl roving (boxed)', wide: true, node: <LiveSegmented roving variant="boxed" items={TAB_ITEMS} aria-label="Roving boxed" /> },
        { label: 'roving off (default)', wide: true, node: <LiveSegmented items={TAB_ITEMS} aria-label="Not roving" /> },
      ],
    },
    {
      title: 'The sliding indicator',
      note: 'Click between tabs rather than looking at a screenshot: the marker travels. Jump from the first tab to the last to see the full distance, and click fast — a spring picks up an interrupted move from wherever it is, which a tween would not.',
      cols: 1,
      items: [
        { label: 'Tabs — the underline travels', wide: true, node: <div className="w-full"><LiveTabs /></div> },
        { label: 'SegmentedControl — the pill travels', wide: true, node: <div className="w-full"><LiveSegmented items={TAB_ITEMS.slice(0, 3)} /></div> },
        {
          label: 'two bars on one page ignore each other',
          note: 'The failure layoutId + useId() prevents: with a shared id, clicking in the top row would drag the bottom row’s marker across to meet it. Click in one and watch the other.',
          wide: true,
          node: (
            <div className="flex w-full flex-col gap-5">
              <LiveTabs aria-label="First bar" />
              <LiveTabs aria-label="Second bar" />
              <div className="flex flex-wrap gap-6"><LiveSegmented /><LiveSegmented /></div>
            </div>
          ),
        },
        {
          label: 'with motion off',
          note: 'AmUiProvider theme={{ motion: { enabled: false } }} — the marker jumps rather than sliding, and comes from the class rather than the span. Both land in the same place.',
          wide: true,
          node: (
            <AmUiProvider theme={{ motion: { enabled: false } }}>
              <div className="flex w-full flex-col gap-5">
                <LiveTabs aria-label="Motion off" />
                <LiveSegmented />
              </div>
            </AmUiProvider>
          ),
        },
      ],
    },
    {
      title: 'SegmentedControl — variant="boxed"',
      note: 'The CMS tray. Same props and sliding marker; only the chrome differs.',
      cols: 3,
      items: [
        { label: 'boxed, md', node: <LiveSegmented variant="boxed" /> },
        { label: 'boxed, sm', note: '32px tray, the bar-control height.', node: <LiveSegmented variant="boxed" size="sm" /> },
        { label: 'boxed, icon-only', note: 'Labels are sr-only.', node: <IconOnlySegmented /> },
        { label: 'pill, for comparison', node: <LiveSegmented /> },
      ],
    },
    {
      title: 'Tabs',
      cols: 1,
      items: [
        { label: 'default', note: 'Click through them; the third is disabled.', wide: true, node: <div className="w-full"><LiveTabs /></div> },
        { label: 'size="sm"', wide: true, node: <div className="w-full"><LiveTabs size="sm" /></div> },
        { label: 'with icons', wide: true, node: <IconTabs /> },
        { label: 'with badges', note: 'A count that rides along with the label.', wide: true, node: <BadgeTabs /> },
        { label: 'overflows by scrolling', note: 'Narrow container — the row scrolls horizontally with the scrollbar hidden, rather than wrapping.', wide: true, node: <div className="w-full max-w-xs"><ManyTabs /></div> },
      ],
    },
    {
      title: 'SegmentedControl',
      cols: 1,
      items: [
        { label: 'default', wide: true, node: <div className="w-full"><LiveSegmented /></div> },
        { label: 'size="sm"', wide: true, node: <div className="w-full"><LiveSegmented size="sm" /></div> },
        { label: 'with a disabled item', wide: true, node: <div className="w-full"><LiveSegmented items={TAB_ITEMS} /></div> },
        { label: 'in a panel header', note: 'The context it exists for — an underline here would fight the panel border.', wide: true, node: (
          <div className="bg-surface border-hairline w-full rounded-[12px] border p-4">
            <div className="mb-3 flex items-center justify-between gap-3">
              <h4 className="text-ink text-[14px] font-semibold">Feedback</h4>
              <LiveSegmented />
            </div>
            <p className="text-ink-2 text-[13px]">Panel body.</p>
          </div>
        ) },
      ],
    },
  ],
}

function IconTabs() {
  const [value, setValue] = useState('overview')
  return (
    <div className="w-full">
      <Tabs
        items={[
          { id: 'overview', label: 'Overview', icon: <BarChart3 className="h-4 w-4" /> },
          { id: 'content', label: 'Content', icon: <FileText className="h-4 w-4" /> },
          { id: 'media', label: 'Media', icon: <Image className="h-4 w-4" /> },
          { id: 'settings', label: 'Settings', icon: <Settings className="h-4 w-4" /> },
        ]}
        value={value}
        onChange={setValue}
        aria-label="With icons"
      />
    </div>
  )
}

function BadgeTabs() {
  const [value, setValue] = useState('open')
  return (
    <div className="w-full">
      <Tabs
        items={[
          { id: 'open', label: 'Open', badge: <Badge size="sm" variant="primary">4</Badge> },
          { id: 'resolved', label: 'Resolved', badge: <Badge size="sm">18</Badge> },
        ]}
        value={value}
        onChange={setValue}
        aria-label="With badges"
      />
    </div>
  )
}

function ManyTabs() {
  const [value, setValue] = useState('t0')
  return (
    <Tabs
      items={Array.from({ length: 8 }, (_, i) => ({ id: `t${i}`, label: `Section ${i + 1}` }))}
      value={value}
      onChange={setValue}
      aria-label="Many"
    />
  )
}

const STEPS = [
  { label: 'Method', hint: 'How it arrives' },
  { label: 'Details', hint: 'Brief and deadline' },
  { label: 'Review', hint: 'Check and send' },
]

function LiveStepper({ size }: { size?: 'sm' | 'md' }) {
  const [current, setCurrent] = useState(1)
  return (
    <div className="w-full">
      <Stepper steps={STEPS} current={current} onGo={setCurrent} size={size} />
      <div className="mt-3 flex gap-2">
        <button
          onClick={() => setCurrent((c) => Math.max(0, c - 1))}
          className="rounded bg-zinc-800 px-2 py-1 text-[11.5px] text-zinc-200"
        >
          Back
        </button>
        <button
          onClick={() => setCurrent((c) => Math.min(STEPS.length - 1, c + 1))}
          className="rounded bg-zinc-800 px-2 py-1 text-[11.5px] text-zinc-200"
        >
          Next
        </button>
        <span className="self-center text-[11.5px] text-zinc-500">current={current}</span>
      </div>
    </div>
  )
}

export const stepperEntry: DocEntry = {
  id: 'stepper',
  name: 'Stepper',
  group: 'Navigation',
  origin: 'campaigns',
  covers: ['Stepper'],
  imports: "import { Stepper } from '@am/ui'",
  summary:
    'Linear progress through a multi-step flow. Completed steps are clickable to go back; future steps are not. That asymmetry is the whole component — a stepper you can skip forward in is a set of tabs wearing a costume.',
  props: [
    {
      rows: [
        { name: 'steps', type: 'Step[]', required: true, note: '{ label, hint? }. The hint is a second line, shown at size md only.' },
        { name: 'current', type: 'number', required: true, note: 'Zero-based index of the active step. Everything before it counts as done.' },
        { name: 'onGo', type: '(index: number) => void', note: 'Called only for a completed step. Omit it entirely and the stepper is a read-only indicator.' },
        { name: 'size', type: "'sm' | 'md'", default: "'md'", note: 'sm drops to a 20px marker and hides hints.' },
      ],
    },
  ],
  notes: [
    'Both apps had one of these — AM Campaigns in AddContentModal, the CMS in ComponentImportClient — with the same back-only rule.',
    'Completed and active share the accent fill, so "done" and "here" read as one continuous bar rather than three separate states. The label colour is what distinguishes them.',
    'Without onGo every step renders disabled, including completed ones. That is the read-only mode, not a bug — it keeps a decorative stepper out of the tab order.',
  ],
  states: [
    {
      title: 'Progress',
      cols: 1,
      items: [
        { label: 'current={0} — nothing done yet', wide: true, node: <div className="w-full"><Stepper steps={STEPS} current={0} onGo={() => {}} /></div> },
        { label: 'current={1} — one done', wide: true, node: <div className="w-full"><Stepper steps={STEPS} current={1} onGo={() => {}} /></div> },
        { label: 'current={2} — on the last step', wide: true, node: <div className="w-full"><Stepper steps={STEPS} current={2} onGo={() => {}} /></div> },
        { label: 'current={3} — all complete', wide: true, node: <div className="w-full"><Stepper steps={STEPS} current={3} onGo={() => {}} /></div> },
      ],
    },
    {
      title: 'Interaction',
      cols: 1,
      items: [
        { label: 'live — back only', note: 'Step forward with the buttons, then try clicking ahead. Only completed steps respond.', wide: true, node: <LiveStepper /> },
        { label: 'read-only (no onGo)', note: 'Every step disabled — an indicator, not a control.', wide: true, node: <div className="w-full"><Stepper steps={STEPS} current={1} /></div> },
      ],
    },
    {
      title: 'Sizes and shapes',
      cols: 1,
      items: [
        { label: 'size="md" with hints', wide: true, node: <div className="w-full"><Stepper steps={STEPS} current={1} onGo={() => {}} /></div> },
        { label: 'size="sm" — hints suppressed', wide: true, node: <div className="w-full"><Stepper steps={STEPS} current={1} onGo={() => {}} size="sm" /></div> },
        { label: 'without hints', wide: true, node: <div className="w-full"><Stepper steps={[{ label: 'One' }, { label: 'Two' }, { label: 'Three' }]} current={1} onGo={() => {}} /></div> },
        { label: 'two steps', wide: true, node: <div className="w-full"><Stepper steps={[{ label: 'Upload' }, { label: 'Confirm' }]} current={1} onGo={() => {}} /></div> },
        { label: 'five steps', wide: true, node: <div className="w-full"><Stepper steps={['Method', 'Details', 'Creators', 'Schedule', 'Review'].map((label) => ({ label }))} current={2} onGo={() => {}} size="sm" /></div> },
      ],
    },
  ],
}
