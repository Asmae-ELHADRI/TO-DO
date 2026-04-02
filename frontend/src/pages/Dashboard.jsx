import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { 
  LayoutDashboard, 
  Plus, 
  Bell, 
  LogOut, 
  CheckCircle, 
  Clock, 
  List,
  AlertCircle,
  ArrowRight
} from 'lucide-react';
import NotificationDropdown from '../components/NotificationDropdown';

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [stats, setStats]   = useState({ total: 0, pending: 0, in_progress: 0, completed: 0 });
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadData = () => {
    setLoading(true);
    api.get('/tasks').then((res) => {
      const tasks = res.data.data || [];
      setStats({
        total:       tasks.length,
        pending:     tasks.filter((t) => t.status === 'pending').length,
        in_progress: tasks.filter((t) => t.status === 'in_progress').length,
        completed:   tasks.filter((t) => t.status === 'completed').length,
      });
      setRecent(tasks.slice(0, 5));
    }).catch(() => {}).finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleStatusChange = async (e, id) => {
    e.preventDefault();
    const newStatus = e.target.value;
    try {
      await api.put(`/tasks/${id}`, { status: newStatus });
      loadData();
    } catch (err) {
      console.error(err);
    }
  };

  const statusClass = { pending: 'badge-warning', in_progress: 'badge-info', completed: 'badge-success' };

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <h1 className="text-gradient">Tableau de bord</h1>
          <p className="subtitle">Heureux de vous revoir, {user?.name} 👋</p>
        </div>
        <div className="header-actions">
          <NotificationDropdown />
          <Link to="/tasks/create" className="btn btn-primary">
            <Plus size={18} /> Nouvelle tâche
          </Link>
          <button className="btn btn-danger btn-icon" onClick={logout}>
            <LogOut size={18} />
          </button>
        </div>
      </header>

      {/* Alert banner removed or kept? Let's remove it to keep it clean as requested for a dropdown */}

      <div className="stats-grid">
        {[
          { label: 'Total', value: stats.total, icon: <List />, color: 'primary' },
          { label: 'En attente', value: stats.pending, icon: <Clock />, color: 'warning' },
          { label: 'En cours', value: stats.in_progress, icon: <LayoutDashboard />, color: 'info' },
          { label: 'Terminées', value: stats.completed, icon: <CheckCircle />, color: 'success' },
        ].map((s) => (
          <div key={s.label} className="glass stat-card">
            <div className={`stat-icon text-${s.color}`}>{s.icon}</div>
            <div className="stat-body">
              <div className="stat-value">{loading ? '—' : s.value}</div>
              <div className="stat-label">{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="section">
        <div className="section-header">
          <h2>Tâches récentes</h2>
          <Link to="/tasks" className="btn btn-secondary btn-sm">Voir tout</Link>
        </div>
        
        {loading ? (
          <div className="center"><div className="spinner" /></div>
        ) : recent.length === 0 ? (
          <div className="glass empty-state">
            <p>Votre liste de tâches est vide.</p>
            <Link to="/tasks/create" className="btn btn-primary">Commencer maintenant</Link>
          </div>
        ) : (
          <div className="task-list-modern">
            {recent.map((task) => (
              <div key={task.id} className="glass task-item-row">
                <div className="task-row-info">
                  <Link to={`/tasks/${task.id}`} className="task-title-link">{task.title}</Link>
                  {task.due_date && (
                    <div className="task-meta-small">
                      <Clock size={12} /> {task.due_date.split('T')[0]}
                    </div>
                  )}
                </div>
                <div className="task-row-actions">
                  <select 
                    className={`badge-select ${statusClass[task.status]}`} 
                    value={task.status} 
                    onChange={(e) => handleStatusChange(e, task.id)}
                  >
                    <option value="pending">En attente</option>
                    <option value="in_progress">En cours</option>
                    <option value="completed">Terminée</option>
                  </select>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
