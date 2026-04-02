import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { UserPlus, Mail, Lock, Phone, MapPin, CheckCircle2, User } from 'lucide-react';

export default function Register() {
  const { register } = useAuth();
  const navigate      = useNavigate();

  const [form, setForm]       = useState({
    name: '', email: '', phone: '', address: '',
    password: '', password_confirmation: '',
  });
  const [errors, setErrors]   = useState({});
  const [loading, setLoading] = useState(false);

  const handleChange = (e) =>
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    setLoading(true);
    try {
      await register(form);
      navigate('/dashboard');
    } catch (err) {
      if (err.response?.data?.errors) {
        setErrors(err.response.data.errors);
      } else {
        setErrors({ general: err.response?.data?.message || 'Inscription échouée.' });
      }
    } finally {
      setLoading(false);
    }
  };

  const fieldError = (field) =>
    errors[field] ? <span className="field-error">{errors[field][0]}</span> : null;

  return (
    <div className="auth-page">
      <div className="glass-heavy auth-card wide-card">
        <div className="auth-header">
          <div className="auth-logo-premium">
            <UserPlus size={32} className="text-primary" />
          </div>
          <h1 className="text-gradient">Créer un compte</h1>
          <p className="subtitle">Rejoignez l'aventure ! ✨</p>
        </div>

        {errors.general && <div className="glass alert alert-error">{errors.general}</div>}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="name">Nom complet</label>
              <div className="input-with-icon">
                <User size={18} className="input-icon" />
                <input id="name" name="name" value={form.name} onChange={handleChange} placeholder="votre nom" required />
              </div>
              {fieldError('name')}
            </div>
            <div className="form-group">
              <label htmlFor="phone">Téléphone</label>
              <div className="input-with-icon">
                <Phone size={18} className="input-icon" />
                <input id="phone" name="phone" value={form.phone} onChange={handleChange} placeholder="téléphone" required />
              </div>
              {fieldError('phone')}
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="email">Adresse e-mail</label>
            <div className="input-with-icon">
              <Mail size={18} className="input-icon" />
              <input id="email" name="email" type="email" value={form.email} onChange={handleChange} placeholder="votre@email.com" required />
            </div>
            {fieldError('email')}
          </div>

          <div className="form-group">
            <label htmlFor="address">Adresse</label>
            <div className="input-with-icon">
              <MapPin size={18} className="input-icon" />
              <input id="address" name="address" value={form.address} onChange={handleChange} placeholder="123 Rue Exemple, Ville" required />
            </div>
            {fieldError('address')}
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="password">Mot de passe</label>
              <div className="input-with-icon">
                <Lock size={18} className="input-icon" />
                <input id="password" name="password" type="password" value={form.password} onChange={handleChange} placeholder="••••••••" required />
              </div>
              {fieldError('password')}
            </div>
            <div className="form-group">
              <label htmlFor="password_confirmation">Confirmation</label>
              <div className="input-with-icon">
                <CheckCircle2 size={18} className="input-icon" />
                <input id="password_confirmation" name="password_confirmation" type="password" value={form.password_confirmation} onChange={handleChange} placeholder="••••••••" required />
              </div>
            </div>
          </div>

          <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
            {loading ? <span className="spinner-sm" /> : <><UserPlus size={18} /> S'inscrire</>}
          </button>
        </form>

        <p className="auth-footer-modern">
          Déjà un compte ? <Link to="/login" className="text-primary fw-600">Se connecter</Link>
        </p>
      </div>
    </div>
  );
}
