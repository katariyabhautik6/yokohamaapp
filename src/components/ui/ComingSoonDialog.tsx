import { ArrowRight, Sparkles } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { Badge } from './Badge'
import { Button } from './Button'
import { Modal } from './Modal'

export function ComingSoonDialog() {
  const { comingSoon, closeComingSoon } = useApp()

  return (
    <Modal
      open={comingSoon.open}
      onClose={closeComingSoon}
      title="Planned for a later step"
      description="This area is a Step 1 interface preview. The working module will be delivered in an upcoming step."
      size="sm"
      icon={
        <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand-deep">
          <Sparkles className="h-5 w-5" aria-hidden />
        </span>
      }
      footer={
        <Button variant="primary" onClick={closeComingSoon} trailingIcon={<ArrowRight className="h-4 w-4" />}>
          Got it
        </Button>
      }
    >
      <div className="rounded-2xl border border-line bg-canvas/50 p-4">
        <Badge tone="gold" dot>
          STEP 1 · UI PREVIEW
        </Badge>
        <h3 className="mt-3 font-display text-base font-semibold text-ink">{comingSoon.title}</h3>
        <p className="mt-1.5 text-sm leading-relaxed text-muted">{comingSoon.description}</p>
      </div>
      <p className="mt-4 text-xs leading-relaxed text-faint">
        No records have been changed. Quick actions on the dashboard are fully interactive for this
        preview and save demo activity locally in your browser.
      </p>
    </Modal>
  )
}
