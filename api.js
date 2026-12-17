'use strict';

// Envoie une requête HTTP authentifiée et retourne la réponse JSON.

async function apiRequest(baseUrl, route, token, options = {}) {
    const response = await fetch(baseUrl + route, {
        ...options,
        headers: {
            // Format attendu de la réponse et authentification du joueur.
            Accept: 'application/json',
            Authorization: `Bearer ${token}`,
            // Indique le format JSON si la requête contient un corps.
            ...(options.body ? {'Content-Type': 'application/json'} : {}),
            ...(options.headers || {})
        }
    });
    // Décode le corps de la réponse.
    const payload = await response.json();

    // fetch ne déclenche pas automatiquement d'exception pour les erreurs HTTP.
    // Conserve le statut HTTP pour permettre au bot de distinguer les erreurs.
    if (!response.ok) {
        const error = new Error(payload.error || `HTTP ${response.status}`);
        error.status = response.status;
        throw error;
    }

    return payload;
}

// Récupère les informations de la manche en cours.
async function getCurrentRound(baseUrl, token) {
    const payload = await apiRequest(baseUrl, '/rounds/current', token);
    return payload.round;
}

// Transmet le signe choisi au serveur pour la manche en cours.
async function submitSign(baseUrl, token, sign) {
    return apiRequest(baseUrl, '/rounds/current/actions', token, {
        method: 'POST',
        body: JSON.stringify({sign})
    });
}

async function getLastBossSign(baseUrl, headers = {}) {
    try {
      const response = await fetch(`${baseUrl}/matches`, {headers});
      if (!response.ok) return null;
  
      const data = await response.json();
      const matches = Array.isArray(data?.matches) ? data.matches : [];
  
      // On ne garde que les entrées qui contiennent un boss_sign
      const resolved = matches.filter((match) => match.boss_sign);
      if (resolved.length === 0) return null;
  
      // On cherche le round_id le plus élevé (la manche la plus récente)
      const latest = resolved.reduce((max, current) =>
        current.round_id > max.round_id ? current : max
      );
  
      return latest.boss_sign;
    } catch {
      // En cas de coupure réseau temporaire, on renvoie null (chooseSign bascule en aléatoire)
      return null;
    }
  }

  async function getMostPlayedSign(baseUrl, headers = {}) {
    try {
      const response = await fetch(`${baseUrl}/matches`, {headers});
      if (!response.ok) return null;
  
      const data = await response.json();
      const matches = Array.isArray(data?.matches) ? data.matches : [];
      const played = matches.filter((m) => m.participant_sign);
      if (played.length === 0) return null;
  
      // Manche la plus récente
      const latestRoundId = played.reduce(
        (max, m) => (m.round_id > max ? m.round_id : max),
        -Infinity
      );
      const latestMatches = played.filter((m) => m.round_id === latestRoundId);
  
      // Comptage des signes sur cette manche
      const counts = {rock: 0, paper: 0, scissors: 0};
      for (const match of latestMatches) {
        if (Object.hasOwn(counts, match.participant_sign)) {
          counts[match.participant_sign] += 1;
        }
      }
  
      // Tri décroissant et gestion d'égalité
      const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
      if (sorted[0][1] === 0 || sorted[0][1] === sorted[1][1]) {
        return null;
      }
  
      return sorted[0][0];
    } catch {
      return null;
    }
  }

module.exports = {apiRequest, getCurrentRound, submitSign, getLastBossSign, getMostPlayedSign};
