import React from 'react';
import './BottomNav.css';

function BottomNav({ activeTab, onChangeTab }) {
    return (
        <div className="bottom-nav">

            <button className={`nav-item ${activeTab === 'Home' ? 'active' : ''}`} onClick={() => onChangeTab('Home')}>
                <div className="nav-icon">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12 3L2 12h3v8h14v-8h3L12 3z" />
                    </svg>
                </div>
                <span className="nav-label">Home</span>
            </button>

            <div className="nav-center-action" onClick={() => onChangeTab('Recording')}>
                <div className="record-container">
                    <button className="record-btn"></button>
                </div>
                <span className="nav-label quick-start-label">Quick Start</span>
            </div>

            <button className={`nav-item ${activeTab === 'Profile' ? 'active' : ''}`} onClick={() => onChangeTab('Profile')}>
                <div className="nav-icon">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12 2c-2.21 0-4 1.79-4 4 0 1.55.88 2.89 2.18 3.56C6.67 10.46 4 13.1 4 16.4V20h16v-3.6c0-3.3-2.67-5.94-6.18-6.84a3.99 3.99 0 0 0 2.18-3.56c0-2.21-1.79-4-4-4z" />
                    </svg>
                </div>
                <span className="nav-label">Profile</span>
            </button>

        </div>
    );
}

export default BottomNav;
