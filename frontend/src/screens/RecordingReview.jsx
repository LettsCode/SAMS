import React, { useState, useRef, useEffect } from 'react';
import './RecordingReview.css';
import StutterInsightsModal from '../components/StutterInsightsModal';
import TopHeader from '../components/TopHeader';
import FullTranscriptScreen from './FullTranscriptScreen';
import { loadBlob } from '../hooks/useAudioStorage';
import useTranscription from '../hooks/useTranscription';
import useVoiceSynthesis from '../hooks/useVoiceSynthesis';

function RecordingReview({ recording, projectName, onRename, onUpdateTranscription, onNavigate, onBack }) {
    const [audioTab, setAudioTab] = useState('raw');
    const [transcriptionTab, setTranscriptionTab] = useState('raw');
    const [isEditingName, setIsEditingName] = useState(false);
    const [tempName, setTempName] = useState(recording?.name || '');
    const [isInsightsModalOpen, setIsInsightsModalOpen] = useState(false);
    const [isFullTranscriptOpen, setIsFullTranscriptOpen] = useState(false);
    const [isPlaying, setIsPlaying] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);
    const [userAudioUrl, setUserAudioUrl] = useState(null);

    const { transcribe, transcription, stats, isLoading: isTranscribing, error: transcriptionError } = useTranscription();
    const { synthesize, synthesizedAudioUrl, isLoading: isSynthesizing } = useVoiceSynthesis();

    const audioRef = useRef(null);
    const seekerRef = useRef(null);
    const transcriptionStartedRef = useRef(false);

    // Load real audio blob from IndexedDB
    useEffect(() => {
        if (recording?.audioStorageId) {
            loadBlob(recording.audioStorageId).then(blob => {
                if (blob) {
                    const url = URL.createObjectURL(blob);
                    setUserAudioUrl(url);
                    if (audioRef.current) audioRef.current.src = url;
                    if (!transcriptionStartedRef.current && !recording.transcription) {
                        transcriptionStartedRef.current = true;
                        transcribe(blob, recording.audioStorageId);
                    }
                }
            }).catch(err => console.error('Failed to load audio:', err));
        }
    }, [recording?.audioStorageId, recording?.transcription, transcribe]);

    // Save transcription back to project state when it arrives
    useEffect(() => {
        if (transcription && onUpdateTranscription) {
            onUpdateTranscription(recording.id, transcription);
        }
    }, [transcription, recording.id, onUpdateTranscription]);

    // Play / pause
    useEffect(() => {
        if (audioRef.current) {
            if (isPlaying) {
                audioRef.current.play().catch(() => {});
            } else {
                audioRef.current.pause();
            }
        }
    }, [isPlaying, audioTab]);

    const handleTimeUpdate = () => {
        if (audioRef.current) setCurrentTime(audioRef.current.currentTime);
    };

    const handleLoadedMetadata = () => {
        if (!audioRef.current) return;
        let dur = audioRef.current.duration;
        // WebM recorded by MediaRecorder reports Infinity — fall back to stored string
        if (!isFinite(dur) && recording?.duration) {
            const parts = recording.duration.split(':');
            if (parts.length === 2) dur = parseInt(parts[0], 10) * 60 + parseInt(parts[1], 10);
        }
        if (isFinite(dur)) setDuration(dur);
    };

    const handleSeek = (e) => {
        if (!seekerRef.current) return;
        const rect = seekerRef.current.getBoundingClientRect();
        const pct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
        const newTime = pct * duration;
        if (audioRef.current) { audioRef.current.currentTime = newTime; setCurrentTime(newTime); }
    };

    const handleSkip = (secs) => {
        if (!audioRef.current) return;
        const newTime = Math.max(0, Math.min(duration, audioRef.current.currentTime + secs));
        audioRef.current.currentTime = newTime;
        setCurrentTime(newTime);
    };

    const handleRename = () => {
        if (tempName.trim() && tempName !== recording?.name) onRename(recording.id, tempName);
        setIsEditingName(false);
    };

    const getDisplayedTranscription = () => {
        if (isTranscribing) return 'Transcribing…';
        const source = transcription || recording?.transcription;
        if (source) return transcriptionTab === 'raw' ? source.raw : source.cleaned;
        if (transcriptionError) return `Error: ${transcriptionError}`;
        return 'Not available yet.';
    };

    const formatTime = (t) => {
        const m = Math.floor(t / 60);
        const s = Math.floor(t % 60);
        return `${m}:${s.toString().padStart(2, '0')}`;
    };

    // Select audio source based on current tab
    const activeAudioUrl = (audioTab === 'cleaned' && synthesizedAudioUrl) ? synthesizedAudioUrl : userAudioUrl;

    if (isFullTranscriptOpen) {
        return (
            <FullTranscriptScreen
                recording={recording}
                audioTab={audioTab}
                transcriptionTab={transcriptionTab}
                transcription={transcription}
                isTranscribing={isTranscribing}
                userAudioUrl={userAudioUrl}
                synthesizedAudioUrl={synthesizedAudioUrl}
                onClose={() => setIsFullTranscriptOpen(false)}
            />
        );
    }

    return (
        <div className="review-screen-container">
            <TopHeader
                showBack={true}
                onBack={onBack}
                showSearch={false}
                title={
                    isEditingName ? (
                        <div className="header-name-edit">
                            <input
                                type="text"
                                value={tempName}
                                onChange={(e) => setTempName(e.target.value)}
                                onBlur={handleRename}
                                onKeyDown={(e) => e.key === 'Enter' && handleRename()}
                                autoFocus
                            />
                        </div>
                    ) : (
                        <div className="header-display-name" onClick={() => setIsEditingName(true)}>
                            {projectName && `${projectName} - `}{recording?.name || 'practice 1'}
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="edit-icon-header">
                                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                            </svg>
                        </div>
                    )
                }
            />
            <div className="review-screen">
                {activeAudioUrl && (
                    <audio
                        ref={audioRef}
                        src={activeAudioUrl}
                        onTimeUpdate={handleTimeUpdate}
                        onLoadedMetadata={handleLoadedMetadata}
                        onEnded={() => setIsPlaying(false)}
                    />
                )}

                <div className="review-primary-actions">
                    <button className="view-stats-btn-large" style={{ flex: 1 }} onClick={() => setIsInsightsModalOpen(true)}>
                        view practice statistics
                    </button>
                </div>

                <div className="visual-audio-section">
                    <div className="tab-controls">
                        <button className={`tab-btn ${audioTab === 'raw' ? 'active' : ''}`} onClick={() => { setAudioTab('raw'); setIsPlaying(false); }}>
                            Raw
                        </button>
                        <button className={`tab-btn ${audioTab === 'cleaned' ? 'active' : ''}`} onClick={() => setAudioTab('cleaned')}>
                            Edited (- stutter)
                        </button>
                    </div>

                    {audioTab === 'cleaned' && !synthesizedAudioUrl && (
                        <div className="not-available-message" style={{ margin: '10px 0', textAlign: 'center', color: 'var(--text-secondary)', fontStyle: 'italic', fontSize: 'var(--font-size-small)' }}>
                            not available yet
                        </div>
                    )}

                    <div className="waveform-container">
                        <div className="seeker-track" ref={seekerRef} onClick={handleSeek}>
                            <div className="seeker-progress" style={{ width: `${(currentTime / duration) * 100 || 0}%` }}></div>
                            <div className="seeker-handle" style={{ left: `${(currentTime / duration) * 100 || 0}%` }}></div>
                        </div>
                    </div>

                    <div className="time-display">
                        <span>{formatTime(currentTime)}</span>
                        <span>{formatTime(duration)}</span>
                    </div>

                    <div className="playback-buttons">
                        <button className="skip-btn" onClick={() => handleSkip(-10)}>
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M11 17l-5-5 5-5M18 17l-5-5 5-5" />
                            </svg>
                            <span>10</span>
                        </button>
                        <button className={`play-pause-btn ${isPlaying ? 'playing' : ''}`} onClick={() => setIsPlaying(!isPlaying)}>
                            {isPlaying ? (
                                <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" /></svg>
                            ) : (
                                <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z" /></svg>
                            )}
                        </button>
                        <button className="skip-btn" onClick={() => handleSkip(10)}>
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M13 17l5-5-5-5M6 17l5-5-5-5" />
                            </svg>
                            <span>10</span>
                        </button>
                    </div>
                </div>

                <div className="transcription-section">
                    <div className="tab-controls">
                        <button className={`tab-btn ${transcriptionTab === 'raw' ? 'active' : ''}`} onClick={() => setTranscriptionTab('raw')}>Raw</button>
                        <button className={`tab-btn ${transcriptionTab === 'cleaned' ? 'active' : ''}`} onClick={() => setTranscriptionTab('cleaned')}>Edited (- stutter)</button>
                    </div>

                    <div style={{ position: 'relative' }}>
                        <div className="transcription-box demo-box">
                            <div className="dynamic-caption-container">
                                <p className={`active-caption-text ${isTranscribing ? 'transcribing' : ''}`}>
                                    {getDisplayedTranscription() || '\u00A0'}
                                </p>
                            </div>
                        </div>
                        <button
                            className="expand-transcript-btn"
                            title="View Full Transcript"
                            onClick={() => { setIsPlaying(false); setIsFullTranscriptOpen(true); }}
                            style={{ position: 'absolute', top: '-15px', right: '-12px', background: 'var(--card-bg)', border: '1.5px solid var(--border-color)', color: 'var(--text-primary)', width: '32px', height: '32px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: '0 2px 6px rgba(0,0,0,0.1)' }}
                        >
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M12 5v14M5 12h14" />
                            </svg>
                        </button>
                    </div>
                </div>

                <StutterInsightsModal
                    isOpen={isInsightsModalOpen}
                    stats={stats || recording?.stats || null}
                    onViewReview={() => setIsInsightsModalOpen(false)}
                />
            </div>
        </div>
    );
}

export default RecordingReview;
