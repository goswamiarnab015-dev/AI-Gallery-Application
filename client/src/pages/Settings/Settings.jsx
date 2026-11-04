import { useId, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import PageHeader from '@/components/layout/PageHeader';
import { Alert, Button, Icon, Input, Modal, Spinner } from '@/components/common';
import useAuth from '@/hooks/useAuth';
import { authService } from '@/services/endpoints/auth.service';
import { formatDate } from '@/utils/formatters';
import { ALBUMS_KEY_PREFIX } from '@/utils/constants';
import '@/pages/Profile/Profile.css';
import './Settings.css';

const MIN_PASSWORD = 8; // keep in sync with MIN_PASSWORD in server/controllers/userController.js
const EMPTY_PW = { current: '', next: '', confirm: '' };

export default function Settings() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const deleteFormId = useId();

  // Change password
  const [pw, setPw] = useState(EMPTY_PW);
  const [pwErrors, setPwErrors] = useState({});
  const [pwError, setPwError] = useState('');
  const [pwSuccess, setPwSuccess] = useState('');
  const [pwSaving, setPwSaving] = useState(false);

  // Delete account
  const [showDelete, setShowDelete] = useState(false);
  const [delPassword, setDelPassword] = useState('');
  const [delError, setDelError] = useState('');
  const [deleting, setDeleting] = useState(false);

  const setField = (key) => (e) => setPw((v) => ({ ...v, [key]: e.target.value }));

  const validate = () => {
    const errs = {};
    if (!pw.current) errs.current = 'Enter your current password.';
    if (pw.next.length < MIN_PASSWORD) errs.next = `Use at least ${MIN_PASSWORD} characters.`;
    else if (pw.next === pw.current) errs.next = 'The new password must be different from the current one.';
    if (pw.confirm !== pw.next) errs.confirm = 'The passwords do not match.';
    return errs;
  };

  const submitPassword = async (e) => {
    e.preventDefault();
    setPwSuccess('');
    setPwError('');
    const errs = validate();
    setPwErrors(errs);
    if (Object.keys(errs).length) return;

    setPwSaving(true);
    try {
      await authService.changePassword(pw.current, pw.next);
      setPw(EMPTY_PW);
      setPwSuccess('Your password has been changed.');
    } catch (err) {
      setPwError(err.message);
    } finally {
      setPwSaving(false);
    }
  };

  const closeDelete = () => {
    setShowDelete(false);
    setDelPassword('');
    setDelError('');
  };

  const submitDelete = async (e) => {
    e.preventDefault();
    if (!delPassword) {
      setDelError('Enter your password to confirm.');
      return;
    }
    setDeleting(true);
    setDelError('');
    try {
      await authService.deleteAccount(delPassword);
      const userId = user?.id || user?._id;
      if (userId) localStorage.removeItem(`${ALBUMS_KEY_PREFIX}${userId}`);
      logout();
      navigate('/', { replace: true });
    } catch (err) {
      setDelError(err.message);
      setDeleting(false);
    }
  };

  return (
    <div className="container page">
      <PageHeader title="Settings" subtitle="Manage your account and security." />

      <div className="settings-stack">
        <section className="panel">
          <header className="panel__head">
            <h2 className="panel__title">Account</h2>
            <Link to="/profile/edit" className="panel__link">
              Edit profile
            </Link>
          </header>
          <dl className="details">
            <div className="details__row">
              <dt>
                <Icon name="user" size={16} />
                Full name
              </dt>
              <dd>{user?.name}</dd>
            </div>
            <div className="details__row">
              <dt>
                <Icon name="mail" size={16} />
                Email address
              </dt>
              <dd>{user?.email}</dd>
            </div>
            {user?.createdAt && (
              <div className="details__row">
                <dt>
                  <Icon name="calendar" size={16} />
                  Member since
                </dt>
                <dd>{formatDate(user.createdAt)}</dd>
              </div>
            )}
          </dl>
        </section>

        <section className="panel">
          <header className="panel__head">
            <h2 className="panel__title">Change password</h2>
          </header>
          <form className="panel__body settings-form" onSubmit={submitPassword} noValidate>
            {pwError && (
              <Alert type="error" onClose={() => setPwError('')}>
                {pwError}
              </Alert>
            )}
            {pwSuccess && (
              <Alert type="success" onClose={() => setPwSuccess('')}>
                {pwSuccess}
              </Alert>
            )}
            <Input
              label="Current password"
              type="password"
              value={pw.current}
              onChange={setField('current')}
              error={pwErrors.current}
              autoComplete="current-password"
            />
            <Input
              label="New password"
              type="password"
              value={pw.next}
              onChange={setField('next')}
              error={pwErrors.next}
              autoComplete="new-password"
            />
            <Input
              label="Confirm new password"
              type="password"
              value={pw.confirm}
              onChange={setField('confirm')}
              error={pwErrors.confirm}
              autoComplete="new-password"
            />
            <div className="settings-actions">
              <Button type="submit" disabled={pwSaving}>
                {pwSaving ? <Spinner size={14} /> : 'Update password'}
              </Button>
            </div>
          </form>
        </section>

        <section className="panel settings-danger">
          <header className="panel__head">
            <h2 className="panel__title">Delete account</h2>
          </header>
          <div className="panel__body">
            <p>
              This permanently deletes your account, all your photos and your albums. It cannot be undone.
            </p>
            <Button variant="danger" onClick={() => setShowDelete(true)}>
              <Icon name="trash" size={14} /> Delete my account
            </Button>
          </div>
        </section>
      </div>

      {showDelete && (
        <Modal
          title="Delete your account?"
          onClose={deleting ? () => {} : closeDelete}
          footer={
            <>
              <Button variant="outline" onClick={closeDelete} disabled={deleting}>
                Cancel
              </Button>
              <Button type="submit" form={deleteFormId} variant="danger" disabled={deleting}>
                {deleting ? <Spinner size={14} /> : 'Delete permanently'}
              </Button>
            </>
          }
        >
          <form id={deleteFormId} className="settings-form" onSubmit={submitDelete} noValidate>
            <p>All your photos and albums will be deleted. Enter your password to confirm.</p>
            {delError && (
              <Alert type="error" onClose={() => setDelError('')}>
                {delError}
              </Alert>
            )}
            <Input
              label="Password"
              type="password"
              value={delPassword}
              onChange={(e) => setDelPassword(e.target.value)}
              autoComplete="current-password"
              autoFocus
            />
          </form>
        </Modal>
      )}
    </div>
  );
}