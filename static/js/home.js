/* LEAGUE PLUS — Home Page Live Scores */
'use strict';

document.addEventListener('DOMContentLoaded', () => {
  const section = document.getElementById('live-matches');
  const container = document.getElementById('live-matches-list');
  if (!section || !container) return;

  function createLiveCard(match) {
    const homeName = match.home_team.name || 'Home';
    const awayName = match.away_team.name || 'Away';
    const link = document.createElement('a');
    link.className = 'live-match-card';
    link.href = `/matches/center/${encodeURIComponent(match.id)}/`;
    link.setAttribute('aria-label', `${homeName} ${match.home_score ?? 0}, ${awayName} ${match.away_score ?? 0}`);

    const meta = document.createElement('div');
    meta.className = 'live-match-meta';
    const league = document.createElement('span');
    league.textContent = match.league_name || 'Live match';
    const status = document.createElement('span');
    status.className = 'live-match-status';
    status.textContent = match.display_minute || (match.status === 'ht' ? 'HT' : 'LIVE');
    meta.append(league, status);

    const scoreRow = document.createElement('div');
    scoreRow.className = 'live-match-score-row';
    const home = document.createElement('span');
    home.className = 'live-match-team';
    home.textContent = homeName;
    const score = document.createElement('strong');
    score.className = 'live-match-score';
    score.textContent = `${match.home_score ?? 0} - ${match.away_score ?? 0}`;
    const away = document.createElement('span');
    away.className = 'live-match-team text-end';
    away.textContent = awayName;
    scoreRow.append(home, score, away);

    link.append(meta, scoreRow);
    return link;
  }

  function render(matches) {
    const liveMatches = matches.filter(match =>
      match && match.id != null && match.home_team && match.away_team
    );
    const cards = document.createDocumentFragment();
    liveMatches.forEach(match => cards.append(createLiveCard(match)));
    container.replaceChildren(cards);
    section.hidden = liveMatches.length === 0;
  }

  async function loadLiveMatches() {
    try {
      const response = await fetch('/api/v1/matches/live/', {
        headers: { Accept: 'application/json' }
      });
      if (!response.ok) {
        throw new Error(`Live matches request failed (${response.status})`);
      }
      const matches = await response.json();
      if (!Array.isArray(matches)) {
        throw new TypeError('Live matches response must be an array');
      }
      render(matches);
    } catch (error) {
      console.error('Home live matches error:', error);
    }
  }

  loadLiveMatches();
  const updateInterval = window.GP_CONFIG && window.GP_CONFIG.updateInterval || 30000;
  window.setInterval(loadLiveMatches, updateInterval);
});
