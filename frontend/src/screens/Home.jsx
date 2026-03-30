import React, { useState } from 'react';
import './Home.css';
import NewProjectModal from '../components/NewProjectModal';

function Home({ projects, onAddProject, onDeleteProject, onProjectClick, nextProjectName }) {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [projectToDelete, setProjectToDelete] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');

    const handleAddProject = () => {
        onAddProject();
        setIsModalOpen(false);
    };

    const handleDeleteClick = (e, project) => {
        e.stopPropagation();
        setProjectToDelete(project);
    };

    const handleConfirmDelete = () => {
        if (projectToDelete) {
            onDeleteProject(projectToDelete.id);
            setProjectToDelete(null);
        }
    };

    const filteredProjects = projects.filter(p =>
        p.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="home-screen">
            <div className="search-container">
                <div className="search-bar">
                    <span className="search-icon">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <circle cx="11" cy="11" r="8"></circle>
                            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                        </svg>
                    </span>
                    <input
                        type="text"
                        placeholder="Search projects..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
            </div>

            <div className="project-list">
                <button className="new-project-btn" onClick={() => setIsModalOpen(true)}>
                    + New Project
                </button>

                {[...filteredProjects].sort((a, b) => b.id - a.id).map((project) => (
                    <div
                        key={project.id}
                        className="project-card"
                        onClick={() => onProjectClick && onProjectClick(project)}
                    >
                        <div className="project-info">
                            <span className="project-name">{project.name}</span>
                            <span className="recording-count">{project.recordings?.length || 0} practices</span>
                        </div>
                        <button className="delete-project-btn" onClick={(e) => handleDeleteClick(e, project)} aria-label="Delete project">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <polyline points="3 6 5 6 21 6"></polyline>
                                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                                <line x1="10" y1="11" x2="10" y2="17"></line>
                                <line x1="14" y1="11" x2="14" y2="17"></line>
                            </svg>
                        </button>
                    </div>
                ))}
            </div>

            <NewProjectModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onConfirm={handleAddProject}
                defaultName={nextProjectName}
            />

            {projectToDelete && (
                <div className="modal-overlay">
                    <div className="confirmation-modal">
                        <h3>Delete Project?</h3>
                        <p>Are you sure you want to delete "{projectToDelete.name}"? This cannot be undone.</p>
                        <div className="modal-actions">
                            <button className="cancel-btn" onClick={() => setProjectToDelete(null)}>Cancel</button>
                            <button className="delete-confirm-btn" onClick={handleConfirmDelete}>Delete</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Home;
