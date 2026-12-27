import { useUIStore } from '@/store/useUIStore'
import { Modal } from './Modal'

export function ConfirmDialog() {
  const options = useUIStore((s) => s.confirm)
  const close = useUIStore((s) => s.closeConfirm)
  if (!options) return null

  return (
    <Modal title={options.title} onClose={close} size="sm">
      <p className="text-muted">{options.message}</p>
      <div className="mt-5 flex justify-end gap-2">
        <button type="button" className="btn btn-secondary" onClick={close} autoFocus>Cancel</button>
        <button
          type="button"
          className="btn btn-danger"
          onClick={() => {
            options.onConfirm()
            close()
          }}
        >
          {options.confirmLabel}
        </button>
      </div>
    </Modal>
  )
}
