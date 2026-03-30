import { useState, useCallback } from 'react';

/**
 * useVoiceSynthesis
 *
 * Stage 7: Will call ElevenLabs TTS to generate edited (stutter-free) audio.
 * Currently a stub — synthesis is not yet available.
 *
 * Returns:
 *  - synthesize: function(text, audioStorageId)
 *  - synthesizedAudioUrl: string | null
 *  - isLoading: boolean
 *  - error: string | null
 *  - clearSynthesis: function()
 */
const useVoiceSynthesis = () => {
  const [isLoading] = useState(false);
  const [error] = useState(null);
  const [synthesizedAudioUrl] = useState(null);

  // TODO Stage 7: Replace with ElevenLabs TTS API call
  const synthesize = useCallback(async () => {
    // No-op until ElevenLabs TTS is wired up in Stage 7
  }, []);

  const clearSynthesis = useCallback(() => {}, []);

  return { synthesize, synthesizedAudioUrl, isLoading, error, clearSynthesis };
};

export default useVoiceSynthesis;
