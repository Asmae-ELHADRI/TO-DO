import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Bell, Circle, Calendar, ArrowRight } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import echo from '../api/echo';

export default function NotificationDropdown() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isOpen, setIsOpen] = useState(false);

  const fetchNotifications = () => {
    api.get('/notifications').then((res) => {
      const notifs = res.data.data || [];
      setNotifications(notifs.slice(0, 5));
      setUnreadCount(notifs.filter(n => !n.read_at).length);
    }).catch(() => {});
  };

  useEffect(() => {
    fetchNotifications();

    if (user?.id) {
      // Listen for generic notification events
      const channel = echo.channel(`notifications.${user.id}`);
      channel.listen('.notification.sent', () => {
        fetchNotifications();
      });

      // Listen for specific task events that trigger notifications
      const taskChannel = echo.channel(`tasks.${user.id}`);
      const handler = () => fetchNotifications();
      
      taskChannel.listen('.task.created', handler);
      taskChannel.listen('.task.updated', handler);
      taskChannel.listen('.task.deleted', handler);

      return () => {
        echo.leaveChannel(`notifications.${user.id}`);
        echo.leaveChannel(`tasks.${user.id}`);
      };
    }
  }, [user]);

  const markAsRead = async (id) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      fetchNotifications();
    } catch (err) {
      console.error(err);
    }
  };

  const markAllAsRead = async () => {
    try {
      const unread = notifications.filter(n => !n.read_at);
      if (unread.length === 0) return;
      
      await Promise.all(unread.map(n => api.patch(`/notifications/${n.id}/read`)));
      fetchNotifications();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="notif-dropdown-container">
      <button 
        className={`btn btn-secondary btn-icon notif-bell-btn ${isOpen ? 'active' : ''}`} 
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Notifications"
      >
        <Bell size={18} />
        {unreadCount > 0 && (
          <span className="badge-notification">{unreadCount}</span>
        )}
      </button>

      {isOpen && (
        <>
          <div className="dropdown-overlay" onClick={() => setIsOpen(false)} />
          <div className="glass-heavy notif-dropdown-menu">
            <div className="dropdown-header">
              <h3>Notifications</h3>
              {unreadCount > 0 && (
                <button className="btn-text" onClick={markAllAsRead}>
                  Tout lire
                </button>
              )}
            </div>

            <div className="dropdown-list">
              {notifications.length === 0 ? (
                <div className="empty-state-small">Aucune notification</div>
              ) : (
                notifications.map((n) => (
                  <div 
                    key={n.id} 
                    className={`dropdown-item ${!n.read_at ? 'unread' : ''}`}
                    onClick={() => {
                        if(!n.read_at) markAsRead(n.id);
                    }}
                  >
                    <div className="item-content">
                      <p className="item-msg">{n.message}</p>
                      <div className="item-meta">
                        <Calendar size={10} />
                        <span>{new Date(n.created_at).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                    </div>
                    {!n.read_at && (
                        <div className="status-dot-container">
                            <Circle size={8} fill="var(--primary)" className="text-primary status-dot" />
                        </div>
                    )}
                  </div>
                ))
              )}
            </div>

            <Link to="/notifications" className="dropdown-footer" onClick={() => setIsOpen(false)}>
              Voir tout l'historique <ArrowRight size={14} />
            </Link>
          </div>
        </>
      )}
    </div>
  );
}
