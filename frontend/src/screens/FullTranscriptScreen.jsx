import React, { useState, useRef, useEffect } from 'react';
import './FullTranscriptScreen.css';
import TopHeader from '../components/TopHeader';

function FullTranscriptScreen({ recording, audioTab, transcriptionTab, transcription, isTranscribing, userAudioUrl, synthesizedAudioUrl, onClose }) {
    const [isPlaying, setIsPlaying] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);
    const audioRef = useRef(null);
    const seekerRef = useRef(null);

    // Fixed: use real audio URLs from parent — previously null for all real recordings
    const audioUrl = audioTab === 'cleaned' ? synthesizedAudioUrl : userAudioUrl;

    useEffect(() => {
        if (audioRef.current) {
            if (isPlaying) {
                audioRef.current.play().catch(() => {});
            } else {
                audioRef.current.pause();
            }
        }
    }, [isPlaying]);

    const handleTimeUpdate = () => {
        if (audioRef.current) setCurrentTime(audioRef.current.currentTime);
    };

    const handleLoadedMetadata = () => {
        if (audioRef.current && isFinite(audioRef.current.duration)) {
            setDuration(audioRef.current.duration);
        }
    };

    const handleSeek = (e) => {
        if (!seekerRef.current || !audioUrl) return;
        const rect = seekerRef.current.getBoundingClientRect();
        const pct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
        const newTime = pct * duration;
        if (audioRef.current) { audioRef.current.currentTime = newTime; setCurrentTime(newTime); }
    };

    const getFullText = () => {
        const source = transcription || recording?.transcription;
        if (!source) return null;
        return transcriptionTab === 'raw' ? source.raw : source.cleaned;
    };

    const fullText = getFullText();

    const formatTime = (t) => {
        const m = Math.floor(t / 60);
        const s = Math.floor(t % 60);
        return `${m}:${s.toString().padStart(2, '0')}`;
    };

    return (
        <div className="full-transcript-screen">
            <TopHeader title="Full Transcript" showBack={true} onBack={onClose} showSearch={false} />

            {audioUrl && (
                <audio
                    ref={audioRef}
                    src={audioUrl}
                    onTimeUpdate={handleTimeUpdate}
                    onLoadedMetadata={handleLoadedMetadata}
                    onEnded={() => setIsPlaying(false)}
                />
            )}

            <div className="transcript-content">
                <div className="mini-player">
                    <button className="mini-play-btn" onClick={() => setIsPlaying(!isPlaying)} disabled={!audioUrl}>
                        {isPlaying ? (
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" /></svg>
                        ) : (
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z" /></svg>
                        )}
                    </button>
                    <div className="mini-seeker-container">
                        <div className="mini-seeker-track" ref={seekerRef} onClick={handleSeek}>
                            <div className="mini-seeker-progress" style={{ width: `${duration > 0 ? (currentTime / duration) * 100 : 0}%` }}></div>
                            <div className="mini-seeker-handle" style={{ left: `${duration > 0 ? (currentTime / duration) * 100 : 0}%` }}></div>
                        </div>
                        <div className="mini-time-info">
                            <span>{formatTime(currentTime)}</span>
                            <span>{formatTime(duration)}</span>
                        </div>
                    </div>
                </div>

                <div className="scrollable-text-box">
                    {isTranscribing ? (
                        <p style={{ color: 'var(--text-secondary)', fontStyle: 'italic' }}>Transcribing…</p>
                    ) : fullText ? (
                        <p>{fullText}</p>
                    ) : (
                        <p style={{ color: 'var(--text-secondary)', fontStyle: 'italic' }}>Not available yet.</p>
                    )}
                </div>
            </div>
        </div>
    );
}

export default FullTranscriptScreen;
