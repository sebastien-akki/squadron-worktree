const me = Math.random().toString(36).slice(2)

const plural = (n, one, many) => `${n} ${n > 1 ? many : one}`
const code = (text) => h('code', {}, text)

const STRINGS = {
  en: {
    tabs: { all: 'All', merged: 'Merged', open: 'Not merged' },
    filter: 'Filter   /',
    filterLabel: 'Filter by worktree, branch or agent',
    refresh: 'Refresh (R)',
    summary: (n, m, at) => `${plural(n, 'worktree', 'worktrees')} · ${m} merged · fetched ${at}`,
    fetchFailed: 'Fetch failed: the states come from the last fetch.',
    dismiss: 'Dismiss',
    ready: (n) => [h('b', {}, plural(n, 'merged worktree', 'merged worktrees')), ' can be deleted now.'],
    selectReady: 'Select merged & clean',
    deleteReady: (n) => `Delete ${n} merged`,
    columns: { select: 'Select', name: 'Worktree', state: 'State', changes: 'Changes', agent: 'Agent', actions: 'Actions' },
    table: 'Worktrees',
    merged: 'Merged',
    gone: 'Remote deleted',
    goneHint: 'The remote branch was deleted, as a squash merge leaves it',
    open: 'Not merged',
    detached: 'Detached',
    noBranch: 'no branch',
    dirty: (n) => plural(n, 'changed file', 'changed files'),
    unpushed: (n) => plural(n, 'unpushed commit', 'unpushed commits'),
    lost: 'Commits outside a branch',
    offBranch: 'off-branch',
    clean: 'clean',
    stays: { lost: 'Off-branch', agent: 'Agent open', dirty: 'Has changes' },
    staysTitle: (why) => `Stays: ${why}`,
    agentOpen: (name) => `Agent open: ${name}`,
    status: { working: 'Working', waiting: 'Waiting for you', done: 'Done', interrupted: 'Interrupted', error: 'Error' },
    goAgent: (name, status) => `Go to agent ${name}${status ? `, ${status.toLowerCase()}` : ''}`,
    selectRow: (name) => `Select ${name}`,
    staysRow: (name, why) => `${name} stays: ${why}`,
    archive: 'Archive agent (A)',
    archiveAgent: (name) => `Archive agent ${name}`,
    archiveN: (n) => `Archive ${plural(n, 'agent', 'agents')}`,
    del: 'Delete (Del)',
    deleteRow: (name) => `Delete ${name}`,
    deleteN: (n) => `Delete ${n}`,
    deleteOne: 'Delete',
    selected: (n) => [h('b', {}, plural(n, 'worktree', 'worktrees')), ' selected'],
    clear: 'Clear the selection (Esc)',
    selection: 'Selection',
    confirmLabel: 'Confirm deletion',
    confirmMerged: (name, branch) => ['Deletes the folder ', code(name), ' and the local branch ', code(branch), '.'],
    confirmKept: (name, branch, unpushed) => ['Deletes the folder ', code(name), '. The branch ', code(branch), unpushed ? ` stays, with its ${plural(unpushed, 'unpushed commit', 'unpushed commits')}.` : ' stays.'],
    confirmFolder: (name) => ['Deletes the folder ', code(name), '.'],
    confirmMany: (n, names) => [`Deletes ${n} folders, `, names.map((x, i) => [i ? ', ' : '', code(x)]), ', then their local branches when git sees them merged.'],
    confirmKeys: '↵ confirm · Esc cancel',
    cancel: 'Cancel',
    log: 'Log',
    keys: [['↑ ↓', 'move'], ['Space', 'select'], ['Del', 'delete'], ['↵', 'confirm'], ['Esc', 'cancel'], ['A', 'archive agent'], ['R', 'refresh'], ['/', 'filter']],
    hint: 'Delete removes the worktree’s folder, then its local branch when it was merged. A worktree with changes, commits outside a branch or an open agent stays. The project’s folder and its vendor are never touched. Refresh runs git worktree prune and git fetch --prune.',
    emptyTitle: 'No worktree in this project',
    empty: 'Agents started in a worktree show up here, with their branch, their changes and whether it was merged.',
    loading: 'Reading the worktrees…',
  },
  fr: {
    tabs: { all: 'Tous', merged: 'Mergés', open: 'Pas mergés' },
    filter: 'Filtrer   /',
    filterLabel: 'Filtrer par worktree, branche ou agent',
    refresh: 'Actualiser (R)',
    summary: (n, m, at) => `${plural(n, 'worktree', 'worktrees')} · ${m} mergé${m > 1 ? 's' : ''} · fetch à ${at}`,
    fetchFailed: 'Le fetch a échoué : les états viennent du dernier fetch.',
    dismiss: 'Fermer',
    ready: (n) => [h('b', {}, plural(n, 'worktree mergé', 'worktrees mergés')), n > 1 ? ' peuvent être supprimés maintenant.' : ' peut être supprimé maintenant.'],
    selectReady: 'Sélectionner les mergés propres',
    deleteReady: (n) => `Supprimer ${plural(n, 'mergé', 'mergés')}`,
    columns: { select: 'Sélection', name: 'Worktree', state: 'État', changes: 'Modifs', agent: 'Agent', actions: 'Actions' },
    table: 'Worktrees',
    merged: 'Mergée',
    gone: 'Distante supprimée',
    goneHint: 'La branche distante a été supprimée, comme après un squash merge',
    open: 'Pas mergée',
    detached: 'Détachée',
    noBranch: 'sans branche',
    dirty: (n) => plural(n, 'fichier modifié', 'fichiers modifiés'),
    unpushed: (n) => plural(n, 'commit non poussé', 'commits non poussés'),
    lost: 'Commits hors branche',
    offBranch: 'hors branche',
    clean: 'propre',
    stays: { lost: 'Hors branche', agent: 'Agent ouvert', dirty: 'Modifié' },
    staysTitle: (why) => `Reste en place : ${why}`,
    agentOpen: (name) => `Agent ouvert : ${name}`,
    status: { working: 'Au travail', waiting: 'Vous attend', done: 'Terminé', interrupted: 'Interrompu', error: 'Erreur' },
    goAgent: (name, status) => `Aller à l’agent ${name}${status ? `, ${status.toLowerCase()}` : ''}`,
    selectRow: (name) => `Sélectionner ${name}`,
    staysRow: (name, why) => `${name} reste en place : ${why}`,
    archive: 'Archiver l’agent (A)',
    archiveAgent: (name) => `Archiver l’agent ${name}`,
    archiveN: (n) => `Archiver ${plural(n, 'agent', 'agents')}`,
    del: 'Supprimer (Suppr)',
    deleteRow: (name) => `Supprimer ${name}`,
    deleteN: (n) => `Supprimer ${n}`,
    deleteOne: 'Supprimer',
    selected: (n) => [h('b', {}, plural(n, 'worktree', 'worktrees')), n > 1 ? ' sélectionnés' : ' sélectionné'],
    clear: 'Vider la sélection (Échap)',
    selection: 'Sélection',
    confirmLabel: 'Confirmer la suppression',
    confirmMerged: (name, branch) => ['Supprime le dossier ', code(name), ' et la branche locale ', code(branch), '.'],
    confirmKept: (name, branch, unpushed) => ['Supprime le dossier ', code(name), '. La branche ', code(branch), unpushed ? ` reste, avec ${unpushed > 1 ? 'ses' : 'son'} ${plural(unpushed, 'commit non poussé', 'commits non poussés')}.` : ' reste.'],
    confirmFolder: (name) => ['Supprime le dossier ', code(name), '.'],
    confirmMany: (n, names) => [`Supprime ${n} dossiers, `, names.map((x, i) => [i ? ', ' : '', code(x)]), ', puis leurs branches locales quand git les voit mergées.'],
    confirmKeys: '↵ confirmer · Échap annuler',
    cancel: 'Annuler',
    log: 'Journal',
    keys: [['↑ ↓', 'déplacer'], ['Espace', 'sélectionner'], ['Suppr', 'supprimer'], ['↵', 'confirmer'], ['Échap', 'annuler'], ['A', 'archiver l’agent'], ['R', 'actualiser'], ['/', 'filtrer']],
    hint: 'Supprimer retire le dossier du worktree, puis sa branche locale quand elle est mergée. Un worktree avec des changements, des commits hors branche ou un agent ouvert reste en place. Le dossier du projet et son vendor ne sont jamais touchés. Actualiser lance git worktree prune et git fetch --prune.',
    emptyTitle: 'Aucun worktree dans ce projet',
    empty: 'Les agents lancés dans un worktree apparaissent ici, avec leur branche, leurs changements et s’ils ont été mergés.',
    loading: 'Lecture des worktrees…',
  },
}
let T = STRINGS[squadron.lang] || STRINGS.en

const ICON = {
  refresh: '<path d="M13.5 8a5.5 5.5 0 1 1-1.6-3.9M13.5 2.5v3h-3"/>',
  trash: '<path d="M3 4.5h10M6.5 4.5V3h3v1.5M4.5 4.5l.6 8.5h5.8l.6-8.5"/>',
  archive: '<path d="M2.5 3.5h11v3h-11zM3.5 6.5V13h9V6.5M6.5 9h3"/>',
  x: '<path d="M4 4l8 8M12 4l-8 8"/>',
}
const icon = (k) => {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  for (const [a, v] of Object.entries({ viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.5', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' })) s.setAttribute(a, v)
  s.innerHTML = ICON[k]
  return s
}

function h(tag, props = {}, ...children) {
  const el = document.createElement(tag)
  for (const [k, v] of Object.entries(props)) {
    if (v === undefined || v === null || v === false) continue
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v)
    else if (k in el) el[k] = v
    else el.setAttribute(k, v)
  }
  el.append(...children.flat(Infinity).filter((c) => c !== null && c !== undefined && c !== false))
  return el
}

const state = { data: null, busy: true, fetching: true, fetchedAt: null, tab: 'all', q: '', sort: 'state', sel: new Set(), cur: '', armed: null, queue: [], log: [], error: '' }
const send = (type, extra = {}) => squadron.send({ ...extra, type, to: me })
const hhmm = (d) => d.toTimeString().slice(0, 5)
const trees = () => state.data?.trees || []
const byPath = (p) => trees().find((t) => t.path === p)
const archivable = (t) => t && t.merged && t.agent?.archivable
const selectable = (t) => t.removable || archivable(t)
const ready = () => trees().filter((t) => t.merged && t.removable)
const why = (t) => (t.lost ? 'lost' : t.agent ? 'agent' : 'dirty')
const whyLong = (t) => ({ lost: T.lost, agent: T.agentOpen(t.agent?.name), dirty: T.dirty(t.dirty) })[why(t)]
const inTab = (t, tab) => tab === 'all' || (tab === 'merged') === t.merged
const rank = (t) => (t.merged && selectable(t) ? 0 : t.merged ? 1 : t.lost ? 2 : 3)
const SORTS = {
  name: (a, b) => a.name.localeCompare(b.name),
  state: (a, b) => rank(a) - rank(b) || a.name.localeCompare(b.name),
  changes: (a, b) => b.dirty + b.unpushed - (a.dirty + a.unpushed),
  agent: (a, b) => (a.agent?.name || '~').localeCompare(b.agent?.name || '~'),
}

function rows() {
  const q = state.q.trim().toLowerCase()
  return trees()
    .filter((t) => inTab(t, state.tab) && (!q || [t.name, t.branch, t.agent?.name].some((s) => s && s.toLowerCase().includes(q))))
    .sort(SORTS[state.sort])
}

const selected = () => rows().filter((t) => state.sel.has(t.path))

function act(type, extra) {
  state.busy = true
  state.fetching = type === 'refresh'
  state.error = ''
  state.armed = null
  send(type, extra)
  render()
}

function archiveAll(ids) {
  state.queue = ids.slice(1)
  act('archive', { agent: ids[0] })
}

function arm(paths) {
  const ok = paths.filter((p) => byPath(p)?.removable)
  if (!ok.length) return
  state.armed = ok
  render()
  document.querySelector('[data-go]')?.focus()
}

function confirmDelete() {
  const paths = state.armed
  if (!paths) return
  for (const p of paths) state.sel.delete(p)
  act('remove', { paths })
}

function toggle(p) {
  const t = byPath(p)
  if (!t || !selectable(t)) return
  state.sel.has(p) ? state.sel.delete(p) : state.sel.add(p)
  state.armed = null
  render()
}

function move(d) {
  const list = rows()
  if (!list.length) return
  const i = list.findIndex((t) => t.path === state.cur)
  state.cur = list[Math.max(0, Math.min(list.length - 1, i < 0 ? 0 : i + d))].path
  render()
  document.querySelector('tr.cur')?.focus()
}

function th(key, label) {
  const props = {}
  if (!key) return h('th', props, h('span', { className: 'vh' }, label))
  if (state.sort === key) props['aria-sort'] = key === 'changes' ? 'descending' : 'ascending'
  return h('th', props, h('button', { onclick: () => ((state.sort = key), render()) }, label, state.sort === key ? ' ↓' : ''))
}

function verdict(t) {
  if (t.state === 'merged') return [h('span', { className: 'pill ok' }, T.merged), h('span', { className: 'sub', title: t.into }, '→ ' + t.into)]
  if (t.state === 'gone') return h('span', { className: 'pill ok', title: T.goneHint }, T.gone)
  return h('span', { className: 'pill' }, t.state === 'detached' ? T.detached : T.open)
}

function changes(t) {
  const parts = []
  if (t.dirty) parts.push(h('span', { className: 'chg', title: T.dirty(t.dirty) }, `±${t.dirty}`, h('span', { className: 'vh' }, ' ' + T.dirty(t.dirty))))
  if (t.unpushed) parts.push(h('span', { className: 'chg', title: T.unpushed(t.unpushed) }, `↑${t.unpushed}`, h('span', { className: 'vh' }, ' ' + T.unpushed(t.unpushed))))
  if (t.lost) parts.push(h('span', { className: 'risk', title: T.lost }, T.offBranch))
  return parts.length ? h('span', { className: 'chgs' }, parts) : h('span', { className: 'chg none' }, T.clean)
}

function agent(t) {
  if (!t.agent) return h('span', { className: 'chg none' }, '—')
  const label = T.goAgent(t.agent.name, T.status[t.agent.status])
  return h('button', { className: 'agent', title: label, 'aria-label': label, tabIndex: -1, onclick: () => send('show', { agent: t.agent.id }) }, h('span', { className: 'dot ' + t.agent.status }), h('span', {}, t.agent.name))
}

function row(t, first) {
  const can = selectable(t)
  return h(
    'tr',
    {
      className: (state.sel.has(t.path) ? 'sel ' : '') + (state.cur === t.path ? 'cur' : ''),
      tabIndex: state.cur === t.path || (!state.cur && first) ? 0 : -1,
      onfocus: () => {
        if (state.cur !== t.path) {
          state.cur = t.path
          for (const r of document.querySelectorAll('tr.cur')) r.classList.remove('cur')
          document.activeElement?.closest('tr')?.classList.add('cur')
        }
      },
    },
    h('td', {}, h('input', { type: 'checkbox', checked: state.sel.has(t.path), disabled: !can, title: can ? '' : T.staysTitle(whyLong(t)), 'aria-label': can ? T.selectRow(t.name) : T.staysRow(t.name, whyLong(t)), tabIndex: -1, onchange: () => toggle(t.path) })),
    h('td', {}, h('div', { className: 'cell' }, h('span', { className: 'name', title: t.path }, t.name), h('span', { className: 'sub', title: t.branch || '' }, t.branch || T.noBranch))),
    h('td', {}, h('div', { className: 'cell' }, verdict(t))),
    h('td', {}, h('div', { className: 'cell' }, changes(t))),
    h('td', {}, agent(t)),
    h(
      'td',
      {},
      can
        ? h(
            'div',
            { className: 'acts' },
            archivable(t) && h('button', { className: 'ico', title: T.archive, 'aria-label': T.archiveAgent(t.agent.name), disabled: state.busy, tabIndex: -1, onclick: () => archiveAll([t.agent.id]) }, icon('archive')),
            t.removable && h('button', { className: 'ico', title: T.del, 'aria-label': T.deleteRow(t.name), disabled: state.busy, tabIndex: -1, onclick: () => arm([t.path]) }, icon('trash')),
          )
        : h('span', { className: 'stays', title: T.staysTitle(whyLong(t)) }, T.stays[why(t)]),
    ),
  )
}

function confirmText(paths) {
  if (paths.length > 1) return T.confirmMany(paths.length, paths.map((p) => byPath(p)?.name))
  const t = byPath(paths[0])
  if (!t.branch) return T.confirmFolder(t.name)
  return t.merged ? T.confirmMerged(t.name, t.branch) : T.confirmKept(t.name, t.branch, t.unpushed)
}

function bulk() {
  if (state.armed) {
    return h(
      'div',
      { className: 'bulk', role: 'group', 'aria-label': T.confirmLabel },
      h('span', { className: 'what' }, confirmText(state.armed), ' ', h('span', { className: 'mono' }, T.confirmKeys)),
      h('button', { className: 'small', onclick: () => ((state.armed = null), render()) }, T.cancel),
      h('button', { className: 'small danger', 'data-go': '', onclick: confirmDelete }, icon('trash'), state.armed.length > 1 ? T.deleteN(state.armed.length) : T.deleteOne),
    )
  }
  const sel = selected()
  if (!sel.length) return null
  const del = sel.filter((t) => t.removable)
  const arch = sel.filter(archivable)
  return h(
    'div',
    { className: 'bulk', role: 'group', 'aria-label': T.selection },
    h('span', { className: 'what' }, T.selected(sel.length)),
    arch.length > 0 && h('button', { className: 'small', disabled: state.busy, onclick: () => archiveAll(arch.map((t) => t.agent.id)) }, icon('archive'), T.archiveN(arch.length)),
    del.length > 0 && h('button', { className: 'small', disabled: state.busy, onclick: () => arm(del.map((t) => t.path)) }, icon('trash'), T.deleteN(del.length)),
    h('button', { className: 'ico', 'aria-label': T.clear, title: T.clear, onclick: () => (state.sel.clear(), render()) }, icon('x')),
  )
}

function readyLine() {
  const list = ready()
  if (!list.length || state.tab === 'open') return null
  return h(
    'div',
    { className: 'ready' },
    h('span', { className: 'what' }, T.ready(list.length)),
    h(
      'span',
      { className: 'btns' },
      h('button', { className: 'small', onclick: () => (list.forEach((t) => state.sel.add(t.path)), (state.armed = null), render()) }, T.selectReady),
      h('button', { className: 'small', disabled: state.busy, onclick: () => arm(list.map((t) => t.path)) }, icon('trash'), T.deleteReady(list.length)),
    ),
  )
}

function toolbar() {
  const d = state.data
  const all = trees()
  const tab = (k) => h('button', { role: 'tab', 'aria-selected': String(state.tab === k), onclick: () => ((state.tab = k), (state.armed = null), render()) }, T.tabs[k], h('span', { className: 'n' }, all.filter((t) => inTab(t, k)).length))
  return h(
    'div',
    { className: 'bar' },
    all.length > 0 && h('div', { className: 'seg', role: 'tablist', 'aria-label': T.table }, tab('all'), tab('merged'), tab('open')),
    all.length > 0 &&
      h(
        'label',
        {},
        h('span', { className: 'vh' }, T.filterLabel),
        h('input', { type: 'search', placeholder: T.filter, value: state.q, oninput: (e) => ((state.q = e.target.value), render(), document.querySelector('.bar input').focus()) }),
      ),
    h(
      'span',
      { className: 'sum mono', role: 'status' },
      state.fetching ? [h('span', { className: 'spin', 'aria-hidden': 'true' }), 'git fetch --prune…'] : d ? T.summary(all.length, all.filter((t) => t.merged).length, state.fetchedAt ? hhmm(state.fetchedAt) : '—') : '',
    ),
    h('button', { className: 'ico', title: T.refresh, 'aria-label': T.refresh, disabled: state.busy, onclick: () => act('refresh') }, icon('refresh')),
  )
}

function render() {
  const d = state.data
  const has = trees().length > 0
  const focusIn = document.activeElement?.closest?.('tr')
  document.getElementById('app').replaceChildren(
    ...[
      toolbar(),
      d?.warning && h('div', { className: 'alert', role: 'alert' }, h('div', { className: 'text' }, h('strong', {}, T.fetchFailed), h('span', { className: 'mono' }, d.warning))),
      state.error && h('div', { className: 'alert', role: 'alert' }, h('div', { className: 'text' }, h('strong', {}, state.error)), h('button', { className: 'ico', 'aria-label': T.dismiss, title: T.dismiss, onclick: () => ((state.error = ''), render()) }, icon('x'))),
      d && !has
        ? h('div', { className: 'empty' }, h('h2', {}, T.emptyTitle), h('p', {}, T.empty))
        : [
            readyLine(),
            h(
              'table',
              { 'aria-label': T.table, 'aria-multiselectable': 'true' },
              h('thead', {}, h('tr', {}, th(null, T.columns.select), th('name', T.columns.name), th('state', T.columns.state), th('changes', T.columns.changes), th('agent', T.columns.agent), th(null, T.columns.actions))),
              h('tbody', {}, d ? rows().map((t, i) => row(t, i === 0)) : h('tr', { className: 'loading' }, h('td', { colSpan: 6 }, h('span', { className: 'spin', 'aria-hidden': 'true' }), T.loading))),
            ),
          ],
      bulk(),
      state.log.length > 0 && h('div', { className: 'log' }, h('p', { className: 'label' }, T.log), h('ol', { role: 'log' }, state.log.map((l) => h('li', { className: l.err ? 'err' : '' }, h('time', {}, l.at), l.text)))),
      has && h('p', { className: 'keys' }, T.keys.map(([k, v]) => h('span', {}, h('kbd', {}, k), v))),
      has && h('p', { className: 'hint' }, T.hint),
    ]
      .flat()
      .filter(Boolean),
  )
  if (focusIn) document.querySelector('tr.cur')?.focus()
}

document.addEventListener('keydown', (e) => {
  if (e.target.matches('input[type=search]')) {
    if (e.key === 'Escape' || e.key === 'ArrowDown') (e.target.blur(), move(0))
    return
  }
  if (e.ctrlKey || e.metaKey || e.altKey) return
  if (e.target.matches('button') && (e.key === 'Enter' || e.key === ' ')) return
  const t = byPath(state.cur)
  const key = e.key.length === 1 ? e.key.toLowerCase() : e.key
  const del = () => !state.busy && arm(selected().length ? selected().map((x) => x.path) : t ? [t.path] : [])
  const run = {
    ArrowDown: () => move(1),
    j: () => move(1),
    ArrowUp: () => move(-1),
    k: () => move(-1),
    ' ': () => t && toggle(t.path),
    Delete: del,
    Backspace: del,
    Enter: () => state.armed && confirmDelete(),
    Escape: () => (state.armed ? (state.armed = null) : state.sel.clear(), render()),
    a: () => !state.busy && archivable(t) && archiveAll([t.agent.id]),
    r: () => !state.busy && act('refresh'),
    '/': () => document.querySelector('.bar input')?.focus(),
  }[key]
  if (!run) return
  e.preventDefault()
  run()
})

squadron.language((lang) => {
  T = STRINGS[lang] || STRINGS.en
  document.documentElement.lang = lang
  render()
})

squadron.on((msg) => {
  if (!msg || msg.to !== me) return
  const at = hhmm(new Date())
  if (msg.type === 'list') {
    if (state.fetching) state.fetchedAt = new Date()
    state.data = msg
    for (const n of msg.notes || []) state.log.push({ at, text: n })
    const left = new Set(msg.trees.map((t) => t.path))
    for (const p of state.sel) if (!left.has(p) || !selectable(byPath(p))) state.sel.delete(p)
  } else if (msg.type === 'error') {
    state.error = msg.message
    state.log.push({ at, text: msg.message, err: true })
    state.queue = []
  }
  state.log = state.log.slice(-6)
  state.busy = false
  state.fetching = false
  if (state.queue.length) return archiveAll(state.queue)
  render()
})

render()
send('ready')
