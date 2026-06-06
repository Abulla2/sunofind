/** Mic settings tuned for music fingerprinting — filters hurt match quality. */
export const MIC_CONSTRAINTS = {
  echoCancellation: false,
  noiseSuppression: false,
  autoGainControl: false,
  channelCount: 1,
};

export function encodeWav(samples, sampleRate) {
  const dataSize = samples.length * 2;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);

  const writeString = (offset, value) => {
    for (let i = 0; i < value.length; i += 1) {
      view.setUint8(offset + i, value.charCodeAt(i));
    }
  };

  writeString(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeString(8, 'WAVE');
  writeString(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeString(36, 'data');
  view.setUint32(40, dataSize, true);

  let offset = 44;
  for (let i = 0; i < samples.length; i += 1) {
    const sample = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, sample < 0 ? sample * 32768 : sample * 32767, true);
    offset += 2;
  }

  return buffer;
}

/**
 * Record raw PCM from the microphone and return a WAV buffer.
 * Returns the audio context analyser so the UI can show live levels.
 */
export async function startMicrophoneCapture() {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: MIC_CONSTRAINTS });
  const audioContext = new AudioContext();
  const source = audioContext.createMediaStreamSource(stream);
  const analyser = audioContext.createAnalyser();
  analyser.fftSize = 256;
  source.connect(analyser);

  const silentGain = audioContext.createGain();
  silentGain.gain.value = 0;

  const processor = audioContext.createScriptProcessor(4096, 1, 1);
  const pcmChunks = [];

  processor.onaudioprocess = (event) => {
    pcmChunks.push(new Float32Array(event.inputBuffer.getChannelData(0)));
  };

  source.connect(processor);
  processor.connect(silentGain);
  silentGain.connect(audioContext.destination);

  return {
    stream,
    audioContext,
    analyser,
    processor,
    silentGain,
    source,
    pcmChunks,
    finish: async () => {
      processor.disconnect();
      silentGain.disconnect();
      source.disconnect();
      stream.getTracks().forEach((track) => track.stop());

      const totalSamples = pcmChunks.reduce((sum, chunk) => sum + chunk.length, 0);
      const merged = new Float32Array(totalSamples);
      let position = 0;

      for (const chunk of pcmChunks) {
        merged.set(chunk, position);
        position += chunk.length;
      }

      const sampleRate = audioContext.sampleRate;
      const durationSec = Math.round(totalSamples / sampleRate);
      const wavBuffer = encodeWav(merged, sampleRate);

      await audioContext.close().catch(() => {});

      return { wavBuffer, durationSec, sampleRate, totalSamples };
    },
  };
}
