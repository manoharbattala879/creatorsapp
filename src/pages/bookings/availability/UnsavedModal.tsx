import { Modal } from '../../../components/ui/Modal'
import { Button } from '../../../components/ui/Button'

/**
 * Screens C41 + C42. One modal, two wordings:
 *   variant="leave" -> user clicked a link / the browser back button
 *   variant="tab"   -> user clicked the "Pricing" tab
 */
interface Props {
  open: boolean
  variant: 'leave' | 'tab'
  saving: boolean
  onDiscard: () => void
  onSave: () => void
  onStay: () => void
}

export function UnsavedModal({ open, variant, saving, onDiscard, onSave, onStay }: Props) {
  const leave = variant === 'leave'
  return (
    <Modal open={open} onClose={onStay} className="w-[400px] p-6">
      <h2 className="text-[15px] font-semibold">Save changes to availability?</h2>
      <p className="mt-1.5 text-xs leading-5 text-muted">
        {leave
          ? "You changed your weekly hours. If you leave now, these changes won't be saved."
          : "You changed your weekly hours. Save them before you switch to Pricing, or they'll be lost."}
      </p>
      <div className="mt-5 flex gap-2">
        <Button variant="outline" className="flex-1" onClick={onDiscard} disabled={saving}>
          Discard
        </Button>
        <Button className="flex-1" onClick={onSave} loading={saving}>
          {leave ? 'Save and leave' : 'Save availability'}
        </Button>
      </div>
      <button onClick={onStay} className="mt-3 w-full text-center text-xs text-body hover:text-ink">
        {leave ? 'Keep editing' : 'Stay on Availability'}
      </button>
    </Modal>
  )
}
