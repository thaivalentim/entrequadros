import { request } from '../../shared/api.js';

function attemptsPath(missionId) {
  return `/missoes/${encodeURIComponent(missionId)}/tentativas`;
}

export function getHistory(missionId, options) {
  return request(attemptsPath(missionId), options);
}

export function submitAttempt(missionId, body, options) {
  return request(attemptsPath(missionId), { ...options, method: 'POST', body });
}
