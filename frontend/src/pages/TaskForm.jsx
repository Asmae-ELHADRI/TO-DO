import { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../api/axios';
import { 
  ArrowLeft, 
  Save, 
  X, 
  Type, 
  AlignLeft, 
  Calendar, 
  Clock,
  CheckCircle2
} from 'lucide-react';

const INITIAL = { title: '', description: '', status: 'pending', due_date: '' };

export default function TaskForm() {
  const { id }   = useParams();
  const navigate = useNavigate();
  const isEdit   = Boolean(id);

  const [form, setForm]       = useState(INITIAL);
  const [errors, setErrors]   = useState({});
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isEdit) {
      api.get(`/tasks/${id}`).then((res) => {
        const t = res.data.data;
        setForm({
          title:       t.title,
          description: t.description || '',
          status:      t.status,
          due_date:    t.due_date ? t.due_date.split('T')[0] : '',
        });
      });
    }
  }, [id, isEdit]);

  const handleChange = (e) =>
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    setLoading(true);
    try {
      if (isEdit) {
        await api.put(`/tasks/${id}`, form);
        setSuccess('Tâche mise à jour avec succès !');
      } else {
        await api.post('/tasks', form);
        setSuccess('Tâche créée avec succès !');
        setForm(INITIAL);
      }
      setTimeout(() => navigate('/tasks'), 1200);
    } catch (err) {
      if (err.response?.data?.errors) setErrors(err.response.data.errors);
      else setErrors({ general: err.response?.data?.message || 'Erreur serveur.' });
    } finally {
      setLoading(false);
    }
  };

  const fieldError = (field) =>
    errors[field] ? <span className="field-error">{errors[field][0]}</span> : null;

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <Link to="/tasks" className="btn btn-secondary btn-sm" style={{marginBottom: '1rem', display: 'inline-flex'}}>
            <ArrowLeft size={16} /> Retour
          </Link>
          <h1 className="text-gradient">{isEdit ? 'Modifier la tâche' : 'Nouvelle tâche'}</h1>
        </div>
      </header>

      <div className="glass-heavy form-card">
        {success && <div className="glass alert alert-success">{success}</div>}
        {errors.general && <div className="glass alert alert-error">{errors.general}</div>}

        <form onSubmit={handleSubmit} className="premium-form">
          <div className="form-group">
            <label htmlFor="title">Titre de la tâche</label>
            <div className="input-with-icon">
              <Type size={18} className="input-icon" />
              <input id="title" name="title" value={form.title} onChange={handleChange} placeholder="Ex: Finaliser le rapport" required />
            </div>
            {fieldError('title')}
          </div>

          <div className="form-group">
            <label htmlFor="description">Description (Optionnel)</label>
            <div className="input-with-icon align-start">
              <AlignLeft size={18} className="input-icon" style={{marginTop: '12px'}} />
              <textarea id="description" name="description" value={form.description} onChange={handleChange} placeholder="Détails de la tâche..." rows={4} />
            </div>
            {fieldError('description')}
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="status">Statut actuel</label>
              <div className="input-with-icon">
                <CheckCircle2 size={18} className="input-icon" />
                <select id="status" name="status" value={form.status} onChange={handleChange}>
                  <option value="pending">En attente</option>
                  <option value="in_progress">En cours</option>
                  <option value="completed">Terminée</option>
                </select>
              </div>
            </div>
            <div className="form-group">
              <label htmlFor="due_date">Date d'échéance</label>
              <div className="input-with-icon">
                <Calendar size={18} className="input-icon" />
                <input id="due_date" name="due_date" type="date" value={form.due_date} onChange={handleChange} />
              </div>
              {fieldError('due_date')}
            </div>
          </div>

          <div className="form-actions-premium">
            <Link to="/tasks" className="btn btn-secondary">
              <X size={18} /> Annuler
            </Link>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? <span className="spinner-sm" /> : <><Save size={18} /> {isEdit ? 'Enregistrer' : 'Créer la tâche'}</>}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
