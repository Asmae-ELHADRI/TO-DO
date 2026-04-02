import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { 
  Plus, 
  Search, 
  Filter, 
  Trash2, 
  Edit, 
  Eye, 
  Clock,
  LayoutDashboard,
  Bell,
  LogOut,
  ChevronDown
} from 'lucide-react';
import NotificationDropdown from '../components/NotificationDropdown';

const statusLabel = { pending: 'En attente', in_progress: 'En cours', completed: 'Terminée' };
const statusClass = { pending: 'badge-warning', in_progress: 'badge-info', completed: 'badge-success' };

export default function TaskList() {
  const { logout } = useAuth();
  const [tasks, setTasks]     = useState([]);
  const [filter, setFilter]   = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');

  useEffect(() => {
    api.get('/tasks')
      .then((res) => setTasks(res.data.data || []))
      .catch(() => setError('Impossible de charger les tâches.'))
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = async (id) => {
    if (!confirm('Supprimer cette tâche ?')) return;
    try {
      await api.delete(`/tasks/${id}`);
      setTasks((prev) => prev.filter((t) => t.id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      await api.put(`/tasks/${id}`, { status: newStatus });
      setTasks((prev) => prev.map((t) => t.id === id ? { ...t, status: newStatus } : t));
    } catch (err) {
      console.error(err);
    }
  };

  const filtered = filter === 'all' ? tasks : tasks.filter((t) => t.status === filter);

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <h1 className="text-gradient">Mes tâches</h1>
          <p className="subtitle">{tasks.length} tâche{tasks.length > 1 ? 's' : ''} au total</p>
        </div>
        <div className="header-actions">
          <Link to="/dashboard" className="btn btn-secondary"><LayoutDashboard size={18} /></Link>
          <NotificationDropdown />
          <Link to="/tasks/create" className="btn btn-primary"><Plus size={18} /> Créer</Link>
          <button className="btn btn-danger btn-icon" onClick={logout}><LogOut size={18} /></button>
        </div>
      </header>

      <div className="glass-heavy filter-container">
        <div className="filter-bar-modern">
          <Filter size={16} className="text-dim" />
          {['all', 'pending', 'in_progress', 'completed'].map((f) => (
            <button
              key={f}
              className={`filter-tab ${filter === f ? 'active' : ''}`}
              onClick={() => setFilter(f)}
            >
              {f === 'all' ? 'Toutes' : statusLabel[f]}
            </button>
          ))}
        </div>
      </div>

      {error && <div className="glass alert alert-error">{error}</div>}

      {loading ? (
        <div className="center"><div className="spinner" /></div>
      ) : filtered.length === 0 ? (
        <div className="glass empty-state">
           <LayoutDashboard size={48} className="text-dim" style={{marginBottom: '1rem'}} />
           <p>Aucune tâche {filter !== 'all' ? 'dans cette catégorie' : ''}.</p>
           <Link to="/tasks/create" className="btn btn-primary">Ajouter une tâche</Link>
        </div>
      ) : (
        <div className="task-grid">
          {filtered.map((task) => (
            <div key={task.id} className="glass task-card">
              <div className="task-card-header">
                <div className="status-selector">
                  <select 
                    className={`badge-select ${statusClass[task.status]}`} 
                    value={task.status} 
                    onChange={(e) => handleStatusChange(task.id, e.target.value)}
                  >
                    <option value="pending">En attente</option>
                    <option value="in_progress">En cours</option>
                    <option value="completed">Terminée</option>
                  </select>
                  <ChevronDown size={14} className="selector-icon" />
                </div>
                {task.due_date && (
                  <div className="task-meta-small">
                    <Clock size={14} /> {task.due_date.split('T')[0]}
                  </div>
                )}
              </div>
              
              <h3 className="task-card-title">{task.title}</h3>
              {task.description && (
                <p className="task-card-desc">{task.description}</p>
              )}
              
              <div className="task-card-actions">
                <Link to={`/tasks/${task.id}`} className="btn btn-secondary btn-sm" title="Voir">
                  <Eye size={16} />
                </Link>
                <Link to={`/tasks/${task.id}/edit`} className="btn btn-secondary btn-sm" title="Modifier">
                  <Edit size={16} />
                </Link>
                <button 
                  className="btn btn-danger btn-sm" 
                  onClick={() => handleDelete(task.id)}
                  title="Supprimer"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
