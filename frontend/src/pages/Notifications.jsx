import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import echo from '../api/echo';
import { 
  Bell, 
  CheckCircle, 
  Trash2, 
  Info, 
  Calendar,
  LayoutDashboard,
  ArrowLeft,
  Circle
} from 'lucide-react';

const typeIcon = { 
  created: <PlusCircle size={18} className="text-success" />, 
  updated: <Edit size={18} className="text-info" />, 
  deleted: <Trash2 size={18} className="text-danger" />, 
  info: <Info size={18} className="text-primary" /> 
};

// Fallback icons if specific task icons aren't available
import { PlusCircle, Edit } from 'lucide-react';

export default function Notifications() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading]             = useState(true);

  const addNotification = useCallback((data) => {
    setNotifications((prev) => [
      {
        id:         Date.now(),
        message:    data.message,
        type:       data.task ? 'created' : 'info',
        read_at:    null,
        created_at: new Date().toISOString(),
        live:       true,
      },
      ...prev,
    ]);
  }, []);

  useEffect(() => {
    api.get('/notifications')
      .then((res) => setNotifications(res.data.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));

    if (user?.id) {
      const channel = echo.channel(`tasks.${user.id}`);
      channel.listen('.task.created', addNotification);
      channel.listen('.task.updated', addNotification);
      channel.listen('.task.deleted', addNotification);

      return () => {
        echo.leaveChannel(`tasks.${user.id}`);
      };
    }
  }, [user, addNotification]);

  const markRead = async (id) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, read_at: new Date().toISOString() } : n))
      );
    } catch (err) {
      console.error(err);
    }
  };

  const unreadCount = notifications.filter((n) => !n.read_at).length;

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <Link to="/dashboard" className="btn btn-secondary btn-sm" style={{marginBottom: '1rem', display: 'inline-flex'}}>
            <ArrowLeft size={16} /> Retour
          </Link>
          <h1 className="text-gradient">Notifications</h1>
          <p className="subtitle">{unreadCount} message{unreadCount > 1 ? 's' : ''} non lu{unreadCount > 1 ? 's' : ''}</p>
        </div>
        <div className="header-actions">
           <Link to="/dashboard" className="btn btn-secondary"><LayoutDashboard size={18} /></Link>
        </div>
      </header>

      {loading ? (
        <div className="center"><div className="spinner" /></div>
      ) : notifications.length === 0 ? (
        <div className="glass empty-state">
          <Bell size={48} className="text-dim" style={{marginBottom: '1rem'}} />
          <p>Aucune notification pour le moment.</p>
          <Link to="/dashboard" className="btn btn-primary">Retour au tableau de bord</Link>
        </div>
      ) : (
        <div className="notif-list-modern">
          {notifications.map((n) => (
            <div
              key={n.id}
              className={`glass notif-card ${!n.read_at ? 'unread' : ''}`}
              onClick={() => !n.read_at && markRead(n.id)}
            >
              <div className="notif-icon-box">
                {typeIcon[n.type] || <Bell size={18} className="text-primary" />}
              </div>
              <div className="notif-content-main">
                <p className="notif-message-text">{n.message}</p>
                <div className="notif-meta-row">
                  <Calendar size={12} />
                  <span>{new Date(n.created_at).toLocaleString('fr-FR')}</span>
                </div>
              </div>
              {!n.read_at && (
                <div className="notif-status-indicator">
                  <Circle size={10} fill="var(--primary)" className="text-primary" />
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
