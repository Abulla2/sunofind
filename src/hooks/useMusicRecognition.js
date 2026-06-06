import { useCallback, useRef, useState } from 'react';
import { startMicrophoneCapture } from '../utils/audioCapture';
import { identifyAudio, parseRecognitionResult } from '../utils/acoustid';
import { createHistoryEntry } from '../utils/storage';

const RECORD_DURATION_MS = 10000;

export function useMusicRecognition({ onSuccess, onNotFound, onError }) {
  const [isListening, setIsListening] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [audioLevels, setAudioLevels] = useState([]);

  const captureRef = useRef(null);
  const animationFrameRef = useRef(null);
  const isActiveRef = useRef(false);

  const cleanup = useCallback(async () => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }

    if (captureRef.current) {
      try {
        captureRef.current.processor?.disconnect();
        captureRef.current.silentGain?.disconnect();
        captureRef.current.source?.disconnect();
        captureRef.current.stream?.getTracks().forEach((track) => track.stop());
        await captureRef.current.audioContext?.close().catch(() => {});
      } catch {
        // Ignore cleanup errors.
      }
      captureRef.current = null;
    }

    setAudioLevels([]);
  }, []);

  const startLevelMonitoring = useCallback((analyser) => {
    const buffer = new Uint8Array(analyser.frequencyBinCount);

    const update = () => {
      if (!isActiveRef.current) {
        return;
      }

      analyser.getByteFrequencyData(buffer);
      const barCount = 12;
      const step = Math.max(1, Math.floor(buffer.length / barCount));
      const levels = Array.from({ length: barCount }, (_, index) => buffer[index * step]);
      setAudioLevels(levels);
      animationFrameRef.current = requestAnimationFrame(update);
    };

    update();
  }, []);

  const recognizeSong = useCallback(async () => {
    if (isListening || isProcessing) {
      return;
    }

    isActiveRef.current = true;
    setIsListening(true);

    try {
      const capture = await startMicrophoneCapture();
      captureRef.current = capture;
      startLevelMonitoring(capture.analyser);

      await new Promise((resolve) => setTimeout(resolve, RECORD_DURATION_MS));

      isActiveRef.current = false;
      setIsListening(false);
      setIsProcessing(true);

      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = null;
      }

      const { wavBuffer, durationSec, totalSamples, sampleRate } = await capture.finish();
      captureRef.current = null;

      if (totalSamples < sampleRate * 3) {
        throw new Error('Recording too short. Hold the phone closer to the speaker and try again.');
      }

      const result = await identifyAudio(wavBuffer, durationSec);
      const song = parseRecognitionResult(result);

      if (song) {
        const entry = createHistoryEntry(song);
        onSuccess?.({ ...entry, ...song });
      } else {
        onNotFound?.();
      }
    } catch (error) {
      console.error('Music recognition failed:', error);
      onError?.(error);
    } finally {
      isActiveRef.current = false;
      setIsListening(false);
      setIsProcessing(false);
      await cleanup();
    }
  }, [cleanup, isListening, isProcessing, onError, onNotFound, onSuccess, startLevelMonitoring]);

  return {
    recognizeSong,
    isListening,
    isProcessing,
    audioLevels,
    recordDurationSec: RECORD_DURATION_MS / 1000,
  };
}
