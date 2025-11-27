import React, { useState, useEffect } from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import CreatePost from './pages/CreatePost';
import Settings from './pages/Settings';
import Login from './pages/Login';
import { ToastContainer, ToastMessage } from './components/Toast';
import { getPosts, savePost, getSettings } from './services/storageService';
import { publishToFacebook, publishToInstagram } from './services/apiService';
import { Post, PostLog } from './types';
import { v4 as uuidv4 } from 'uuid';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const addToast = (type: 'success' | 'error', title: string, message: string) => {
    const id = uuidv4();
    setToasts((prev) => [...prev, { id, type, title, message }]);
    // Auto remove after 5 seconds
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 5000);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Background Scheduler Effect
  useEffect(() => {
    // Run every 10 seconds (check more frequently for demo purposes)
    const intervalId = setInterval(async () => {
      const posts = getPosts();
      const settings = getSettings();
      const now = new Date();

      // Find posts that are scheduled, due, and not yet posted/failed
      const duePosts = posts.filter(
        (p) => p.status === 'scheduled' && new Date(p.scheduledTime) <= now
      );

      if (duePosts.length === 0) return;

      console.log(`[Scheduler] Found ${duePosts.length} due posts.`);

      for (const post of duePosts) {
        // 0. Set Status to Processing immediately so UI updates
        post.status = 'processing';
        savePost(post);
        
        let fbSuccess = true;
        let igSuccess = true;
        const newLogs: PostLog[] = [...post.logs];

        // 1. Post to Facebook
        if (post.platforms.includes('facebook') && settings.enableFacebook) {
            const result = await publishToFacebook(settings, post.imageUrl, post.caption);
            const log: PostLog = {
                id: uuidv4(),
                timestamp: new Date().toISOString(),
                status: result.success ? 'success' : 'error',
                message: result.success ? 'Successfully published to Facebook' : `Failed Facebook: ${result.error}`,
                response: result.data || result.error
            };
            newLogs.push(log);
            if (!result.success) fbSuccess = false;
        }

        // 2. Post to Instagram
        if (post.platforms.includes('instagram') && settings.enableInstagram) {
            const result = await publishToInstagram(settings, post.imageUrl, post.caption);
            const log: PostLog = {
                id: uuidv4(),
                timestamp: new Date().toISOString(),
                status: result.success ? 'success' : 'error',
                message: result.success ? 'Successfully published to Instagram' : `Failed Instagram: ${result.error}`,
                response: result.data || result.error
            };
            newLogs.push(log);
            if (!result.success) igSuccess = false;
        }

        // 3. Determine Final Status
        const fbTarget = post.platforms.includes('facebook') && settings.enableFacebook;
        const igTarget = post.platforms.includes('instagram') && settings.enableInstagram;
        
        if (!fbTarget && !igTarget) {
             const log: PostLog = {
                id: uuidv4(),
                timestamp: new Date().toISOString(),
                status: 'error',
                message: 'No platforms were enabled in settings or selected for this post.',
            };
            newLogs.push(log);
            post.status = 'failed';
            addToast('error', 'Posting Failed', `Post failed: No platforms enabled.`);
        } else if (fbSuccess && igSuccess) {
            post.status = 'posted';
            addToast('success', 'Post Published', `Your post was successfully published to selected platforms.`);
        } else {
            post.status = 'failed';
            addToast('error', 'Posting Failed', `Something went wrong. Check logs for details.`);
        }

        post.logs = newLogs;
        savePost(post);
        console.log(`[Scheduler] Processed post ${post.id}. Status: ${post.status}`);
      }

    }, 10000); // Check every 10 seconds

    return () => clearInterval(intervalId);
  }, []);

  if (!isAuthenticated) {
    return <Login onLogin={() => setIsAuthenticated(true)} />;
  }

  return (
    <Router>
      <Layout onLogout={() => setIsAuthenticated(false)}>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/create" element={<CreatePost />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </Layout>
      <ToastContainer toasts={toasts} removeToast={removeToast} />
    </Router>
  );
}

export default App;