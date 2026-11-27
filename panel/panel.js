const me = Math.random().toString(36).slice(2)
const lang = (navigator.language || 'en').toLowerCase()
const fr = lang.startsWith('fr')

const T = fr
  ? {
      title: 'Worktrees du projet',
      refresh: 'Actualiser',
      loading: 'Lecture des worktrees et de l’état des branches…',
      none: 'Aucun worktree pour ce projet.',
      fetchFailed: 'Les branches distantes n’ont pas pu être mises à jour, l’état vient du dernier fetch :',
      merged: (into) => `mergée dans ${into}`,
      gone: 'branche distante supprimée',
      open: 'pas mergée',
      detached: 'HEAD détachée',
      dirty: (n) => `${n} fichier${n > 1 ? 's' : ''} modifié${n > 1 ? 's' : ''}`,
      unpushed: (n) => `${n} commit${n > 1 ? 's' : ''} non poussé${n > 1 ? 's' : ''}`,
      lost: 'commits hors branche',
      agent: (name) => `agent ouvert : ${name || 'sans nom'}`,
      remove: 'Supprimer',
      confirm: 'Confirmer',
      archive: 'Archiver l’agent',
      removeMerged: (n) => `Supprimer les ${n} worktrees mergés`,
      hint: 'Supprimer retire le dossier du worktree, et sa branche locale quand git la voit mergée. Un worktree avec des changements, des commits hors branche ou un agent ouvert reste en place. Le dossier du projet et son vendor ne sont jamais touchés.',
    }
  : {
      title: 'Project worktrees',
      refresh: 'Refresh',
      loading: 'Reading the worktrees and the state of their branches…',
      none: 'No worktree for this project.',
      fetchFailed: 'The remote branches could not be updated, the state comes from the last fetch:',
      merged: (into) => `merged into ${into}`,
      gone: 'remote branch deleted',
      open: 'not merged',
      detached: 'detached HEAD',
      dirty: (n) => `${n} changed file${n > 1 ? 's' : ''}`,
      unpushed: (n) => `${n} unpushed commit${n > 1 ? 's' : ''}`,
      lost: 'commits outside a branch',
      agent: (name) => `open agent: ${name || 'unnamed'}`,
      remove: 'Remove',
      confirm: 'Confirm',
      archive: 'Archive the agent',
      removeMerged: (n) => `Remove the ${n} merged worktrees`,
      hint: 'Remove deletes the worktree’s folder, and its local branch when git sees it merged. A worktree with changes, commits outside a branch or an open agent stays. The project’s folder and its vendor are never touched.',
    }

const state = { data: null, busy: true, confirm: '', notes: [], error: '' }
const send = (type, extra = {}) => squadron.send({ ...extra, type, to: me, lang })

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

function act(type, extra) {
  state.busy = true
  state.error = ''
  state.notes = []
  send(type, extra)
  render()
}

// A second click within 4 s confirms: removing a worktree deletes its folder.
function confirmButton(id, label, run) {
  const armed = state.confirm === id
  const click = () => {
    if (!armed) {
      state.confirm = id
      setTimeout(() => {
        if (state.confirm === id) {
          state.confirm = ''
          render()
        }
      }, 4000)
      return render()
    }
    state.confirm = ''
    run()
  }
  return h('button', { className: armed ? 'danger' : '', disabled: state.busy, onclick: click }, armed ? T.confirm : label)
}

function row(t) {
  const status = t.state === 'merged' ? h('span', { className: 'tag ok' }, T.merged(t.into)) : t.state === 'gone' ? h('span', { className: 'tag ok' }, T.gone) : h('span', { className: 'tag' }, t.state === 'detached' ? T.detached : T.open)
  return h(
    'li',
    {},
    h(
      'div',
      { className: 'what' },
      h('span', { className: 'name', title: t.path }, t.name),
      h(
        'span',
        { className: 'meta' },
        t.branch && h('span', { className: 'muted' }, t.branch),
        status,
        t.dirty > 0 && h('span', { className: 'tag err' }, T.dirty(t.dirty)),
        t.unpushed > 0 && h('span', { className: 'tag err' }, T.unpushed(t.unpushed)),
        t.lost && h('span', { className: 'tag err' }, T.lost),
        t.agent && h('span', { className: 'tag' }, T.agent(t.agent.name)),
      ),
    ),
    t.agent && t.merged && t.agent.archivable && h('button', { disabled: state.busy, onclick: () => act('archive', { agent: t.agent.id }) }, T.archive),
    t.removable && confirmButton(t.path, T.remove, () => act('remove', { paths: [t.path] })),
  )
}

function render() {
  const d = state.data
  const trees = d?.trees || []
  const merged = trees.filter((t) => t.merged && t.removable)
  document.getElementById('app').replaceChildren(
    ...[
      h('header', { className: 'bar' }, h('strong', {}, T.title), h('span', { className: 'status muted', role: 'status' }, state.busy ? T.loading : ''), h('button', { disabled: state.busy, onclick: () => act('refresh') }, T.refresh)),
      state.error && h('p', { className: 'error' }, state.error),
      d?.warning && h('p', { className: 'error' }, `${T.fetchFailed} ${d.warning}`),
      state.notes.length > 0 && h('div', { className: 'notes', role: 'status' }, state.notes.map((n) => h('p', {}, n))),
      d && (trees.length ? h('ul', { className: 'trees' }, trees.map(row)) : h('p', { className: 'muted empty' }, T.none)),
      merged.length > 1 && h('div', { className: 'bar end' }, confirmButton('merged', T.removeMerged(merged.length), () => act('remove', { paths: merged.map((t) => t.path) }))),
      trees.length > 0 && h('p', { className: 'muted' }, T.hint),
    ].filter(Boolean),
  )
}

squadron.on((msg) => {
  if (!msg || msg.to !== me) return
  if (msg.type === 'list') {
    state.data = msg
    state.notes = msg.notes || []
  } else if (msg.type === 'error') state.error = msg.message
  state.busy = false
  render()
})

render()
send('ready')
