import { useState, useRef, useCallback, useEffect } from 'react';

/**
 * useAudioRecorder
 *
 * Manages the full recording lifecycle:
 * - Requests mic permission
 * - Records via MediaRecorder, accumulating chunks
 * - Provides a real-time waveform data array via Web Audio AnalyserNode
 * - Exposes: start, pause, resume, stop → returns Blob
 *
 * Returns:
 *   { status, duration, waveformData, startRecording, pauseRecording,
 *     resumeRecording, stopRecording, playbackBlob, playbackUrl }
 */
export default function useAudioRecorder() {
  const [status, setStatus] = useState('idle'); // idle | requesting | active | paused | stopped
  const [duration, setDuration] = useState(0);
  const [waveformData, setWaveformData] = useState(new Uint8Array(32).fill(128));
  const [recordingBlob, setRecordingBlob] = useState(null);
  const [recordingUrl, setRecordingUrl] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null); // blob URL built from chunks so far (available while paused)

  const streamRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);
  const timerRef = useRef(null);
  const animFrameRef = useRef(null);
  const analyserRef = useRef(null);
  const audioCtxRef = useRef(null);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      _stopTimerAndAnimation();
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(t => t.stop());
      }
      if (audioCtxRef.current) {
        audioCtxRef.current.close();
      }
    };
  }, []);

  function _stopTimerAndAnimation() {
    clearInterval(timerRef.current);
    cancelAnimationFrame(animFrameRef.current);
  }

  function _startTimer() {
    timerRef.current = setInterval(() => {
      setDuration(prev => prev + 1);
    }, 1000);
  }

  function _startWaveformLoop() {
    const analyser = analyserRef.current;
    if (!analyser) return;
    const data = new Uint8Array(analyser.frequencyBinCount);
    const tick = () => {
      analyser.getByteTimeDomainData(data);
      setWaveformData(new Uint8Array(data));
      animFrameRef.current = requestAnimationFrame(tick);
    };
    tick();
  }

  const startRecording = useCallback(async () => {
    try {
      setStatus('requesting');
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          // Disable browser voice-call processing — it makes recordings
          // sound muffled and quiet. We want clean, unprocessed audio.
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        }
      });
      streamRef.current = stream;

      // Set up Web Audio analyser for live waveform
      const audioCtx = new AudioContext();
      audioCtxRef.current = audioCtx;
      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 64;
      source.connect(analyser);
      analyserRef.current = analyser;

      // Set up MediaRecorder
      chunksRef.current = [];
      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : MediaRecorder.isTypeSupported('audio/webm')
          ? 'audio/webm'
          : 'audio/mp4';

      const recorder = new MediaRecorder(stream, { mimeType });
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: mimeType });
        const url = URL.createObjectURL(blob);
        setRecordingBlob(blob);
        setRecordingUrl(url);
      };

      recorder.start(200); // collect chunks every 200ms
      setStatus('active');
      setDuration(0);
      _startTimer();
      _startWaveformLoop();
    } catch (err) {
      console.error('Microphone access denied or unavailable:', err);
      setStatus('idle');
    }
  }, []);

  const pauseRecording = useCallback(() => {
    if (mediaRecorderRef.current && status === 'active') {
      // requestData() flushes any audio the recorder hasn't emitted yet
      // into ondataavailable before we pause, so our chunks are up to date.
      mediaRecorderRef.current.requestData();

      // Build a preview blob from all chunks collected so far.
      // We do this in a short timeout so requestData's ondataavailable
      // fires first and the new chunk is in chunksRef before we build.
      setTimeout(() => {
        if (chunksRef.current.length > 0) {
          const mimeType = mediaRecorderRef.current?.mimeType || 'audio/webm';
          const blob = new Blob(chunksRef.current, { type: mimeType });
          const url = URL.createObjectURL(blob);
          setPreviewUrl(prev => {
            if (prev) URL.revokeObjectURL(prev); // clean up old preview
            return url;
          });
        }
      }, 100);

      mediaRecorderRef.current.pause();
      _stopTimerAndAnimation();
      setStatus('paused');
      // Show flat waveform when paused
      setWaveformData(new Uint8Array(32).fill(128));
    }
  }, [status]);

  const resumeRecording = useCallback(() => {
    if (mediaRecorderRef.current && status === 'paused') {
      mediaRecorderRef.current.resume();
      setStatus('active');
      _startTimer();
      _startWaveformLoop();
    }
  }, [status]);

  /**
   * stopRecording — finalises and returns the blob asynchronously.
   * The blob is also stored in state as `recordingBlob` / `recordingUrl`.
   */
  const stopRecording = useCallback(() => {
    return new Promise((resolve) => {
      const recorder = mediaRecorderRef.current;
      if (!recorder) return resolve(null);

      _stopTimerAndAnimation();

      // Stop all mic tracks
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(t => t.stop());
      }

      recorder.onstop = () => {
        const mimeType = recorder.mimeType || 'audio/webm';
        const blob = new Blob(chunksRef.current, { type: mimeType });
        const url = URL.createObjectURL(blob);
        setRecordingBlob(blob);
        setRecordingUrl(url);
        setStatus('stopped');
        resolve({ blob, url });
      };

      recorder.stop();
    });
  }, []);

  // Toggle helper used by Recording screen
  const toggleRecording = useCallback(() => {
    if (status === 'active') pauseRecording();
    else if (status === 'paused') resumeRecording();
    else startRecording();
  }, [status, startRecording, pauseRecording, resumeRecording]);

  return {
    status,
    duration,
    waveformData,
    recordingBlob,
    recordingUrl,
    previewUrl,
    startRecording,
    pauseRecording,
    resumeRecording,
    stopRecording,
    toggleRecording,
  };
}
