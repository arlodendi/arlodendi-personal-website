// Bottom corners: a live local clock and date (left) and the site's build version (right).
{
  const REPO_COMMITS =
    'https://api.github.com/repos/arlodendi/website-teaser-landing-page/commits/main';
  const pad = (n) => String(n).padStart(2, '0');

  // Left: visitor's local time, ticking every second.
  const clockTime = document.getElementById('clock-time');
  const clockDate = document.getElementById('clock-date');
  const dateFormat = new Intl.DateTimeFormat('en-GB', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  function tick() {
    const now = new Date();
    clockTime.textContent = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
    clockDate.textContent = dateFormat.format(now);
  }
  tick();
  setInterval(tick, 1000);

  // Right: version = date of the latest push, build = its commit. Keeps the HTML's values if GitHub is unreachable.
  // shortcut: GitHub allows 60 unauthenticated requests an hour per visitor IP; fine for a personal site.
  fetch(REPO_COMMITS)
    .then((response) => (response.ok ? response.json() : Promise.reject(response.status)))
    .then(({ sha, commit }) => {
      const date = new Date(commit.committer.date);
      document.getElementById('version').textContent =
        `v${date.getFullYear()}.${pad(date.getMonth() + 1)}.${pad(date.getDate())}`;
      document.getElementById('build').textContent = `BUILD ${sha.slice(0, 7)}`;
    })
    .catch(() => {});
}
