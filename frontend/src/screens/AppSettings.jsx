import React from 'react';
import './AppSettings.css';

function AppSettings({ settings, onToggle }) {
    return (
        <div className="settings-screen">
            <div className="settings-section">
                <div className="settings-item">
                    <div className="settings-label">
                        <h3>Stutter Feedback Pop-up</h3>
                        <p>Receive immediate feedback after recordings</p>
                    </div>
                    <label className="switch">
                        <input
                            type="checkbox"
                            checked={settings.feedbackEnabled}
                            onChange={() => onToggle('feedbackEnabled')}
                        />
                        <span className="slider round"></span>
                    </label>
                </div>

                <div className="settings-divider"></div>

                <div className="settings-item">
                    <div className="settings-label">
                        <h3>Stutter Progress Graph</h3>
                        <p>Show tracking graph in project library</p>
                    </div>
                    <label className="switch">
                        <input
                            type="checkbox"
                            checked={settings.progressGraphEnabled}
                            onChange={() => onToggle('progressGraphEnabled')}
                        />
                        <span className="slider round"></span>
                    </label>
                </div>
            </div>

            <p className="settings-footer">
                These settings will affect how information is displayed across your projects.
            </p>
        </div>
    );
}

export default AppSettings;
