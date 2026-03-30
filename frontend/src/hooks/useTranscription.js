import { useState, useCallback } from 'react';

/**
 * useTranscription
 *
 * Stage 3: Will call Gemini API for speech-to-text transcription.
 * Currently a stub — transcription is not yet available.
 *
 * Returns:
 *  - transcribe: function(blob, audioStorageId)
 *  - transcription: { raw, cleaned } | null
 *  - stats: { stutterCount, frequentWords } | null
 *  - isLoading: boolean
 *  - error: string | null
 */
export default function useTranscription() {
  const [transcription, setTranscription] = useState(null);
  const [stats, setStats] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // TODO Stage 3: Replace with Gemini STT API call
  const transcribe = useCallback(async (audioBlob, audioStorageId) => {
    // No-op until Gemini STT is wired up in Stage 3
  }, []);

  return { transcribe, transcription, stats, isLoading, error };
}
