import { Routes, Route, Navigate } from 'react-router-dom';
import Home from '@/pages/Home/Home';
import Auth from '@/pages/Auth/Auth';
import Dashboard from '@/pages/Dashboard/Dashboard';
import Gallery from '@/pages/Gallery/Gallery';
import Albums from '@/pages/Albums/Albums';
import AlbumDetail from '@/pages/Albums/AlbumDetail';
import Profile from '@/pages/Profile/Profile';
import EditProfile from '@/pages/Profile/EditProfile';
import Settings from '@/pages/Settings/Settings';
import PageWrapper from '@/components/layout/PageWrapper';
import ProtectedRoute from '@/features/auth/ProtectedRoute';

export default function AppRoutes() {
  return (
    <Routes>
      {/* Every page shares the same Navbar + Footer shell */}
      <Route element={<PageWrapper />}>
        <Route path="/" element={<Home />} />
        <Route path="/auth" element={<Auth />} />
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/gallery" element={<Gallery />} />
          <Route path="/albums" element={<Albums scope="all" />} />
          <Route path="/albums/college" element={<Albums scope="college" />} />
          <Route path="/albums/tours" element={<Albums scope="tour" />} />
          <Route path="/albums/:albumId" element={<AlbumDetail />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/profile/edit" element={<EditProfile />} />
          <Route path="/settings" element={<Settings />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}