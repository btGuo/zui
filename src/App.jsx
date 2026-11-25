import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router';

import { isAuthenticated, isApiKeyEnabled } from 'utilities/authUtilities';
import { AuthWrapper } from 'utilities/AuthWrapper';

import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RepoPage from 'pages/RepoPage';
import TagPage from 'pages/TagPage';
import ExplorePage from 'pages/ExplorePage';
import UserManagementPage from 'pages/UserManagementPage';

import './App.css';
// Modified for btGuo/zui: React Router handles the configured URL prefix.
import { basePath } from './basePath';
import { api, endpoints } from './api';
import { host } from './host';
import Loading from './components/Shared/Loading';

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(isAuthenticated());
  const [configReady, setConfigReady] = useState(false);

  useEffect(() => {
    let active = true;
    const finish = () => {
      if (active) setConfigReady(true);
    };
    // Reloads and direct image links must learn the proxy's registry host
    // before rendering pull commands, even when login state is cached.
    api.get(`${host()}${endpoints.authConfig}`).then(finish, finish);
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="App" data-testid="app-container">
      {configReady ? (
        <Router basename={basePath() || '/'}>
          <Routes>
            <Route element={<AuthWrapper isLoggedIn={isLoggedIn} hasHeader redirect="/login" />}>
              <Route path="/" element={<Navigate to="/home" />} />
              <Route path="/home" element={<HomePage />} />
              <Route path="/explore" element={<ExplorePage />} />
              <Route path="/image/:name" element={<RepoPage />} />
              <Route path="/image/:reponame/tag/:tag" element={<TagPage />} />
              {isApiKeyEnabled() && <Route path="/user/apikey" element={<UserManagementPage />} />}
              <Route path="*" element={<Navigate to="/home" />} />
            </Route>
            <Route element={<AuthWrapper isLoggedIn={!isLoggedIn} redirect="/" />}>
              <Route path="/login" element={<LoginPage isLoggedIn={isLoggedIn} setIsLoggedIn={setIsLoggedIn} />} />
              <Route path="*" element={<Navigate to="/login" />} />
            </Route>
          </Routes>
        </Router>
      ) : (
        <Loading />
      )}
    </div>
  );
}

export default App;
