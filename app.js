const sidebar = document.querySelector('.glass');
const toggle = document.querySelector('.toggle');
const search = document.querySelector('input[type="search"]');
const projects = document.querySelector('.projects');
const projectList = document.querySelector('#project-list');
const destinations = [...document.querySelectorAll('[data-view]')];
const primaryItems = destinations.filter(button => !projectList.contains(button));
const theme = document.querySelector('.theme');
const player = document.querySelector('.record');
const playerState = document.querySelector('.player-state');

function setProjects(open) {
  projects.setAttribute('aria-expanded', String(open));
  projectList.hidden = !open;
}

function setExpanded(open) {
  sidebar.classList.toggle('open', open);
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? 'Collapse sidebar' : 'Expand sidebar');
  toggle.textContent = open ? '‹' : '›';
  if (!open) {
    search.value = '';
    filterItems();
  }
  setProjects(false);
}

function filterItems() {
  const query = search.value.trim().toLowerCase();
  const matches = button => button.dataset.view.toLowerCase().includes(query);
  primaryItems.forEach(button => { button.hidden = !matches(button); });
  const projectMatches = [...projectList.querySelectorAll('button')].map(button => {
    button.hidden = !('projects'.includes(query) || matches(button));
    return !button.hidden;
  });
  const hasProjects = projectMatches.includes(true);
  projects.closest('.project-group').hidden = !hasProjects;
  document.querySelector('.empty').hidden = hasProjects || primaryItems.some(button => !button.hidden);
  setProjects(Boolean(query) && hasProjects);
}

toggle.addEventListener('click', () => setExpanded(!sidebar.classList.contains('open')));
function openSearch() {
  setExpanded(true);
  search.focus();
}

document.querySelector('.search-launch').addEventListener('click', openSearch);
search.addEventListener('input', filterItems);
projects.addEventListener('click', () => setProjects(projectList.hidden));

document.addEventListener('click', event => {
  if (!event.target.closest('.project-group, .search-field')) setProjects(false);
});

document.addEventListener('keydown', event => {
  if (event.key === '/' && !event.target.matches('input, textarea, [contenteditable]') && !event.ctrlKey && !event.metaKey && !event.altKey) {
    event.preventDefault();
    openSearch();
  }
  if (event.key === 'Escape' && !projectList.hidden) {
    setProjects(false);
    projects.focus();
  }
});

destinations.forEach(button => button.addEventListener('click', () => {
  destinations.forEach(item => item.removeAttribute('aria-current'));
  const insideProjects = projectList.contains(button);
  projects.toggleAttribute('data-selected', insideProjects);
  button.setAttribute('aria-current', 'page');
  document.querySelector('.selection h2').textContent = button.dataset.view;
  if (insideProjects) {
    setProjects(false);
    projects.focus();
  }
}));

theme.addEventListener('click', () => {
  const night = document.body.classList.toggle('night');
  theme.setAttribute('aria-checked', String(night));
});

const audio = new Audio('./ambient.ogg');
audio.loop = true;
player.addEventListener('click', async () => {
  if (!audio.paused) {
    audio.pause();
    return;
  }
  try {
    await audio.play();
  } catch {
    playerState.textContent = 'Playback unavailable';
  }
});
function updatePlayer() {
  const playing = !audio.paused;
  player.setAttribute('aria-pressed', String(playing));
  player.setAttribute('aria-label', playing ? 'Pause ambient audio' : 'Play ambient audio');
  player.textContent = playing ? 'Ⅱ' : '▶';
  playerState.textContent = playing ? 'Now playing' : 'Ambient audio';
}
audio.addEventListener('play', updatePlayer);
audio.addEventListener('pause', updatePlayer);
