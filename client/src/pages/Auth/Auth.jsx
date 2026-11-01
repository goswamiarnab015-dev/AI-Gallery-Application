import { Navigate, useLocation } from 'react-router-dom';
import useAuth from '@/hooks/useAuth';
import AuthForm from '@/features/auth/AuthForm';
import { Icon } from '@/components/common';
import { APP_NAME } from '@/utils/constants';
import './Auth.css';

const POINTS = [
  'Store and organise all your photos in one place',
  'Automatic AI tags for every uploaded image',
  'Find pictures by describing them in plain words',
];

export default function Auth() {
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  // Already signed in → no need to show the form.
  if (isAuthenticated) return <Navigate to={location.state?.from || '/dashboard'} replace />;

  return (
    <div className="auth">
      <aside className="auth__aside">
        <span className="label auth__label">{APP_NAME}</span>
        <h2>
          Your visual archive,
          <br />
          <em>organised by AI.</em>
        </h2>
        <ul className="auth__points">
          {POINTS.map((p) => (
            <li key={p}>
              <Icon name="check" size={16} />
              {p}
            </li>
          ))}
        </ul>
      </aside>
      <div className="auth__main">
        <AuthForm />
      </div>
    </div>
  );
}
