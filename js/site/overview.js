// Site: the game overview table — every castaway, sortable, with an active-only filter.

let overviewActiveOnly = true;
let overviewSort = { key: 'points', dir: 'desc' }; // one column at a time

// Sortable columns: default direction and the value compared
const OVERVIEW_SORTS = {
  name:   { dir: 'asc',  val: c => c.name },
  tribe:  { dir: 'asc',  val: c => c.tribes.length ? c.tribes[c.tribes.length - 1].tribeName : '' },
  points: { dir: 'desc', val: c => c.points },
  teams:  { dir: 'asc',  val: c => c.teams.join(', ') },
  // The winner, then everyone still in, then eliminated in reverse order (last out first)
  status: { dir: 'desc', val: c => c.finish === 'winner' ? 10000 : c.active ? 9999 : (c.exitEpisode ?? 999) },
};

// The table body, filtered and sorted by the current settings. After the merge every pre-merge tribe is faded.
function renderOverviewTable({ castaways, merged, finished }) {
  // Built from every castaway, not the filtered subset, so short names don't change when filtering
  const short = shortNames(castaways);
  const rows = overviewActiveOnly ? castaways.filter(c => c.active) : [...castaways];

  // With Active only on, Status is 🟢 on every row, and after the merge Tribe is the same on every row: hide
  // them, and stop sorting by them (back to points)
  const hidden = new Set();
  if (overviewActiveOnly) {
    hidden.add('status');
    if (rows.every(c => OVERVIEW_SORTS.tribe.val(c) === OVERVIEW_SORTS.tribe.val(rows[0]))) hidden.add('tribe');
  }
  const table = document.getElementById('overview-table');
  table.classList.toggle('hide-status', hidden.has('status'));
  table.classList.toggle('hide-tribe', hidden.has('tribe'));
  if (hidden.has(overviewSort.key)) overviewSort = { key: 'points', dir: OVERVIEW_SORTS.points.dir };

  // Ties fall back to the name, A to Z
  const { key, dir } = overviewSort;
  rows.sort((a, b) => {
    const va = OVERVIEW_SORTS[key].val(a), vb = OVERVIEW_SORTS[key].val(b);
    const cmp = typeof va === 'string' ? va.localeCompare(vb) : va - vb;
    return (dir === 'asc' ? cmp : -cmp) || a.name.localeCompare(b.name);
  });

  document.getElementById('overview-body').innerHTML = rows.map(c => {
    const tribeHtml = [...c.tribes].reverse()
      .map((t, i) => tribeBadge(t, merged || i > 0))
      .join(' ');

    const advHtml = c.advantages.length
      ? c.advantages.map(a => advantageBadge(a)).join(' ')
      : '<span class="muted">—</span>';

    const statusHtml = c.finish === 'winner' ? '🏆 Winner'
      : c.finish === 'finalist' ? 'Finalist'
      : c.active ? '🟢'
      : (c.exitEpisode != null ? `☠️ Ep ${c.exitEpisode}` : '☠️');

    // A finished season doesn't fade or cross out who went home: everyone's finish is in the Status column
    return `<tr class="clickable-row ${c.active || finished ? '' : 'out'}" data-castaway="${escapeHtml(c.name)}">
      <td><span class="castaway-name-cell clickable"><span class="name-full">${escapeHtml(c.name)}</span><span class="name-short">${escapeHtml(short.get(c.name))}</span></span></td>
      <td class="col-tribe"><div class="overview-badges">${tribeHtml}</div></td>
      <td><span class="points-cell">${fmt(c.points)}</span></td>
      <td><div class="overview-badges">${advHtml}</div></td>
      <td>${c.teams.map(teamNameHtml).join(', ')}</td>
      <td class="col-status">${statusHtml}</td>
    </tr>`;
  }).join('');

  updateOverviewSortIndicators();
}

// An arrow on the sorted column's header
function updateOverviewSortIndicators() {
  document.querySelectorAll('#overview-table th.sortable').forEach(th => {
    th.querySelector('.sort-ind')?.remove();
    if (th.dataset.sort !== overviewSort.key) return;
    th.insertAdjacentHTML('beforeend', `<span class="sort-ind">${overviewSort.dir === 'asc' ? '▲' : '▼'}</span>`);
  });
}

// Tap a header to sort by that column in its natural order; tap it again to reverse
function onOverviewHeaderClick(key) {
  overviewSort = overviewSort.key === key
    ? { key, dir: overviewSort.dir === 'asc' ? 'desc' : 'asc' }
    : { key, dir: OVERVIEW_SORTS[key].dir };
  renderOverviewTable(appData);
}

// A finished season shows everyone, sorted by how far they got, with no Active only switch (nobody is still playing)
function renderOverviewFilters({ finished }) {
  if (finished) {
    overviewActiveOnly = false;
    overviewSort = { key: 'status', dir: OVERVIEW_SORTS.status.dir };
  }
  document.getElementById('overview-filters').innerHTML = finished ? '' : `
    <div class="toggle-wrap ${overviewActiveOnly ? 'on' : ''}" data-toggle="activeOnly">
      <div class="toggle-track"><div class="toggle-thumb"></div></div>
      <span class="toggle-label">Active only</span>
    </div>`;
}

// Sort by a header, and flip the Active only switch
document.querySelector('#overview-table thead').addEventListener('click', e => {
  const th = e.target.closest('th[data-sort]');
  if (th) onOverviewHeaderClick(th.dataset.sort);
});

document.getElementById('overview-filters').addEventListener('click', e => {
  const toggle = e.target.closest('[data-toggle]');
  if (!toggle) return;
  overviewActiveOnly = !overviewActiveOnly;
  renderOverviewTable(appData);
  // Flip the class rather than re-rendering, so the switch's thumb and colors animate (styles.css .toggle-*)
  toggle.classList.toggle('on');
});
