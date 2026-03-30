import React from 'react';
import './DiscardConfirmationModal.css';

function DiscardConfirmationModal({ isOpen, onConfirm, onCancel, title, message }) {
    if (!isOpen) return null;

    return (
        <div className="modal-overlay">
            <div className="modal-content confirmation-modal">
                <h3 className="modal-title">{title || "Discard Recording?"}</h3>
                <p className="modal-subtitle">{message || "Are you sure you want to discard this practice session? This cannot be undone."}</p>
                <div className="modal-actions horizontal">
                    <button className="cancel-btn-pill" onClick={onCancel}>Cancel</button>
                    <button className="confirm-btn-pill discard-confirm" onClick={onConfirm}>Discard</button>
                </div>
            </div>
        </div>
    );
}

export default DiscardConfirmationModal;
