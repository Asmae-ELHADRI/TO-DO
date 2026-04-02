import { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { 
  ArrowLeft, 
  Edit, 
  Trash2, 
  Calendar, 
  Clock, 
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

const statusLabel = { pending: 'En attente', in_progress: 'En cours', completed: 'Terminée' };
const statusClass = { pending: 'badge-warning', in_progress: 'badge-info', completed: 'badge-success' };

export default function TaskDetail() {
  const { id }    = useParams();
  const navigate  = useNavigate();
  const [task, setTask]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');

  useEffect(() => {
    api.get(`/tasks/${id}`)
      .then((res) => setTask(res.data.data))
      .catch(() => setError('Tâche introuvable.'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleDelete = async () => {
    if (!confirm('Supprimer cette tâche ?')) return;
    try {
      await api.delete(`/tasks/${id}`);
      navigate('/tasks');
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <div className="center"><div className="spinner" /></div>;
  if (error)   return (
    <div className="page">
      <div className="glass alert alert-error">{error}</div>
      <Link to="/tasks" className="btn btn-secondary">
        <ArrowLeft size={18} /> Retour aux tâches
      </Link>
    </div>
  );

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <Link to="/tasks" className="btn btn-secondary btn-sm" style={{marginBottom: '1rem', display: 'inline-flex'}}>
            <ArrowLeft size={16} /> Mes tâches
          </Link>
          <h1 className="text-gradient">{task.title}</h1>
        </div>
        <div className="header-actions">
          <Link to={`/tasks/${id}/edit`} className="btn btn-secondary">
            <Edit size={18} /> Modifier
          </Link>
          <button className="btn btn-danger" onClick={handleDelete}>
            <Trash2 size={18} /> Supprimer
          </button>
        </div>
      </header>

      <div className="glass detail-card-premium">
        <div className="detail-header-row">
          <span className={`badge ${statusClass[task.status]}`}>{statusLabel[task.status]}</span>
          {task.due_date && (
            <span className="badge badge-info">
              <Calendar size={14} style={{marginRight: '6px'}} /> 
              Échéance : {task.due_date.split('T')[0]}
            </span>
          )}
        </div>

        {task.description ? (
          <div className="detail-body-section">
            <h3 className="section-title-premium">Description</h3>
            <p className="description-text-premium">{task.description}</p>
          </div>
        ) : (
          <div className="detail-body-section empty">
            <AlertCircle size={20} className="text-dim" />
            <p className="text-dim">Aucune description fournie.</p>
          </div>
        )}

        <div className="detail-footer-premium">
          <div className="meta-item-premium">
            <Clock size={14} />
            <span>Créée le {new Date(task.created_at).toLocaleDateString('fr-FR')}</span>
          </div>
          <div className="meta-item-premium">
            <CheckCircle2 size={14} />
            <span>Mise à jour le {new Date(task.updated_at).toLocaleDateString('fr-FR')}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
