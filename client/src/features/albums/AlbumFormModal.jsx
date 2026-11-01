import { useId, useState } from 'react';
import { Alert, Button, Input, Modal, Spinner } from '@/components/common';
import { ALBUM_DESC_MAX, ALBUM_NAME_MAX, COLLEGE_EVENT_SUGGESTIONS } from '@/utils/constants';
import './AlbumFormModal.css';

const TITLES = {
  create: { standard: 'Create album', college: 'New college album', tour: 'New tour' },
  edit: { standard: 'Edit album', college: 'Edit college album', tour: 'Edit tour' },
};

/**
 * Create or edit an album.
 * kind: 'standard' | 'college' | 'tour' (tours also ask for a location and a date).
 * onSubmit(values) may throw; an error with `.fields` is shown next to the matching inputs.
 */
export default function AlbumFormModal({ mode = 'create', kind = 'standard', album, onSubmit, onClose }) {
  const formId = useId();
  const isTour = kind === 'tour';

  const [values, setValues] = useState({
    name: album?.name || '',
    description: album?.description || '',
    location: album?.location || '',
    date: album?.date || '',
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [saving, setSaving] = useState(false);

  const set = (key) => (e) => setValues((v) => ({ ...v, [key]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrors({});
    setServerError('');
    try {
      await onSubmit({ ...values, kind });
      onClose();
    } catch (err) {
      if (err.fields) setErrors(err.fields);
      else setServerError(err.message);
      setSaving(false);
    }
  };

  return (
    <Modal
      title={TITLES[mode][kind]}
      onClose={saving ? () => {} : onClose}
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" form={formId} disabled={saving}>
            {saving ? <Spinner size={14} /> : mode === 'edit' ? 'Save changes' : 'Create'}
          </Button>
        </>
      }
    >
      <form id={formId} className="album-form" onSubmit={submit} noValidate>
        {serverError && (
          <Alert type="error" onClose={() => setServerError('')}>
            {serverError}
          </Alert>
        )}

        <Input
          label={isTour ? 'Tour name' : 'Album name'}
          value={values.name}
          onChange={set('name')}
          error={errors.name}
          maxLength={ALBUM_NAME_MAX}
          placeholder={isTour ? 'e.g. Industrial visit' : undefined}
          autoFocus
        />

        {kind === 'college' && mode === 'create' && (
          <div className="album-form__picks" aria-label="Suggested names">
            {COLLEGE_EVENT_SUGGESTIONS.map((name) => (
              <button
                key={name}
                type="button"
                className="album-form__pick"
                onClick={() => setValues((v) => ({ ...v, name }))}
              >
                {name}
              </button>
            ))}
          </div>
        )}

        {isTour && (
          <div className="album-form__row">
            <Input label="Location" value={values.location} onChange={set('location')} error={errors.location} />
            <Input label="Date" type="date" value={values.date} onChange={set('date')} error={errors.date} />
          </div>
        )}

        <Input
          as="textarea"
          label="Description (optional)"
          value={values.description}
          onChange={set('description')}
          error={errors.description}
          maxLength={ALBUM_DESC_MAX}
          rows={3}
        />
      </form>
    </Modal>
  );
}
