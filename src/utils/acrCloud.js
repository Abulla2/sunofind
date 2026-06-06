/**
 * ACRCloud Identify API (fingerprint-based audio recognition).
 * Auth: HMAC-SHA1 signature, base64-encoded (signature_version 1).
 */

async function signRequest(stringToSign, accessSecret) {
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(accessSecret),
    { name: 'HMAC', hash: 'SHA-1' },
    false,
    ['sign']
  );

  const signature = await crypto.subtle.sign(
    'HMAC',
    key,
    new TextEncoder().encode(stringToSign)
  );

  return btoa(String.fromCharCode(...new Uint8Array(signature)));
}

export async function identifyAudio(audioBlob) {
  const host = import.meta.env.VITE_ACR_HOST;
  const accessKey = import.meta.env.VITE_ACR_KEY;
  const accessSecret = import.meta.env.VITE_ACR_SECRET;

  if (!host || !accessKey || !accessSecret) {
    throw new Error('ACRCloud credentials not configured. Add VITE_ACR_HOST, VITE_ACR_KEY, and VITE_ACR_SECRET to .env');
  }

  const audioBuffer = await audioBlob.arrayBuffer();
  const sampleBytes = audioBuffer.byteLength;

  if (sampleBytes === 0) {
    throw new Error('Recorded audio is empty');
  }

  const timestamp = Math.floor(Date.now() / 1000).toString();
  const httpMethod = 'POST';
  const httpUri = '/v1/identify';
  const dataType = 'audio';
  const signatureVersion = '1';

  const stringToSign = `${httpMethod}\n${httpUri}\n${accessKey}\n${dataType}\n${signatureVersion}\n${timestamp}`;
  const signature = await signRequest(stringToSign, accessSecret);

  const extension = audioBlob.type.includes('webm') ? 'webm' : 'wav';
  const formData = new FormData();
  formData.append('sample', new Blob([audioBuffer], { type: audioBlob.type || 'application/octet-stream' }), `sample.${extension}`);
  formData.append('sample_bytes', sampleBytes.toString());
  formData.append('access_key', accessKey);
  formData.append('data_type', dataType);
  formData.append('signature_version', signatureVersion);
  formData.append('timestamp', timestamp);
  formData.append('signature', signature);

  const response = await fetch(`https://${host}${httpUri}`, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    throw new Error(`ACRCloud request failed (${response.status})`);
  }

  return response.json();
}

export function parseRecognitionResult(result) {
  if (!result?.status || result.status.code !== 0) {
    return null;
  }

  const track = result.metadata?.music?.[0];
  if (!track) {
    return null;
  }

  return {
    name: track.title || 'Unknown Song',
    artist: track.artists?.[0]?.name || 'Unknown Artist',
    album: track.album?.name || 'Unknown Album',
    releaseDate: track.release_date || '',
  };
}
