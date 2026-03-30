import React, { useState, useRef, useEffect } from 'react';
import './Recording.css';
import SaveRecordingModal from '../components/SaveRecordingModal';
import StutterInsightsModal from '../components/StutterInsightsModal';
import DiscardConfirmationModal from '../components/DiscardConfirmationModal';
import useAudioRecorder from '../hooks/useAudioRecorder';
import { saveBlob } from '../hooks/useAudioStorage';

function Recording({ onComplete, onNavigateToReview, isAddingToExisting, existingRecordingCount, nextProjectName }) {
    const [isSaveModalOpen, setIsSaveModalOpen] = useState(false);
    const [isInsightsModalOpen, setIsInsightsModalOpen] = useState(false);
    const [isDiscardModalOpen, setIsDiscardModalOpen] = useState(false);
    const [recordingName, setRecordingName] = useState('');
    const [isPlayingBack, setIsPlayingBack] = useState(false);
    const [isSaving, setIsSaving] = useState(false);

    const playbackAudioRef = useRef(null);
    const canvasRef = useRef(null);

    const {
        status,
        duration,
        waveformData,
        previewUrl,
        recordingBlob,
        recordingUrl,
        toggleRecording,
        stopRecording,
    } = useAudioRecorder();

    const isRecording = status === 'active';
    const hasStarted = status !== 'idle' && status !== 'requesting';
    const isPaused = status === 'paused';

    // --- Live waveform on canvas ---
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        const W = canvas.width;
        const H = canvas.height;

        ctx.clearRect(0, 0, W, H);

        const data = waveformData;
        const barCount = 40;
        const barWidth = W / barCount - 2;
        const step = Math.floor(data.length / barCount);

        for (let i = 0; i < barCount; i++) {
            const sample = data[i * step] ?? 128;
            // Normalise 0-255 → -1 to 1, then amplify so quiet speech is still visible
            const normalized = Math.min(1, Math.abs((sample - 128) / 128) * 5);
            const barHeight = Math.max(4, normalized * H * 0.9);
            const x = i * (barWidth + 2);
            const y = (H - barHeight) / 2;

            const alpha = isRecording ? 1 : 0.4;
            ctx.fillStyle = isRecording
                ? `rgba(108, 99, 255, ${alpha})`
                : `rgba(160, 160, 180, ${alpha})`;
            ctx.beginPath();
            ctx.roundRect(x, y, barWidth, barHeight, 3);
            ctx.fill();
        }
    }, [waveformData, isRecording]);

    // Sync playback audio with the latest preview URL (built on each pause)
    useEffect(() => {
        const audio = playbackAudioRef.current;
        if (!audio || !previewUrl) return;
        console.log("Syncing previewUrl to audio src:", previewUrl);
        audio.src = previewUrl;
        audio.load(); // Force the audio element to re-read the blob
    }, [previewUrl]);

    const handleMainCirclePress = () => {
        if (status === 'idle' || status === 'requesting') {
            toggleRecording(); // starts recording
        } else if (status === 'active') {
            toggleRecording(); // pauses
        } else if (status === 'paused') {
            // Stop any in-progress preview playback before resuming
            if (isPlayingBack) {
                playbackAudioRef.current?.pause();
                setIsPlayingBack(false);
            }
            toggleRecording(); // resumes
        }
    };

    const togglePlayback = (e) => {
        e.stopPropagation();
        const audio = playbackAudioRef.current;
        if (!audio) return;
        console.log("Toggle playback, current src:", audio.src, "isPaused?:", audio.paused);
        if (isPlayingBack) {
            audio.pause();
            setIsPlayingBack(false);
        } else {
            audio.play().then(() => {
                console.log("Playback started successfully");
                setIsPlayingBack(true);
            }).catch(err => {
                console.error("Playback failed:", err);
            });
        }
    };

    const handleDiscard = () => setIsDiscardModalOpen(true);

    const confirmDiscard = async () => {
        await stopRecording(); // finalise & release mic even if discarding
        setIsDiscardModalOpen(false);
        onComplete();
    };

    const handleFinish = async () => {
        // Stop the recorder first to get the blob
        setIsSaving(true);
        const result = await stopRecording();
        setIsSaving(false);

        if (isAddingToExisting) {
            const nextIndex = existingRecordingCount + 1;
            const name = `practice ${nextIndex}`;
            setRecordingName(name);
            setIsInsightsModalOpen(true);
        } else {
            setIsSaveModalOpen(true);
        }
        // Store the result for use in save handlers — keep in closure via ref
        // (blob is also available via recordingBlob in hook state, but onstop is async)
        if (result) {
            _pendingResult.current = result;
        }
    };

    const _pendingResult = useRef(null);

    const _persistAndNavigate = async (name) => {
        const result = _pendingResult.current || { blob: recordingBlob, url: recordingUrl };
        if (!result?.blob) {
            onNavigateToReview({ id: Date.now(), name, duration: formatTime(duration) });
            return;
        }
        const storageId = `audio_${Date.now()}`;
        await saveBlob(storageId, result.blob);
        onNavigateToReview({
            id: Date.now(),
            name,
            duration: formatTime(duration),
            audioStorageId: storageId,
        });
    };

    const handleSaveName = async (name) => {
        setRecordingName(name);
        setIsSaveModalOpen(false);
        setIsInsightsModalOpen(true);
    };

    const handleInsightsDismiss = () => {
        setIsInsightsModalOpen(false);
        _persistAndNavigate(recordingName);
    };

    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    const getStatusLabel = () => {
        if (status === 'requesting') return 'Requesting mic…';
        if (isRecording) return 'Recording…';
        if (isPaused) return 'Paused';
        if (isSaving) return 'Saving…';
        return 'Ready to Record';
    };

    return (
        <div className="recording-screen">
            {/* Hidden audio element for playback preview */}
            <audio
                ref={playbackAudioRef}
                onEnded={() => setIsPlayingBack(false)}
                style={{ display: 'none' }}
            />

            <div className="status-indicator">
                <div className={`recording-dot ${isRecording ? 'active' : ''}`}></div>
                <span>{getStatusLabel()}</span>
            </div>

            <div className="timer-display">
                {formatTime(duration)}
            </div>

            <div className="recording-graphics-placeholder">
                {/* Playback button — visible when paused and preview audio is ready */}
                {isPaused && previewUrl && (
                    <button
                        className={`play-back-btn ${isPlayingBack ? 'playing' : ''}`}
                        onClick={togglePlayback}
                        aria-label={isPlayingBack ? 'Pause playback' : 'Play back recording'}
                    >
                        {isPlayingBack ? (
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                                <rect x="6" y="4" width="4" height="16" />
                                <rect x="14" y="4" width="4" height="16" />
                            </svg>
                        ) : (
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M8 5v14l11-7z" />
                            </svg>
                        )}
                    </button>
                )}

                {/* Live waveform canvas */}
                <canvas
                    ref={canvasRef}
                    width={300}
                    height={80}
                    className={`waveform-canvas ${isRecording ? 'active' : ''}`}
                    aria-hidden="true"
                />
            </div>

            <div className="recording-actions">
                <div
                    className={`main-record-circle ${isRecording ? 'recording' : ''} ${status === 'requesting' ? 'requesting' : ''}`}
                    onClick={handleMainCirclePress}
                >
                    <div className={isRecording ? 'inner-square' : 'inner-circle'}></div>
                </div>

                <p className="instruction-text">
                    {isRecording ? 'Tap to Pause' : isPaused ? 'Tap to Resume' : 'Tap to Start'}
                </p>

                {isPaused && (
                    <div className="paused-actions">
                        <button
                            className="finish-btn-inline"
                            onClick={handleFinish}
                            disabled={isSaving}
                        >
                            {isSaving ? 'Saving…' : 'Finish'}
                        </button>
                        <button className="discard-btn-inline" onClick={handleDiscard}>
                            Discard
                        </button>
                    </div>
                )}
            </div>

            <SaveRecordingModal
                isOpen={isSaveModalOpen}
                onSave={handleSaveName}
                onCancel={() => setIsSaveModalOpen(false)}
                initialValue={nextProjectName}
            />

            <StutterInsightsModal
                isOpen={isInsightsModalOpen}
                onViewReview={handleInsightsDismiss}
            />

            <DiscardConfirmationModal
                isOpen={isDiscardModalOpen}
                onConfirm={confirmDiscard}
                onCancel={() => setIsDiscardModalOpen(false)}
            />
        </div>
    );
}

export default Recording;
