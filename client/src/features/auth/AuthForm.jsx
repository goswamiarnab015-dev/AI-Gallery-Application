import { useState } from 'react';
import { useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import useAuth from '@/hooks/useAuth';
import { Alert, Button, Input, Spinner } from '@/components/common';
import { validateAuth } from '@/utils/validators';
import './AuthForm.css';

const COPY = {
  login: {
    title: 'Welcome back',
    text: 'Sign in to access your gallery and dashboard.',
    submit: 'Sign in',
  },
  register: {
    title: 'Create your account',
    text: 'Start organising your photos with AI in a few seconds.',
    submit: 'Create account',
  },
};

export default function AuthForm() {
  const [params, setParams] = useSearchParams();
  const mode = params.get('mode') === 'register' ? 'register' : 'login';
  const [values, setValues] = useState({ name: '', email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const set = (k) => (e) => setValues((v) => ({ ...v, [k]: e.target.value }));

  const switchMode = (next) => {
    setErrors({});
    setServerError('');
    setParams(next === 'register' ? { mode: 'register' } : {}, { replace: true, state: location.state });
  };

  const submit = async (e) => {
    e.preventDefault();
    const errs = validateAuth(values, mode);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setLoading(true);
    setServerError('');
    try {
      if (mode === 'login') await login(values.email.trim(), values.password);
      else await register(values.name.trim(), values.email.trim(), values.password);
      navigate(location.state?.from || '/dashboard', { replace: true });
    } catch (err) {
      setServerError(err.message);
      setLoading(false);
    }
  };

  const copy = COPY[mode];

  return (
    <div className="auth-card">
      <div className="auth-card__tabs" role="tablist" aria-label="Account">
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'login'}
          className={`auth-card__tab${mode === 'login' ? ' is-active' : ''}`}
          onClick={() => switchMode('login')}
        >
          Sign in
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'register'}
          className={`auth-card__tab${mode === 'register' ? ' is-active' : ''}`}
          onClick={() => switchMode('register')}
        >
          Register
        </button>
      </div>

      <form className="auth-card__form" onSubmit={submit} noValidate>
        <div>
          <h2>{copy.title}</h2>
          <p>{copy.text}</p>
        </div>

        {serverError && <Alert type="error">{serverError}</Alert>}

        {mode === 'register' && (
          <Input
            label="Full name"
            value={values.name}
            onChange={set('name')}
            error={errors.name}
            placeholder="Your full name"
            autoComplete="name"
          />
        )}
        <Input
          label="Email"
          type="email"
          value={values.email}
          onChange={set('email')}
          error={errors.email}
          placeholder="you@example.com"
          autoComplete="email"
        />
        <Input
          label="Password"
          type="password"
          value={values.password}
          onChange={set('password')}
          error={errors.password}
          placeholder="At least 6 characters"
          autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
        />

        <Button type="submit" size="lg" fullWidth disabled={loading}>
          {loading ? <Spinner size={14} /> : copy.submit}
        </Button>
      </form>
    </div>
  );
}
