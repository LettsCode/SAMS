import React from 'react';
import './StutterInsightsModal.css';

function StutterInsightsModal({ isOpen, stats, onViewReview }) {
    if (!isOpen) return null;

    return (
        <div className="modal-overlay">
            <div className="modal-content insights-content">
                <div className="insights-header">
                    <h2 className="modal-title" style={{ fontSize: '1.4rem' }}>Practice Statistics</h2>
                </div>

                {stats ? (
                    <>
                        <div className="insights-grid">
                            <div className="insight-card full-width">
                                <span className="insight-label">Number of stutters</span>
                                <span className="insight-value">{stats.stutterCount}</span>
                            </div>
                        </div>

                        {stats.frequentWords && stats.frequentWords.length > 0 && (
                            <div className="frequent-words-section">
                                <span className="insight-label">Most frequently stuttered words:</span>
                                <ol className="words-list">
                                    {stats.frequentWords.map((word, index) => (
                                        <li key={index}>{word}</li>
                                    ))}
                                </ol>
                            </div>
                        )}
                    </>
                ) : (
                    <div className="not-available-message" style={{ margin: '40px 0', textAlign: 'center', color: 'var(--text-secondary)', fontStyle: 'italic' }}>
                        Statistics not yet available
                    </div>
                )}

                <button className="view-full-btn" onClick={onViewReview}>
                    Done
                </button>
            </div>
        </div>
    );
}

export default StutterInsightsModal;
