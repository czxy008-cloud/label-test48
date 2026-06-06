import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import Search from './pages/Search';
import StoryDetail from './pages/StoryDetail';
import NarratorDetail from './pages/NarratorDetail';
import Login from './pages/Login';
import Register from './pages/Register';
import AdminDashboard from './pages/admin/Dashboard';
import AdminStories from './pages/admin/Stories';
import AdminNarrators from './pages/admin/Narrators';
import AdminTags from './pages/admin/Tags';
import StoryEditor from './pages/admin/StoryEditor';
import { useAuthStore } from './store/authStore';
import { useEffect } from 'react';

function App() {
  const { checkAuth } = useAuthStore();

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="search" element={<Search />} />
        <Route path="story/:id" element={<StoryDetail />} />
        <Route path="narrator/:id" element={<NarratorDetail />} />
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />
        
        <Route path="admin">
          <Route index element={<AdminDashboard />} />
          <Route path="stories" element={<AdminStories />} />
          <Route path="stories/new" element={<StoryEditor />} />
          <Route path="stories/:id/edit" element={<StoryEditor />} />
          <Route path="narrators" element={<AdminNarrators />} />
          <Route path="tags" element={<AdminTags />} />
        </Route>
      </Route>
    </Routes>
  );
}

export default App;
