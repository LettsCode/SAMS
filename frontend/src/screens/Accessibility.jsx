import React from 'react';
import './Accessibility.css';

function Accessibility({ settings, onUpdate }) {
    const fontOptions = ['small', 'medium', 'large'];

    return (
        <div className="accessibility-screen">
            <div className="accessibility-section">
                <h3 className="section-title">Font Size</h3>
                <div className="step-selection">
                    <div className="labels">
                        {fontOptions.map(opt => (
                            <span key={opt} className={`label ${settings.fontSize === opt ? 'active' : ''}`}>
                                {opt.charAt(0).toUpperCase() + opt.slice(1)}
                            </span>
                        ))}
                    </div>
                    <div className="slider-container">
                        <div className="line"></div>
                        <div className="circles">
                            {fontOptions.map(opt => (
                                <button
                                    key={opt}
                                    className={`circle ${settings.fontSize === opt ? 'selected' : ''}`}
                                    onClick={() => onUpdate('fontSize', opt)}
                                />
                            ))}
                        </div>
                    </div>
                </div>
            </div>



            <div className="accessibility-section">
                <div className="toggle-item">
                    <div className="settings-label">
                        <h3>Dark Mode</h3>
                        <p>change between light grey and dark blue themes</p>
                    </div>
                    <label className="switch">
                        <input
                            type="checkbox"
                            checked={settings.darkMode}
                            onChange={() => onUpdate('darkMode', !settings.darkMode)}
                        />
                        <span className="slider round"></span>
                    </label>
                </div>
            </div>
        </div>
    );
}

export default Accessibility;
