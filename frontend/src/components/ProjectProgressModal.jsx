import React from 'react';
import './ProjectProgressModal.css';

function ProjectProgressModal({ isOpen, onClose, projectName, recordings = [] }) {
    if (!isOpen) return null;

    // Build chart data from real recordings
    const chartData = recordings
        .map((rec, i) => ({
            label: rec.name || `Session ${i + 1}`,
            count: rec.stats?.stutterCount ?? 0,
        }));

    const hasEnoughData = chartData.length >= 2;

    // Chart layout constants
    const W = 300, H = 190;
    const padL = 45, padR = 20, padT = 25, padB = 35;
    const chartW = W - padL - padR;
    const chartH = H - padT - padB;
    const maxCount = Math.max(...chartData.map(d => d.count), 1);

    const xFor = (i) => padL + (i / (chartData.length - 1)) * chartW;
    const yFor = (count) => padT + chartH - (count / maxCount) * chartH;

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content project-progress-modal" onClick={(e) => e.stopPropagation()}>
                <button className="modal-close-btn" onClick={onClose} aria-label="Close modal">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="18" y1="6" x2="6" y2="18"></line>
                        <line x1="6" y1="6" x2="18" y2="18"></line>
                    </svg>
                </button>

                <div className="modal-header">
                    <h2 className="modal-title">Project Statistics</h2>
                    <p className="modal-subtitle">{projectName}</p>
                </div>

                <div className="project-insights-chart-modal">
                    <h3>Stutters Over Time</h3>

                    {!hasEnoughData ? (
                        <div style={{ textAlign: 'center', color: 'var(--text-secondary)', fontStyle: 'italic', padding: '30px 0' }}>
                            Record more sessions to see your progress
                        </div>
                    ) : (
                        <div className="chart-container">
                            <svg viewBox={`0 0 ${W} ${H}`} className="scatter-chart">
                                {/* Axes */}
                                <line x1={padL} y1={padT + chartH} x2={padL + chartW} y2={padT + chartH} stroke="#718096" strokeWidth="2" />
                                <line x1={padL} y1={padT} x2={padL} y2={padT + chartH} stroke="#718096" strokeWidth="2" />

                                {/* Y-axis label */}
                                <text x="12" y={padT + chartH / 2} fill="#718096" fontSize="11" textAnchor="middle" transform={`rotate(-90 12 ${padT + chartH / 2})`}>Stutters</text>

                                {/* Connecting line */}
                                {chartData.map((d, i) => i > 0 && (
                                    <line key={`line-${i}`}
                                        x1={xFor(i - 1)} y1={yFor(chartData[i - 1].count)}
                                        x2={xFor(i)} y2={yFor(d.count)}
                                        stroke="#4a5568" strokeWidth="2"
                                    />
                                ))}

                                {/* Data points + labels */}
                                {chartData.map((d, i) => (
                                    <g key={`point-${i}`}>
                                        <circle cx={xFor(i)} cy={yFor(d.count)} r="5" fill="#2B6CB0" />
                                        <text x={xFor(i)} y={yFor(d.count) - 10} fill="currentColor" fontSize="11" fontWeight="600" textAnchor="middle">{d.count}</text>
                                        <text x={xFor(i)} y={padT + chartH + 18} fill="#718096" fontSize="10" textAnchor="middle">{`S${i + 1}`}</text>
                                    </g>
                                ))}
                            </svg>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default ProjectProgressModal;
