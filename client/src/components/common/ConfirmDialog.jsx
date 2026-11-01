import Alert from './Alert';
import Button from './Button';
import Modal from './Modal';
import Spinner from './Spinner';

/** "Are you sure?" dialog for important actions such as deleting an album. */
export default function ConfirmDialog({
  title,
  children,
  confirmLabel = 'Confirm',
  danger = false,
  busy = false,
  error,
  onConfirm,
  onCancel,
}) {
  return (
    <Modal
      title={title}
      onClose={onCancel}
      footer={
        <>
          <Button variant="outline" onClick={onCancel} disabled={busy}>
            Cancel
          </Button>
          <Button variant={danger ? 'danger' : 'primary'} onClick={onConfirm} disabled={busy}>
            {busy ? <Spinner size={14} /> : confirmLabel}
          </Button>
        </>
      }
    >
      {error && <Alert type="error">{error}</Alert>}
      <p className="dialog__text">{children}</p>
    </Modal>
  );
}
