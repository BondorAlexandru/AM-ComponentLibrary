import { useState } from 'react'
import { AmUiProvider, Dropdown, Form, RadioCards } from '@am/ui'
import { Building2, User, Users } from '@am/ui/icons'
import type { DocEntry } from '../types.ts'

function LiveRange(props: Partial<React.ComponentProps<typeof Form.Range>> & { initial?: number }) {
  const { initial = 40, ...rest } = props
  const [v, setV] = useState(initial)
  return <div className="w-full"><Form.Range value={v} onChange={setV} label="Engagement floor" formatValue={(n) => `${n}%`} {...rest} /></div>
}

const NICHES = ['beauty', 'fashion', 'fitness', 'food', 'travel', 'tech', 'parenting', 'gaming']

function LiveTags(props: Partial<React.ComponentProps<typeof Form.TagInput>> & { initial?: string[] }) {
  const { initial = ['beauty', 'travel'], ...rest } = props
  const [v, setV] = useState(initial)
  return <div className="w-full"><Form.TagInput value={v} onChange={setV} aria-label="Niches" placeholder="Add a niche…" {...rest} /></div>
}

/** Dropdown and Form.Select are controlled — the docs need real state to show them working. */
function LiveDropdown({ initial = 'b', ...rest }: { initial?: string } & Record<string, unknown>) {
  const [value, setValue] = useState(initial)
  return (
    <Dropdown value={value} onChange={(e) => setValue(e.target.value)} aria-label="Pick a stage" {...rest}>
      <option value="a">Awaiting upload</option>
      <option value="b">In review</option>
      <option value="c">Changes requested</option>
      <option value="d">Approved</option>
      <option value="e">Live</option>
    </Dropdown>
  )
}

function LiveSelect({ size = 'md', error }: { size?: 'sm' | 'md' | 'lg'; error?: boolean }) {
  const [value, setValue] = useState('b')
  return (
    <Form.Select size={size} error={error} value={value} onChange={(e) => setValue(e.target.value)} aria-label="Pick a client">
      <option value="a">Aurelia Skincare</option>
      <option value="b">Northbank Coffee</option>
      <option value="c">Vela Athletics</option>
    </Form.Select>
  )
}

function LiveCheckbox({ label }: { label: string }) {
  const [on, setOn] = useState(false)
  return <Form.Checkbox label={label} checked={on} onChange={(e) => setOn(e.target.checked)} />
}

/** "Some of them" until clicked, then a plain checked box — the select-all gesture. */
function IndeterminateCheckbox() {
  const [state, setState] = useState<'some' | 'all' | 'none'>('some')
  return (
    <Form.Checkbox
      label={state === 'some' ? '2 of 5 selected' : state === 'all' ? 'All 5 selected' : 'None selected'}
      checked={state === 'all'}
      indeterminate={state === 'some'}
      onChange={(e) => setState(e.target.checked ? 'all' : 'none')}
    />
  )
}

/** The form-integration specimen: a label that names the trigger and a required value the browser enforces. */
function RequiredSelectForm() {
  const [value, setValue] = useState('')
  const [submitted, setSubmitted] = useState<string | null>(null)
  return (
    <form
      className="flex w-full max-w-md flex-col gap-2"
      onSubmit={(e) => {
        e.preventDefault()
        setSubmitted(new FormData(e.currentTarget).get('client') as string)
      }}
    >
      <Form.Label htmlFor="docs-required-client" required>Client</Form.Label>
      <Form.Select id="docs-required-client" name="client" required value={value} onChange={(e) => setValue(e.target.value)}>
        <option value="">Choose a client…</option>
        <option value="aurelia">Aurelia Skincare</option>
        <option value="northbank">Northbank Coffee</option>
      </Form.Select>
      <div className="flex items-center gap-3">
        {/* No type, so it submits the form — the point of the specimen. */}
        <Ctl onClick={() => {}}>Submit</Ctl>
        <span className="text-[12px] text-zinc-400">{submitted ? `submitted client=${submitted}` : 'nothing submitted yet'}</span>
      </div>
    </form>
  )
}

function LiveSwitch({ label, initial = false, disabled }: { label?: string; initial?: boolean; disabled?: boolean }) {
  const [on, setOn] = useState(initial)
  return <Form.Switch checked={on} onChange={setOn} label={label} aria-label={label ? undefined : 'Enable'} disabled={disabled} />
}

/** Docs-chrome control — zinc, like the rest of the site chrome, so it stays
 *  legible on all three canvases and never depends on a token. */
function Ctl({ onClick, children, active }: { onClick: () => void; children: React.ReactNode; active?: boolean }) {
  return (
    <button
      onClick={onClick}
      className={`rounded px-2 py-1 text-[11.5px] font-medium ${active ? 'bg-zinc-600 text-zinc-50' : 'bg-zinc-800 text-zinc-200 hover:bg-zinc-700'}`}
    >
      {children}
    </button>
  )
}

/**
 * Validation messages animate on the `collapse` variant, so the field below
 * does not jump when one arrives. The exit is the part worth showing, and the
 * part with a catch: it only plays if the caller keeps `Form.Error` mounted and
 * empties its children. Unmounting the element removes it before anything can
 * animate it away — the same trap as `AnimatePresence` inside the conditional.
 */
function MessageDemo({ kind }: { kind: 'error' | 'hint' }) {
  const [shown, setShown] = useState(true)
  const [alt, setAlt] = useState(false)
  const Msg = kind === 'error' ? Form.Error : Form.Hint
  const first = kind === 'error' ? 'An email address is required.' : 'Lowercase letters, numbers and hyphens.'
  const second = kind === 'error' ? 'That address is already in use.' : 'Changing this changes the public URL.'
  return (
    <div className="w-full">
      <Form.TextInput error={kind === 'error' && shown} defaultValue="" placeholder="hello@example.com" />
      <div className="h-1" />
      {/* Kept mounted; only the children change. */}
      <Msg>{shown ? (alt ? second : first) : ''}</Msg>
      <div className="mt-2 flex flex-wrap gap-2">
        <Ctl onClick={() => setShown((v) => !v)} active={shown}>{shown ? 'Clear it' : 'Show it'}</Ctl>
        <Ctl onClick={() => setAlt((v) => !v)}>Swap the message</Ctl>
      </div>
    </div>
  )
}

/** The failure mode, next to the working version: unmount the element and the
 *  exit never plays, because there is nothing left to animate. */
function MessageUnmountDemo() {
  const [shown, setShown] = useState(true)
  return (
    <div className="w-full">
      <Form.TextInput error={shown} defaultValue="" placeholder="hello@example.com" />
      <div className="h-1" />
      {shown && <Form.Error>Unmounted instead of emptied.</Form.Error>}
      <div className="mt-2">
        <Ctl onClick={() => setShown((v) => !v)} active={shown}>{shown ? 'Clear it' : 'Show it'}</Ctl>
      </div>
    </div>
  )
}

export const formEntry: DocEntry = {
  id: 'form',
  name: 'Form',
  group: 'Forms',
  origin: 'cms',
  frozen: true,
  covers: ['Form'],
  requires: ['--font-display'],
  imports: "import { Form } from '@am/ui'   // Form.Field, Form.Label, Form.TextInput, …",
  summary:
    'A namespace, not a component: Form.Field wraps, Form.Label captions, and the controls fill in. Labels are uppercase tracked micro-captions rather than sentence-case text, which keeps a dense settings panel readable when every row has one.',
  props: [
    {
      title: 'Form.TextInput',
      rows: [
        { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", note: '32 / 40 / 48px. Note md is 40px — taller than a md Button (34px), so they do not align in a row by default.' },
        { name: 'error', type: 'boolean', default: 'false', note: 'Switches the border and focus ring to danger. Pair it with Form.Error for the message.' },
        { name: '…rest', type: 'InputHTMLAttributes', note: 'Everything else passes through — id, name, required, placeholder, type, disabled.' },
      ],
    },
    {
      title: 'Form.Label',
      rows: [
        { name: 'children', type: 'ReactNode', required: true, note: 'The caption. Rendered uppercase with 1.2px tracking.' },
        { name: 'htmlFor', type: 'string', note: 'Associate it with the control’s id. Do this — the label is not nested.' },
        { name: 'required', type: 'boolean', default: 'false', note: 'Appends a danger-coloured asterisk.' },
        { name: 'action', type: 'ReactNode', note: 'Right-aligned slot on the label row — a "Reset" or "Learn more" link.' },
      ],
    },
    {
      title: 'Form.Textarea',
      rows: [
        { name: 'resize', type: "'none' | 'vertical' | 'horizontal' | 'both'", default: "'vertical'", note: 'Vertical by default, which is almost always what you want.' },
        { name: 'error', type: 'boolean', default: 'false', note: 'As TextInput.' },
      ],
    },
    {
      title: 'Form.Select',
      rows: [
        { name: 'children', type: '<option> elements', note: 'Parsed like a native select. It renders the custom Dropdown underneath.' },
        { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", note: 'Matches TextInput heights.' },
        { name: 'onChange', type: '(e: { target: { value } }) => void', note: 'Shaped like a native change event so existing e.target.value handlers keep working.' },
        { name: 'id', type: 'string', note: 'Put on the trigger button, so a Form.Label htmlFor names the control and getByLabel finds it.' },
        { name: 'name / required / form', type: 'string / boolean / string', note: 'Form integration: either of name or required renders a hidden native select that submits the value and validates. Pair required with an empty-value placeholder option.' },
      ],
    },
    {
      title: 'Form.Checkbox / Form.Radio',
      rows: [
        { name: 'label', type: 'ReactNode', note: 'The caption — a string, or a node carrying a hint or a link. Wired with htmlFor to a generated id, or to yours if you pass one.' },
        { name: 'indeterminate', type: 'boolean', default: 'false', note: 'Checkbox only. The "some of them" state for a select-all header. Set as a DOM property, announced as aria-checked="mixed".' },
        { name: 'error', type: 'boolean', default: 'false', note: 'Danger border and focus ring.' },
      ],
    },
    {
      title: 'Form.Switch',
      rows: [
        { name: 'checked', type: 'boolean', required: true, note: 'Controlled. A switch takes effect the moment it flips, so there is no uncontrolled mode.' },
        { name: 'onChange', type: '(checked: boolean) => void', required: true, note: 'Receives the next value, not an event.' },
        { name: 'label', type: 'string', note: 'Visible text to the right, wired with htmlFor. Without it, pass aria-label: a bare toggle has no accessible name.' },
        { name: 'disabled', type: 'boolean', default: 'false', note: '50% opacity, pointer blocked. Use it while the change is saving.' },
      ],
    },
    {
      title: 'Form.Range (0.4.6)',
      rows: [
        { name: 'value', type: 'number', required: true, note: 'Controlled.' },
        { name: 'onChange', type: '(value: number) => void', required: true, note: 'Receives a number, not an event.' },
        { name: 'min / max / step', type: 'number', default: '0 / 100 / 1', note: 'Passed to the native input, so keyboard steps (arrows, Page Up/Down, Home/End) follow them.' },
        { name: 'label', type: 'ReactNode', note: 'Visible label above the track, wired with htmlFor. Without it, pass aria-label.' },
        { name: 'showValue', type: 'boolean', default: 'true with a label', note: 'The formatted value at the end of the label row (aria-hidden — the input announces its own value).' },
        { name: 'formatValue', type: '(value: number) => string', note: 'Formats the visible value and becomes aria-valuetext, so “40%” is read as forty percent, not forty.' },
        { name: 'disabled / id / name / aria-label', type: '…', note: 'Forwarded to the input.' },
        { name: 'thumbSize', type: 'number', default: '16', note: '0.4.7. Drawn thumb diameter in px. Also sizes the native thumb’s hit area and the fill/thumb position maths, so a big thumb still drags exactly to both ends. Resize the thumb with this, not with a slot — a slot moves the drawing but not the hit area. 16 renders the original classes.' },
        { name: 'className / classNames', type: 'string / { root, labelRow, label, value, track, fill, thumb }', note: 'className on the root, last. Slots: components.Range.slots, then classNames.' },
      ],
    },
    {
      title: 'Form.TagInput (0.4.6)',
      rows: [
        { name: 'value', type: 'string[]', required: true, note: 'Controlled.' },
        { name: 'onChange', type: '(value: string[]) => void', required: true, note: 'The next array.' },
        { name: 'placeholder', type: 'string', note: 'Shown only while there are no tags.' },
        { name: 'suggestions', type: 'string[]', note: 'Turns the input into a combobox with a listbox of matches (those already added are left out). ArrowUp/Down move, Enter picks, Escape closes.' },
        { name: 'id / aria-label', type: 'string', note: 'On the text input, so <Form.Label htmlFor> names it.' },
        { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", note: 'Min-heights match Form.TextInput (32/40/48px); the box grows as tags wrap.' },
        { name: 'error / disabled', type: 'boolean', note: 'As TextInput: danger border; 60% opacity.' },
        { name: 'className / classNames', type: 'string / { root, tag, tagRemove, input, listbox, option, optionActive }', note: 'className on the field box, last. Slots: components.TagInput.slots, then classNames.' },
      ],
    },
  ],
  notes: [
    'Form.Error and Form.Hint animate on the collapse variant — height: auto plus a fade, so a message arriving does not jump the field below it. A *changed* message re-animates too: the element is keyed on its text, so swapping the string plays an exit and an enter rather than silently substituting the words.',
    'The exit only plays if the caller keeps the component mounted and empties its children. `{error && <Form.Error>{error}</Form.Error>}` removes the element before anything can animate it away; `<Form.Error>{error}</Form.Error>` with an empty string is the shape that leaves. Both specimens are below, side by side.',
    'Form.Error animates on mount, Form.Hint does not. An error is something that *arrives*, so it earns an entrance wherever it turns up; a hint is usually printed with the field, and eight hints unfolding on page load is a form that looks like it is still loading.',
    'Form.Select forwards id, name, required and form to the Dropdown. id lands on the trigger, so <Form.Label htmlFor> names it; name or required adds a visually hidden native <select> that carries the value, so the surrounding form submits it and `required` gets the browser’s own validation bubble. Without either, no hidden select is rendered.',
    'Form.Checkbox takes a ReactNode label and an `indeterminate` flag. The flag is a DOM property, not an attribute, so the component sets it in an effect and reports aria-checked="mixed" while it is on. A caller-supplied id is honoured and the label follows it.',
    'Form.Switch is a <button role="switch">, not a checkbox input: it submits nothing and flips on click. Use Checkbox inside a form you submit, Switch for a setting that applies immediately (the CMS chatbot enable toggle).',
    'Form.Range and Form.TagInput (0.4.6) are library-original, added for AM Campaigns at the product owner’s request (it uses @am/ui for everything); the CMS does not use them yet. They are new members of the frozen Form namespace — no existing member changed.',
    'Form.Range is a real <input type="range">: the browser does the keyboard, touch and accessibility. The native track is transparent and the native thumb is invisible but keeps its 16px size, so the pointer lands on the drawn thumb. Position comes from two inline custom properties, --am-range-frac (0–1) and --am-range-pct, read by literal classes — Tailwind cannot emit a class for a runtime number (§C.3). Nothing animates; the thumb follows the pointer.',
    'Form.TagInput: Enter or comma adds, pasting “a, b, c” adds three, Backspace in an empty input removes the last tag, and leaving the field adds whatever is still typed. Duplicates are ignored case-insensitively. The suggestions panel needs the tier-2 --shadow-raised token, like Popover.',
    'Form.Label uses font-display. If an app has not mapped --font-display the utility is simply never emitted and labels fall back to the body font — no error, just a quiet difference.',
  ],
  states: [
    {
      title: 'TextInput — sizes',
      cols: 3,
      items: (['sm', 'md', 'lg'] as const).map((s) => ({
        label: `size="${s}"`,
        node: <div className="w-full"><Form.TextInput size={s} placeholder={`Size ${s}`} /></div>,
      })),
    },
    {
      title: 'TextInput — states',
      cols: 3,
      items: [
        { label: 'empty (placeholder)', node: <div className="w-full"><Form.TextInput placeholder="hello@example.com" /></div> },
        { label: 'filled', node: <div className="w-full"><Form.TextInput defaultValue="hello@accessmemory.co" /></div> },
        { label: ':focus', note: 'Click in — border thickens to 1.5px accent with a 2px ring.', node: <div className="w-full"><Form.TextInput placeholder="Click me" /></div> },
        { label: 'error', node: <div className="w-full"><Form.TextInput error defaultValue="not-an-email" /></div> },
        { label: 'disabled', node: <div className="w-full"><Form.TextInput disabled defaultValue="Locked" /></div> },
        { label: 'type="password"', node: <div className="w-full"><Form.TextInput type="password" defaultValue="hunter2hunter2" /></div> },
      ],
    },
    {
      title: 'Label',
      cols: 3,
      items: [
        { label: 'plain', node: <div className="w-full"><Form.Label>Email address</Form.Label></div> },
        { label: 'required', node: <div className="w-full"><Form.Label required>Email address</Form.Label></div> },
        { label: 'with action', node: <div className="w-full"><Form.Label action={<a href="#form" className="text-accent-text">Reset</a>}>Slug</Form.Label></div> },
      ],
    },
    {
      title: 'Textarea',
      cols: 3,
      items: [
        { label: 'default (resize vertical)', node: <div className="w-full"><Form.Textarea rows={3} placeholder="Write the brief…" /></div> },
        { label: "resize='none'", node: <div className="w-full"><Form.Textarea rows={3} resize="none" defaultValue="Fixed size." /></div> },
        { label: 'error', node: <div className="w-full"><Form.Textarea rows={3} error defaultValue="Too short" /></div> },
      ],
    },
    {
      title: 'Select',
      note: 'A custom listbox, not a native select — OS popups cannot be themed. Click one open and check it in the CMS dark theme.',
      cols: 3,
      items: [
        { label: 'size="sm"', node: <div className="w-full"><LiveSelect size="sm" /></div> },
        { label: 'size="md"', node: <div className="w-full"><LiveSelect /></div> },
        { label: 'error', node: <div className="w-full"><LiveSelect error /></div> },
        {
          label: 'labelled + required, in a form',
          wide: true,
          note: 'Click the label — focus lands on the trigger. Submit with nothing chosen — the browser’s own validation bubble, not a custom one.',
          node: <RequiredSelectForm />,
        },
      ],
    },
    {
      title: 'Switch',
      note: 'The knob slides on the 200ms ease-out the CMS shipped. The track is accent when on, input with a line border when off.',
      cols: 3,
      items: [
        { label: 'off → on', node: <LiveSwitch label="Chatbot enabled" /> },
        { label: 'on, no visible label', note: 'aria-label names it.', node: <LiveSwitch initial /> },
        { label: 'disabled', node: <LiveSwitch label="Saving…" initial disabled /> },
      ],
    },
    {
      title: 'Checkbox and Radio',
      cols: 3,
      items: [
        { label: 'checkbox', node: <LiveCheckbox label="Notify the client" /> },
        { label: 'checkbox checked + disabled', node: <Form.Checkbox label="Locked on" checked disabled /> },
        { label: 'checkbox error', node: <Form.Checkbox label="You must agree" error /> },
        { label: 'indeterminate', note: 'The select-all header state. Click it and it resolves to checked.', node: <IndeterminateCheckbox /> },
        {
          label: 'ReactNode label',
          node: (
            <Form.Checkbox
              label={
                <span>
                  I agree to the <a href="#form" className="text-accent-text underline">terms</a>
                </span>
              }
            />
          ),
        },
        { label: 'radio group', wide: true, node: (
          <div className="flex flex-col gap-1.5">
            <Form.Radio name="docs-visibility" label="Internal only" defaultChecked />
            <Form.Radio name="docs-visibility" label="Shared with the client" />
            <Form.Radio name="docs-visibility" label="Public" />
          </div>
        ) },
      ],
    },
    {
      title: 'Hint, Error and InputGroup',
      note: 'The two messages animate in and out on the collapse variant. Press the buttons — the point is that the field below does not jump, and that a changed message replays rather than swapping words in place.',
      cols: 2,
      items: [
        { label: 'Form.Hint', node: <div className="w-full"><Form.TextInput placeholder="my-page" /><div className="h-1" /><Form.Hint>Lowercase letters, numbers and hyphens.</Form.Hint></div> },
        { label: 'Form.Error', note: 'role="alert", so it is announced when it appears.', node: <div className="w-full"><Form.TextInput error defaultValue="" /><div className="h-1" /><Form.Error>An email address is required.</Form.Error></div> },
        { label: 'Form.Error — live, emptied not unmounted', note: 'The shape that animates both ways. “Swap the message” shows the keyed re-entrance.', node: <MessageDemo kind="error" /> },
        { label: 'Form.Hint — live', note: 'Same collapse, but no entrance on first paint: a hint is printed with the field, not delivered to it.', node: <MessageDemo kind="hint" /> },
        { label: 'the exit that never plays', note: '{error && <Form.Error>…</Form.Error>} — unmounting removes the element before it can animate away. Compare it with the specimen two cells up.', node: <MessageUnmountDemo /> },
        { label: 'startAddon', node: <div className="w-full"><Form.InputGroup startAddon="https://"><Form.TextInput placeholder="example.com" className="rounded-l-none" /></Form.InputGroup></div> },
        { label: 'endAddon', node: <div className="w-full"><Form.InputGroup endAddon=".myshop.com"><Form.TextInput placeholder="store" className="rounded-r-none" /></Form.InputGroup></div> },
      ],
    },
    {
      title: 'Range',
      note: 'Drag, or tab in and use the arrow keys. The value on the right is the formatted one.',
      cols: 2,
      items: [
        { label: 'with label + formatValue', node: <LiveRange /> },
        { label: 'step=10', node: <LiveRange step={10} initial={30} /> },
        { label: 'thumbSize={26}', note: 'Drag to each end — the thumb stops flush with the track and the pointer stays on it.', node: <LiveRange thumbSize={26} initial={70} /> },
        { label: 'thumbSize={26} at max', node: <LiveRange thumbSize={26} initial={100} /> },
        { label: 'at min', node: <LiveRange initial={0} /> },
        { label: 'at max', node: <LiveRange initial={100} /> },
        { label: 'no label (aria-label)', node: <LiveRange label={undefined} aria-label="Volume" /> },
        { label: 'disabled', node: <LiveRange disabled /> },
        {
          label: 'theme slots',
          note: "track: 'h-2 bg-surface-2', fill: 'bg-ok', thumb: 'border-ok'",
          node: (
            <AmUiProvider theme={{ components: { Range: { slots: { track: 'h-2 bg-surface-2', fill: 'bg-ok', thumb: 'border-ok' } } } }}>
              <LiveRange />
            </AmUiProvider>
          ),
        },
        { label: 'classNames (one instance)', note: "classNames={{ thumb: 'h-5 w-5 …' }}", node: <LiveRange classNames={{ fill: 'bg-ink', thumb: 'border-ink' }} /> },
      ],
    },
    {
      title: 'TagInput',
      note: 'Type and press Enter or comma; Backspace in the empty input removes the last tag.',
      cols: 2,
      items: [
        { label: 'with tags', node: <LiveTags /> },
        { label: 'empty, placeholder', node: <LiveTags initial={[]} /> },
        { label: 'suggestions', note: 'Type “f”, then ArrowDown and Enter.', node: <LiveTags initial={[]} suggestions={NICHES} /> },
        { label: 'overflowing — wraps', node: <LiveTags initial={['beauty', 'travel', 'fitness', 'food', 'parenting', 'a-very-long-niche-name']} /> },
        { label: 'size="sm"', node: <LiveTags size="sm" /> },
        { label: 'error', node: <LiveTags error /> },
        { label: 'disabled', node: <LiveTags disabled /> },
        {
          label: 'theme slots',
          note: "tag: 'rounded-full bg-accent-soft text-accent-text border-transparent'",
          node: (
            <AmUiProvider theme={{ components: { TagInput: { slots: { tag: 'rounded-full bg-accent-soft text-accent-text border-transparent' } } } }}>
              <LiveTags />
            </AmUiProvider>
          ),
        },
      ],
    },
    {
      title: 'A whole field, composed',
      cols: 1,
      items: [
        {
          label: 'Field + Label + TextInput + Hint',
          wide: true,
          node: (
            <div className="w-full max-w-md">
              <Form.Field>
                <Form.Label htmlFor="docs-name" required>Campaign name</Form.Label>
                <Form.TextInput id="docs-name" placeholder="Autumn skincare launch" />
                <Form.Hint>Shown to the client in their review portal.</Form.Hint>
              </Form.Field>
              <div className="h-4" />
              <Form.Field error="Pick a client">
                <Form.Label htmlFor="docs-client" required>Client</Form.Label>
                <LiveSelect />
                <Form.Error>Pick a client before saving.</Form.Error>
              </Form.Field>
            </div>
          ),
        },
      ],
    },
  ],
}

export const dropdownEntry: DocEntry = {
  id: 'dropdown',
  name: 'Dropdown',
  group: 'Forms',
  origin: 'cms',
  frozen: true,
  covers: ['Dropdown'],
  imports: "import { Dropdown } from '@am/ui'",
  summary:
    'A fully custom replacement for a native <select>, because an OS popup cannot be themed and looks wrong on the CMS’s dark canvas. Drop-in friendly: it accepts <option> children and calls onChange with a { target: { value } } shape, so existing handlers keep working.',
  props: [
    {
      rows: [
        { name: 'value', type: 'string | undefined', required: true, note: 'Controlled. undefined shows the placeholder.' },
        { name: 'onChange', type: '(e: { target: { value: string } }) => void', required: true, note: 'Deliberately shaped like a native change event.' },
        { name: 'options', type: 'DropdownOption[]', note: 'Alternative to <option> children, when the label is a ReactNode.' },
        { name: 'children', type: '<option> / <optgroup>', note: 'Parsed recursively. optgroup labels are flattened away.' },
        { name: 'placeholder', type: 'string', default: "'Select…'", note: 'Shown in ink-3 when nothing matches value.' },
        { name: 'className', type: 'string', note: 'Replaces the default field look entirely when set — it is not appended.' },
        { name: 'disabled', type: 'boolean', default: 'false', note: '60% opacity, not-allowed cursor.' },
        { name: 'id', type: 'string', note: 'Goes on the trigger, so <label htmlFor> names it as it would a native select.' },
        { name: 'name / required / form', type: 'string / boolean / string', note: 'Either of name or required adds a visually hidden native <select> carrying the value: the form submits it and required gets native validation. Nothing is rendered otherwise.' },
      ],
    },
    {
      title: 'Theme slots — theme.components.Dropdown.slots',
      rows: [
        { name: 'trigger', type: 'ClassValue', note: 'Merged after the default field look. A call-site className still replaces that look outright, as it always has, and then sits after the slot.' },
        { name: 'panel', type: 'ClassValue', note: 'The portalled listbox.' },
        { name: 'option', type: 'ClassValue', note: 'Every option row.' },
        { name: 'optionActive', type: 'ClassValue', note: 'The selected option (aria-selected), on top of option.' },
        { name: 'optionHighlighted', type: 'ClassValue', note: 'The keyboard/hover-highlighted option when it is not the selected one.' },
      ],
    },
  ],
  notes: [
    'The listbox opens and closes on the pop variant — the same gesture as Menu and Popover, at a different size. transformOrigin sits at the top-left, so it grows out of the field rather than out of nothing.',
    'The listbox is portalled to document.body with position: fixed, so it is never clipped by a scrollable ancestor, and it flips above the trigger when there is not room below. Scroll the page with one open to see it track.',
    'Keyboard: ArrowDown/ArrowUp/Enter/Space open and move; Escape closes and returns focus to the trigger. The selected option carries aria-selected.',
    'Frozen, and the theme slots (0.4.4) keep it that way: with no slot set, every element renders the exact 0.4.3 string, pinned by theme-slots.test.tsx. The CMS sets no theme.',
    'With name or required set, the hidden native select sits at its static position right after the trigger (absolute, no offsets), so the browser’s validation bubble appears beside the control the user can see. When validation focuses the hidden select, the trigger takes the focus instead.',
  ],
  states: [
    {
      title: 'States',
      cols: 3,
      items: [
        { label: 'closed with a value', node: <div className="w-full"><LiveDropdown /></div> },
        { label: 'placeholder (no value)', node: <div className="w-full"><Dropdown value={undefined} onChange={() => {}} placeholder="Choose a stage…" aria-label="Stage"><option value="a">Awaiting upload</option></Dropdown></div> },
        { label: 'disabled', node: <div className="w-full"><Dropdown value="a" disabled onChange={() => {}} aria-label="Stage"><option value="a">Awaiting upload</option></Dropdown></div> },
        { label: 'open — click it', note: 'Selected row is accent-soft with a check; hover moves the active row.', node: <div className="w-full"><LiveDropdown /></div> },
        { label: 'custom trigger via className', note: 'className replaces the field look rather than adding to it.', node: <div className="w-full"><LiveDropdown className="text-ink-2 hover:text-ink text-[12.5px]" /></div> },
        { label: 'a long list', note: 'Caps at 280px and scrolls, with the scrollbar hidden.', node: <div className="w-full"><LongDropdown /></div> },
      ],
    },
  ],
}

function LongDropdown() {
  const [value, setValue] = useState('opt-3')
  return (
    <Dropdown value={value} onChange={(e) => setValue(e.target.value)} aria-label="Long list">
      {Array.from({ length: 24 }, (_, i) => (
        <option key={i} value={`opt-${i}`}>
          Option {i + 1}
        </option>
      ))}
    </Dropdown>
  )
}

const PLAN_OPTIONS = [
  { value: 'creator', label: 'Independent creator', description: 'A workspace of one. List yourself and take briefs directly.', icon: <User size={18} /> },
  { value: 'talent', label: 'Talent agency', description: 'Represent a roster of creators and report on their work.', icon: <Users size={18} /> },
  { value: 'agency', label: 'Marketing agency', description: 'Brief creators and review content with your clients.', icon: <Building2 size={18} /> },
]

function LiveRadioCards(props: Partial<React.ComponentProps<typeof RadioCards>> & { initial?: string }) {
  const { initial = 'talent', ...rest } = props
  const [v, setV] = useState<string | undefined>(initial)
  return <div className="w-full"><RadioCards options={PLAN_OPTIONS} value={v} onChange={setV} aria-label="Account type" columns={3} {...rest} /></div>
}

export const radioCardsEntry: DocEntry = {
  id: 'radio-cards',
  name: 'RadioCards',
  group: 'Forms',
  origin: 'library',
  covers: ['RadioCards'],
  imports: "import { RadioCards } from '@am/ui'",
  summary:
    'Pick exactly one of a few options, each a card with room for a sentence of description. Reach for it over SegmentedControl when each option needs explaining, and over Form.Radio when the choice is the main thing on the screen — a plan, an account type, a workflow.',
  props: [
    {
      rows: [
        { name: 'options', type: '{ value, label, description?, icon?, disabled? }[]', required: true, note: 'value is what onChange reports. icon sits top-left and takes the accent colour when checked.' },
        { name: 'value', type: 'string | undefined', required: true, note: 'Controlled. undefined = nothing chosen yet; the first enabled card is then the tab stop.' },
        { name: 'onChange', type: '(value) => void', required: true, note: 'Typed to the union of your values.' },
        { name: 'columns', type: '1 | 2 | 3 | 4', default: '2', note: 'Cards per row from sm up; always one column on a phone. 4 steps through 2 at sm.' },
        { name: 'aria-label / aria-labelledby', type: 'string', note: 'Names the radiogroup. Set one of them.' },
        { name: 'disabled', type: 'boolean', default: 'false', note: 'Disables every card. Per-card disabled lives on the option.' },
        { name: 'className / classNames', type: 'string / { root, card, cardActive, icon, iconActive, text, label, description }', note: 'className on the grid, last. Slots: components.RadioCards.slots, then classNames. cardActive / iconActive are added on top of card / icon for the checked one (0.4.7: iconActive, and text — the label + description column).' },
      ],
    },
  ],
  notes: [
    'Library-original (0.4.6), added for AM Campaigns at the product owner’s request (it uses @am/ui for everything); the CMS does not use it yet — see CLAUDE.md, Known gaps.',
    'A real radiogroup: role="radiogroup" with role="radio" cards and aria-checked. Roving tabindex — Tab enters on the checked card, arrow keys move *and* select (native radio behaviour), Home/End jump, disabled cards are skipped, and the ends wrap.',
    'The cards use --am-radius-card (falling back to --radius-card, then 12px), like Card.',
  ],
  states: [
    {
      title: 'States',
      cols: 1,
      items: [
        { label: 'one checked', wide: true, node: <LiveRadioCards /> },
        { label: 'nothing chosen yet', wide: true, node: <LiveRadioCards initial={undefined} /> },
        { label: 'one card disabled', wide: true, node: <LiveRadioCards options={[...PLAN_OPTIONS.slice(0, 2), { ...PLAN_OPTIONS[2], disabled: true }]} /> },
        { label: 'whole group disabled', wide: true, node: <LiveRadioCards disabled /> },
        { label: 'columns={1}, no icons or descriptions', wide: true, node: <LiveRadioCards columns={1} options={PLAN_OPTIONS.map(({ value, label }) => ({ value, label }))} /> },
        { label: 'overflowing description', wide: true, node: <LiveRadioCards columns={2} options={[PLAN_OPTIONS[0], { ...PLAN_OPTIONS[1], description: 'A much longer description that wraps over several lines to show the card grows with its content and the icon stays pinned to the top rather than centring itself.' }]} initial="creator" /> },
      ],
    },
    {
      title: 'Slots',
      cols: 1,
      items: [
        {
          label: 'theme slots',
          note: "card: 'rounded-[20px]', cardActive: 'border-ink bg-surface-2'",
          wide: true,
          node: (
            <AmUiProvider theme={{ components: { RadioCards: { slots: { card: 'rounded-[20px]', cardActive: 'border-ink bg-surface-2', label: 'text-[15px] font-semibold' } } } }}>
              <LiveRadioCards />
            </AmUiProvider>
          ),
        },
        {
          label: 'text + iconActive slots',
          note: "icon: 'rounded-full bg-input p-2', iconActive: 'bg-accent text-on-accent', text: 'pt-1'",
          wide: true,
          node: (
            <AmUiProvider theme={{ components: { RadioCards: { slots: { icon: 'mt-0 rounded-full bg-input p-2', iconActive: 'bg-accent text-on-accent', text: 'pt-1' } } } }}>
              <LiveRadioCards />
            </AmUiProvider>
          ),
        },
      ],
    },
  ],
}
