import React, { useState } from 'react';
import './NewProjectModal.css';

function NewProjectModal({ isOpen, onClose, onConfirm, defaultName }) {
    const [inputValue, setInputValue] = useState('');

    if (!isOpen) return null;

    const handleConfirm = () => {
        onConfirm(inputValue.trim() || defaultName);
        setInputValue(''); // Reset for next time
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <button className="modal-close-btn" onClick={onClose} aria-label="Close modal">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="18" y1="6" x2="6" y2="18"></line>
                        <line x1="6" y1="6" x2="18" y2="18"></line>
                    </svg>
                </button>
                <h2 className="modal-title">Create New Project</h2>

                <input
                    autoFocus
                    className="modal-input"
                    type="text"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    placeholder={defaultName}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter') handleConfirm();
                    }}
                />

                <button className="confirm-btn" onClick={handleConfirm}>
                    Confirm
                </button>
            </div>
        </div>
    );
}

export default NewProjectModal;
