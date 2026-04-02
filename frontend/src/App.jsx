import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import PrivateRoute from './components/PrivateRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import TaskList from './pages/TaskList';
import TaskDetail from './pages/TaskDetail';
import TaskForm from './pages/TaskForm';
import Notifications from './pages/Notifications';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public routes */}
          <Route path="/login"    element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Protected routes */}
          <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
          <Route path="/tasks"                element={<PrivateRoute><TaskList /></PrivateRoute>} />
          <Route path="/tasks/create"         element={<PrivateRoute><TaskForm /></PrivateRoute>} />
          <Route path="/tasks/:id"            element={<PrivateRoute><TaskDetail /></PrivateRoute>} />
          <Route path="/tasks/:id/edit"       element={<PrivateRoute><TaskForm /></PrivateRoute>} />
          <Route path="/notifications"        element={<PrivateRoute><Notifications /></PrivateRoute>} />

          {/* Default redirect */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
