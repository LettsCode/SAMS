import React, { useState, useEffect } from 'react';
import './SaveRecordingModal.css';

function SaveRecordingModal({ isOpen, onSave, onCancel, initialValue }) {
    const [name, setName] = useState(initialValue || '');

    // Reset name when modal opens with new initialValue
    useEffect(() => {
        if (isOpen) {
            setName(initialValue || '');
        }
    }, [isOpen, initialValue]);

    if (!isOpen) return null;

    return (
        <div className="modal-overlay">
            <div className="modal-content">
                <h2 className="modal-title">Save Recording</h2>
                <p className="modal-subtitle">Give your practice session a name</p>

                <input
                    type="text"
                    className="modal-input"
                    placeholder={`e.g., ${initialValue || 'Morning Practice'}`}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    autoFocus
                />

                <div className="modal-actions">
                    <button className="cancel-btn" onClick={onCancel}>Discard</button>
                    <button
                        className="save-btn"
                        onClick={() => onSave(name || 'Untitled Recording')}
                    >
                        save and review
                    </button>
                </div>
            </div>
        </div>
    );
}

export default SaveRecordingModal;
