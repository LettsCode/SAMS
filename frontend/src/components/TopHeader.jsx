import React from 'react';
import './TopHeader.css';

function TopHeader({ title, showBack = false, showSearch = true, onBack, variant }) {
    return (
        <div className={`top-header ${variant ? `variant-${variant}` : ''}`}>
            {/* System Status Bar Spacer (Fake) */}
            <div className="status-bar">
                <span className="status-time">9:41</span>
                <div className="status-icons">
                    <span>ıllı</span>
                    <span className="status-battery">🔋</span>
                </div>
            </div>

            {/* Actual Header Content */}
            <div className="header-content">
                <div className="header-left">
                    {showBack && (
                        <button className="icon-btn" onClick={onBack}>
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <polyline points="15 18 9 12 15 6"></polyline>
                            </svg>
                        </button>
                    )}
                </div>

                <div className="title-container">
                    <h1 className="header-title">{title}</h1>
                </div>

                <div className="header-right">
                    {showSearch && (
                        <button className="icon-btn">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <circle cx="11" cy="11" r="8"></circle>
                                <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                            </svg>
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}

export default TopHeader;
