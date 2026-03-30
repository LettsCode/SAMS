import { useState, useEffect } from 'react';
import { deleteBlob } from './hooks/useAudioStorage';
import './App.css';
import Home from './screens/Home';
import Profile from './screens/Profile';
import AppSettings from './screens/AppSettings';
import Accessibility from './screens/Accessibility';
import Recording from './screens/Recording';
import RecordingReview from './screens/RecordingReview';
import BottomNav from './components/BottomNav';
import TopHeader from './components/TopHeader';
import PracticeLibrary from './screens/PracticeLibrary';

function App() {
  const [currentScreen, setCurrentScreen] = useState('Home');
  const [settings, setSettings] = useState({
    feedbackEnabled: true,
    progressGraphEnabled: true
  });
  const [accessibility, setAccessibility] = useState({
    fontSize: 'small',
    darkMode: false
  });
  const [currentRecording, setCurrentRecording] = useState(null);
  const [currentProjectId, setCurrentProjectId] = useState(null);

  // Projects load from localStorage only — no demo data
  const [projects, setProjects] = useState(() => {
    const saved = localStorage.getItem('sams_projects');
    return saved ? JSON.parse(saved) : [];
  });

  const getNextProjectName = (projectList) => {
    let maxNum = 0;
    projectList.forEach(p => {
      const match = p.name.match(/^Project\s+(\d+)$/i);
      if (match) {
        const num = parseInt(match[1], 10);
        if (num > maxNum) maxNum = num;
      }
    });
    return `Project ${maxNum + 1}`;
  };

  const addProject = () => {
    setProjects(prev => {
      const name = getNextProjectName(prev);
      return [...prev, { id: Date.now(), name, recordings: [] }];
    });
  };

  const deleteProject = (projectId) => {
    setProjects(prev => prev.filter(p => p.id !== projectId));
  };

  useEffect(() => {
    localStorage.setItem('sams_projects', JSON.stringify(projects));
  }, [projects]);

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', accessibility.darkMode ? 'dark' : 'light');
    root.setAttribute('data-font-size', accessibility.fontSize);
  }, [accessibility]);

  const toggleSetting = (key) => {
    setSettings(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const updateAccessibility = (key, value) => {
    setAccessibility(prev => ({ ...prev, [key]: value }));
  };

  const saveRecordingToProject = (recordingData) => {
    const newProjectId = Date.now();
    let projectExisted = false;
    const now = new Date();
    const day = String(now.getDate()).padStart(2, '0');
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const year = now.getFullYear();
    const baseName = `${day}/${month}/${year}`;

    setProjects(prev => {
      const existingProject = prev.find(p => p.id === currentProjectId);
      if (currentProjectId && existingProject) {
        projectExisted = true;
        return prev.map(p => {
          if (p.id === currentProjectId) {
            const recordings = p.recordings || [];
            const sameDayRecordings = recordings.filter(r => r.name.startsWith(baseName));
            const finalName = sameDayRecordings.length > 0
              ? `${baseName} (${sameDayRecordings.length})`
              : baseName;
            return {
              ...p,
              recordings: [...recordings, { ...recordingData, name: finalName, id: Date.now(), date: now.toISOString() }]
            };
          }
          return p;
        });
      } else {
        const projectName = getNextProjectName(prev);
        return [...prev, {
          id: newProjectId,
          name: projectName,
          recordings: [{ ...recordingData, name: baseName, id: Date.now(), date: now.toISOString() }]
        }];
      }
    });

    if (!projectExisted) {
      setCurrentProjectId(newProjectId);
    }
  };

  const handleStartRecording = () => {
    setCurrentProjectId(null);
    setCurrentScreen('Recording');
  };

  const updateRecordingTranscription = (recordingId, transcription) => {
    setProjects(prev => prev.map(p => ({
      ...p,
      recordings: p.recordings.map(r =>
        r.id === recordingId ? { ...r, transcription } : r
      )
    })));
    if (currentRecording && currentRecording.id === recordingId) {
      setCurrentRecording(prev => ({ ...prev, transcription }));
    }
  };

  const renameRecording = (recordingId, newName) => {
    if (currentRecording && currentRecording.id === recordingId) {
      setCurrentRecording(prev => ({ ...prev, name: newName }));
    }
    setProjects(prev => prev.map(project => ({
      ...project,
      recordings: (project.recordings || []).map(rec =>
        rec.id === recordingId ? { ...rec, name: newName } : rec
      )
    })));
  };

  const renameProject = (projectId, newName) => {
    setProjects(prev => prev.map(p =>
      p.id === projectId ? { ...p, name: newName } : p
    ));
  };

  const deleteRecording = (projectId, recordingId) => {
    setProjects(prev => prev.map(project => {
      if (project.id === projectId) {
        const rec = (project.recordings || []).find(r => r.id === recordingId);
        if (rec?.audioStorageId) {
          deleteBlob(rec.audioStorageId).catch(e => console.warn('Failed to delete audio blob:', e));
        }
        return {
          ...project,
          recordings: (project.recordings || []).filter(r => r.id !== recordingId)
        };
      }
      return project;
    }));
  };

  const handleNavigateToReview = (data) => {
    const now = new Date();
    const day = String(now.getDate()).padStart(2, '0');
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const year = now.getFullYear();
    const baseName = `${day}/${month}/${year}`;
    const activeProject = projects.find(p => p.id === currentProjectId);
    let calculatedName = baseName;
    if (activeProject) {
      const sameDayRecordings = (activeProject.recordings || []).filter(r => r.name.startsWith(baseName));
      if (sameDayRecordings.length > 0) {
        calculatedName = `${baseName} (${sameDayRecordings.length})`;
      }
    }
    saveRecordingToProject(data);
    setCurrentRecording({ ...data, name: calculatedName, date: now.toISOString(), audioStorageId: data.audioStorageId });
    setCurrentScreen('RecordingReview');
  };

  const handleProjectClick = (project) => {
    setCurrentProjectId(project.id);
    setCurrentScreen('PracticeLibrary');
  };

  const handleRecordAnother = () => {
    setCurrentScreen('Recording');
  };

  const handlePracticeSelect = (recording) => {
    setCurrentRecording(recording);
    setCurrentScreen('RecordingReview');
  };

  const handleBackFromReview = () => {
    if (currentProject) {
      setCurrentScreen('PracticeLibrary');
    } else {
      setCurrentScreen('Home');
    }
  };

  const currentProject = projects.find(p => p.id === currentProjectId);

  return (
    <div className="mobile-container">
      {currentScreen === 'Home' && <TopHeader title="Home" showSearch={false} />}
      {currentScreen === 'Profile' && <TopHeader title="Profile" showBack={true} onBack={() => setCurrentScreen('Home')} showSearch={false} />}
      {currentScreen === 'AppSettings' && <TopHeader title="Settings" showBack={true} onBack={() => setCurrentScreen('Profile')} showSearch={false} />}
      {currentScreen === 'Accessibility' && <TopHeader title="Accessibility" showBack={true} onBack={() => setCurrentScreen('Profile')} showSearch={false} />}
      {currentScreen === 'Recording' && <TopHeader title="Quick Start" showBack={true} onBack={() => { setCurrentProjectId(null); setCurrentScreen('Home'); }} showSearch={false} />}

      <div className="app-content">
        {currentScreen === 'Home' && (
          <Home
            projects={projects}
            onAddProject={addProject}
            onDeleteProject={deleteProject}
            onProjectClick={handleProjectClick}
            nextProjectName={getNextProjectName(projects)}
          />
        )}
        {currentScreen === 'Profile' && <Profile onNavigate={setCurrentScreen} />}
        {currentScreen === 'AppSettings' && <AppSettings settings={settings} onToggle={toggleSetting} />}
        {currentScreen === 'Accessibility' && <Accessibility settings={accessibility} onUpdate={updateAccessibility} />}
        {currentScreen === 'Recording' && (
          <Recording
            onComplete={() => setCurrentScreen('Home')}
            onNavigateToReview={handleNavigateToReview}
            isAddingToExisting={!!currentProjectId}
            existingRecordingCount={currentProject?.recordings?.length || 0}
            nextProjectName={getNextProjectName(projects)}
          />
        )}
        {currentScreen === 'RecordingReview' && (
          <RecordingReview
            recording={currentRecording}
            projectName={currentProject?.name}
            onRename={renameRecording}
            onUpdateTranscription={updateRecordingTranscription}
            onNavigate={setCurrentScreen}
            onBack={handleBackFromReview}
          />
        )}
        {currentScreen === 'PracticeLibrary' && (
          <PracticeLibrary
            project={currentProject}
            onSelectPractice={handlePracticeSelect}
            onRenameRecording={renameRecording}
            onRenameProject={renameProject}
            onDeleteRecording={deleteRecording}
            onRecordAnother={handleRecordAnother}
            onNavigate={setCurrentScreen}
          />
        )}
      </div>

      <BottomNav
        activeTab={['AppSettings','Accessibility','Recording','RecordingReview','PracticeLibrary'].includes(currentScreen) ? 'Profile' : currentScreen}
        onChangeTab={(screen) => {
          if (screen === 'Recording') {
            handleStartRecording();
          } else {
            setCurrentScreen(screen);
          }
        }}
      />
    </div>
  );
}

export default App;
