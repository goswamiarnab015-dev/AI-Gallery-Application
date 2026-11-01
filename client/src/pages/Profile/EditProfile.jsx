import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import PageHeader from '@/components/layout/PageHeader';
import { Alert, Avatar, Button, Icon, Input, Spinner } from '@/components/common';
import useAuth from '@/hooks/useAuth';
import { validateAvatar, validateProfile } from '@/utils/validators';
import { MAX_AVATAR_MB } from '@/utils/constants';
import './Profile.css';

const NOT_SUPPORTED =
  'Profile updates are not available yet — the server does not support this action. Please try again later.';

export default function EditProfile() {
  const { user, updateProfile } = useAuth();
  const navigate = useNavigate();
  const fileRef = useRef(null);

  const [values, setValues] = useState({ name: user?.name || '', email: user?.email || '' });
  const [avatarFile, setAvatarFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [saving, setSaving] = useState(false);

  // Free the local preview URL when it changes or the page closes.
  useEffect(() => () => preview && URL.revokeObjectURL(preview), [preview]);

  const set = (k) => (e) => setValues((v) => ({ ...v, [k]: e.target.value }));

  const dirty =
    values.name.trim() !== (user?.name || '') ||
    values.email.trim() !== (user?.email || '') ||
    !!avatarFile;

  const pickAvatar = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const err = validateAvatar(file);
    if (err) {
      setErrors((x) => ({ ...x, avatar: err }));
      return;
    }
    setErrors((x) => ({ ...x, avatar: undefined }));
    setAvatarFile(file);
    setPreview(URL.createObjectURL(file));
  };

  const clearAvatar = () => {
    setAvatarFile(null);
    setPreview('');
  };

  const submit = async (e) => {
    e.preventDefault();
    const errs = validateProfile(values);
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setSaving(true);
    setServerError('');
    try {
      await updateProfile({ name: values.name.trim(), email: values.email.trim(), avatar: avatarFile });
      navigate('/profile', { state: { notice: 'Your profile has been updated successfully.' } });
    } catch (err) {
      setServerError(err.status === 404 || err.status === 405 || err.status === 501 ? NOT_SUPPORTED : err.message);
      setSaving(false);
    }
  };

  return (
    <div className="container page">
      <PageHeader title="Edit Profile" subtitle="Update your name, email address and profile picture." />

      <form className="panel profile-form" onSubmit={submit} noValidate>
        {serverError && <Alert type="error" onClose={() => setServerError('')}>{serverError}</Alert>}

        <div className="avatar-picker">
          <Avatar user={user} src={preview || undefined} size={96} />
          <div className="avatar-picker__body">
            <strong>Profile picture</strong>
            <p>JPG, PNG, WEBP or GIF — max {MAX_AVATAR_MB} MB.</p>
            <div className="avatar-picker__actions">
              <Button size="sm" variant="outline" onClick={() => fileRef.current?.click()}>
                <Icon name="camera" size={14} /> {avatarFile || user?.avatar ? 'Change picture' : 'Upload picture'}
              </Button>
              {avatarFile && (
                <Button size="sm" variant="ghost" onClick={clearAvatar}>
                  Remove selection
                </Button>
              )}
            </div>
            {errors.avatar && <span className="field__error">{errors.avatar}</span>}
          </div>
          <input ref={fileRef} type="file" accept="image/*" hidden onChange={pickAvatar} />
        </div>

        <div className="profile-form__fields">
          <Input
            label="Full name"
            value={values.name}
            onChange={set('name')}
            error={errors.name}
            autoComplete="name"
            maxLength={60}
          />
          <Input
            label="Email address"
            type="email"
            value={values.email}
            onChange={set('email')}
            error={errors.email}
            autoComplete="email"
          />
        </div>

        <div className="profile-form__actions">
          <Button as={Link} to="/profile" variant="outline">
            Cancel
          </Button>
          <Button type="submit" disabled={saving || !dirty}>
            {saving ? <Spinner size={14} /> : (<><Icon name="check" size={14} /> Save changes</>)}
          </Button>
        </div>
      </form>
    </div>
  );
}
