import React, { useState } from 'react';
import './PracticeLibrary.css';
import TopHeader from '../components/TopHeader';
import ProjectProgressModal from '../components/ProjectProgressModal';

function PracticeLibrary({ project, onSelectPractice, onRenameRecording, onRenameProject, onDeleteRecording, onRecordAnother, onNavigate }) {
    const [editingRecordingId, setEditingRecordingId] = useState(null);
    const [tempRecordingName, setTempRecordingName] = useState('');
    const [isEditingProjectName, setIsEditingProjectName] = useState(false);
    const [tempProjectName, setTempProjectName] = useState(project?.name || '');
    const [recordingToDelete, setRecordingToDelete] = useState(null);
    const [isProgressModalOpen, setIsProgressModalOpen] = useState(false);

    if (!project) return <div>Project not found</div>;

    const handleRecordingRename = (recId) => {
        if (tempRecordingName.trim()) onRenameRecording(recId, tempRecordingName);
        setEditingRecordingId(null);
    };

    const handleProjectRename = () => {
        if (tempProjectName.trim()) onRenameProject(project.id, tempProjectName);
        setIsEditingProjectName(false);
    };

    const handleDeleteClick = (e, rec) => {
        e.stopPropagation();
        setRecordingToDelete(rec);
    };

    const handleConfirmDelete = () => {
        if (recordingToDelete) {
            onDeleteRecording(project.id, recordingToDelete.id);
            setRecordingToDelete(null);
        }
    };

    return (
        <div className="practice-library-container">
            <TopHeader
                showBack={true}
                onBack={() => onNavigate('Home')}
                showSearch={false}
                title={
                    isEditingProjectName ? (
                        <div className="header-name-edit">
                            <input
                                type="text"
                                value={tempProjectName}
                                onChange={(e) => setTempProjectName(e.target.value)}
                                onBlur={handleProjectRename}
                                onKeyDown={(e) => e.key === 'Enter' && handleProjectRename()}
                                autoFocus
                            />
                        </div>
                    ) : (
                        <div className="header-display-name" onClick={() => { setTempProjectName(project.name); setIsEditingProjectName(true); }}>
                            {project.name}
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="edit-icon-header">
                                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                            </svg>
                        </div>
                    )
                }
            />

            <div className="practice-library-screen">
                <div className="library-header">
                    <div className="library-subtitle-row">
                        <p className="practice-count">{project.recordings?.length || 0} practice sessions</p>
                        <button className="record-another-mini-btn" onClick={onRecordAnother}>
                            + record another practice
                        </button>
                    </div>
                </div>

                <div className="recording-list">
                    {(project.recordings?.length > 0) && (
                        <button className="view-project-progress-btn" onClick={() => setIsProgressModalOpen(true)}>
                            view project statistics
                        </button>
                    )}
                    {project.recordings?.map((rec) => (
                        <div
                            key={rec.id}
                            className="recording-item-card"
                            onClick={() => editingRecordingId !== rec.id && onSelectPractice(rec)}
                        >
                            {editingRecordingId === rec.id ? (
                                <div className="rec-name-edit" onClick={(e) => e.stopPropagation()}>
                                    <input
                                        type="text"
                                        value={tempRecordingName}
                                        onChange={(e) => setTempRecordingName(e.target.value)}
                                        onBlur={() => handleRecordingRename(rec.id)}
                                        onKeyDown={(e) => e.key === 'Enter' && handleRecordingRename(rec.id)}
                                        autoFocus
                                    />
                                </div>
                            ) : (
                                <div className="rec-info">
                                    <div className="rec-name-row">
                                        <span className="rec-name">{rec.name}</span>
                                        <button className="rec-edit-btn" onClick={(e) => { e.stopPropagation(); setEditingRecordingId(rec.id); setTempRecordingName(rec.name); }}>
                                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                                                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                                            </svg>
                                        </button>
                                    </div>
                                </div>
                            )}
                            <div className="rec-actions">
                                <button className="rec-delete-btn" onClick={(e) => handleDeleteClick(e, rec)}>
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <polyline points="3 6 5 6 21 6"></polyline>
                                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                                    </svg>
                                </button>
                                <div className="rec-chevron">
                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <polyline points="9 18 15 12 9 6"></polyline>
                                    </svg>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Pass real recordings to the chart */}
            <ProjectProgressModal
                isOpen={isProgressModalOpen}
                onClose={() => setIsProgressModalOpen(false)}
                projectName={project.name}
                recordings={project.recordings || []}
            />

            {recordingToDelete && (
                <div className="modal-overlay">
                    <div className="confirmation-modal">
                        <h3>Delete Practice Session?</h3>
                        <p>Are you sure you want to delete "{recordingToDelete.name}"? This cannot be undone.</p>
                        <div className="modal-actions">
                            <button className="cancel-btn" onClick={() => setRecordingToDelete(null)}>Cancel</button>
                            <button className="delete-confirm-btn" onClick={handleConfirmDelete}>Delete</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default PracticeLibrary;
