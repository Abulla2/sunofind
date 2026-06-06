import { processAudioFile } from '@unimusic/chromaprint';

async function generateFingerprint(arrayBuffer) {
  for await (const fingerprint of processAudioFile(arrayBuffer, { maxDuration: 120 })) {
    return fingerprint;
  }

  return null;
}

async function lookupFingerprint(apiKey, fingerprint, duration) {
  const body = new URLSearchParams({
    client: apiKey,
    duration: duration.toString(),
    fingerprint,
    meta: 'recordings+releases+compress',
    format: 'json',
  });

  const response = await fetch('https://api.acoustid.org/v2/lookup', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
  });

  if (!response.ok) {
    throw new Error(`AcoustID request failed (${response.status})`);
  }

  return response.json();
}

export async function identifyAudio(wavBuffer, durationSec) {
  const apiKey = import.meta.env.VITE_ACOUSTID_API_KEY;

  if (!apiKey) {
    throw new Error('AcoustID API key not configured. Add VITE_ACOUSTID_API_KEY to .env');
  }

  if (!wavBuffer?.byteLength) {
    throw new Error('Recorded audio is empty');
  }

  const fingerprint = await generateFingerprint(wavBuffer);

  if (!fingerprint) {
    throw new Error('Could not generate audio fingerprint');
  }

  const durationsToTry = [...new Set([
    durationSec,
    durationSec - 1,
    durationSec + 1,
  ].filter((value) => value > 0))];

  let lastResult = null;

  for (const duration of durationsToTry) {
    const result = await lookupFingerprint(apiKey, fingerprint, duration);
    lastResult = result;

    if (result.status === 'error') {
      throw new Error(result.error?.message || 'AcoustID lookup failed');
    }

    if (parseRecognitionResult(result)) {
      return result;
    }
  }

  return lastResult;
}

export function parseRecognitionResult(result) {
  if (result?.status !== 'ok' || !result.results?.length) {
    return null;
  }

  let bestMatch = null;

  for (const item of result.results) {
    if (item.score < 0.05) {
      continue;
    }

    for (const recording of item.recordings || []) {
      if (!recording.title) {
        continue;
      }

      if (!bestMatch || item.score > bestMatch.score) {
        bestMatch = {
          score: item.score,
          name: recording.title,
          artist: recording.artists?.[0]?.name || 'Unknown Artist',
          album: recording.releases?.[0]?.title || 'Unknown Album',
        };
      }
    }
  }

  if (!bestMatch) {
    return null;
  }

  return {
    name: bestMatch.name,
    artist: bestMatch.artist,
    album: bestMatch.album,
    releaseDate: '',
  };
}
