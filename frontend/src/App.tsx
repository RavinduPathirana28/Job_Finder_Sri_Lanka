import React, { useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import type { MissionRead, OperatingMode, ProfileRead } from './types/api';
import { LanguageProvider } from './i18n/LanguageContext';
import { apiClient } from './services/apiClient';
import { Layout } from './components/Layout';
import { InitialLoader } from './components/InitialLoader';
import { LandingPage } from './pages/LandingPage';
import { OnboardingPage } from './pages/OnboardingPage';
import { DashboardPage } from './pages/DashboardPage';
import { OpportunitiesPage } from './pages/OpportunitiesPage';
import { MissionPage } from './pages/MissionPage';
import { PassportPage } from './pages/PassportPage';
import { ProfilePage } from './pages/ProfilePage';
import { LearningHubPage } from './pages/LearningHubPage';

const PROFILE_STORAGE_KEY = 'skillbridge_profile_id';
const WORKFLOW_STORAGE_KEY = 'skillbridge_workflow_id';
const MISSION_STORAGE_KEY = 'skillbridge_mission_id';

const AppInner: React.FC = () => {
  const [operatingMode, setOperatingMode] = useState<OperatingMode>('OFFLINE_DEMO');
  const [profile, setProfile] = useState<ProfileRead | null>(null);
  const [workflowId, setWorkflowId] = useState<string | null>(
    () => localStorage.getItem(WORKFLOW_STORAGE_KEY)
  );
  const [activeMission, setActiveMission] = useState<MissionRead | null>(null);

  // Initial loading state (deliberate 1.8s perception window with 600ms fade-out)
  const [isInitializing, setIsInitializing] = useState(true);
  const [isExitingLoader, setIsExitingLoader] = useState(false);

  // Restore persisted profile & mission from backend SQLite on initial mount
  useEffect(() => {
    const startTime = Date.now();
    const tasks: Promise<unknown>[] = [];

    // Health check
    tasks.push(
      apiClient
        .health()
        .then((h) => setOperatingMode(h.operating_mode))
        .catch(() => setOperatingMode('DEGRADED'))
    );

    // Profile restoration (preserved independently of language)
    const savedProfileId = localStorage.getItem(PROFILE_STORAGE_KEY);
    if (savedProfileId) {
      tasks.push(
        apiClient
          .getProfile(savedProfileId)
          .then((p) => {
            setProfile(p);
          })
          .catch(() => {
            localStorage.removeItem(PROFILE_STORAGE_KEY);
          })
      );
    }

    // Active mission restoration
    const savedMissionId = localStorage.getItem(MISSION_STORAGE_KEY);
    if (savedMissionId) {
      tasks.push(
        apiClient
          .getMission(savedMissionId)
          .then(setActiveMission)
          .catch(() => {
            localStorage.removeItem(MISSION_STORAGE_KEY);
          })
      );
    }

    Promise.allSettled(tasks).finally(() => {
      // Deliberate 1.8s perception window for the brand loading experience
      const elapsed = Date.now() - startTime;
      const minDisplayMs = 1800;
      const remaining = Math.max(0, minDisplayMs - elapsed);

      setTimeout(() => {
        setIsExitingLoader(true);
        setTimeout(() => {
          setIsInitializing(false);
        }, 600); // 600ms smooth fade-out
      }, remaining);
    });
  }, []);

  const handleProfileReady = (newProfile: ProfileRead, newWorkflowId?: string) => {
    setProfile(newProfile);
    localStorage.setItem(PROFILE_STORAGE_KEY, newProfile.id);
    if (newWorkflowId) {
      setWorkflowId(newWorkflowId);
      localStorage.setItem(WORKFLOW_STORAGE_KEY, newWorkflowId);
    }
  };

  const handleWorkflowUpdated = (wfId: string) => {
    setWorkflowId(wfId);
    localStorage.setItem(WORKFLOW_STORAGE_KEY, wfId);
  };

  const handleMissionChange = (mission: MissionRead) => {
    setActiveMission(mission);
    localStorage.setItem(MISSION_STORAGE_KEY, mission.id);
    handleWorkflowUpdated(mission.workflow_id);
  };

  const handleProfileDeleted = () => {
    setProfile(null);
    setWorkflowId(null);
    setActiveMission(null);
    localStorage.removeItem(PROFILE_STORAGE_KEY);
    localStorage.removeItem(WORKFLOW_STORAGE_KEY);
    localStorage.removeItem(MISSION_STORAGE_KEY);
  };

  const handleLogout = () => {
    setProfile(null);
    setWorkflowId(null);
    setActiveMission(null);
    localStorage.removeItem(PROFILE_STORAGE_KEY);
    localStorage.removeItem(WORKFLOW_STORAGE_KEY);
    localStorage.removeItem(MISSION_STORAGE_KEY);
  };

  return (
    <>
      {isInitializing && <InitialLoader isExiting={isExitingLoader} />}
      <BrowserRouter>
        <Layout
          operatingMode={operatingMode}
          profile={profile}
          onLogout={handleLogout}
        >
          <Routes>
            <Route
              path="/"
              element={
                <LandingPage
                  operatingMode={operatingMode}
                  onProfileReady={handleProfileReady}
                />
              }
            />
            <Route
              path="/onboarding"
              element={
                <OnboardingPage
                  operatingMode={operatingMode}
                  onProfileReady={handleProfileReady}
                />
              }
            />
            <Route
              path="/login"
              element={
                <OnboardingPage
                  operatingMode={operatingMode}
                  onProfileReady={handleProfileReady}
                  defaultMode="login"
                />
              }
            />
            <Route
              path="/dashboard"
              element={
                <DashboardPage
                  operatingMode={operatingMode}
                  profile={profile}
                  workflowId={workflowId}
                  activeMission={activeMission}
                  onMissionCreated={handleMissionChange}
                />
              }
            />
            <Route
              path="/opportunities"
              element={
                <OpportunitiesPage
                  operatingMode={operatingMode}
                  profile={profile}
                  onWorkflowUpdated={handleWorkflowUpdated}
                  onMissionCreated={handleMissionChange}
                />
              }
            />
            <Route
              path="/mission"
              element={
                <MissionPage
                  operatingMode={operatingMode}
                  profile={profile}
                  mission={activeMission}
                  onMissionChange={handleMissionChange}
                />
              }
            />
            <Route
              path="/learn"
              element={
                <LearningHubPage
                  operatingMode={operatingMode}
                  profile={profile}
                />
              }
            />
            <Route
              path="/passport"
              element={
                <PassportPage
                  profile={profile}
                  onProfileDeleted={handleProfileDeleted}
                />
              }
            />
            <Route
              path="/profile"
              element={
                <ProfilePage
                  operatingMode={operatingMode}
                  profile={profile}
                  onLogout={handleLogout}
                />
              }
            />
          </Routes>
        </Layout>
      </BrowserRouter>
    </>
  );
};

export const App: React.FC = () => {
  return (
    <LanguageProvider>
      <AppInner />
    </LanguageProvider>
  );
};

export default App;
