import { useMemo, useState } from 'react'
import { Eye, EyeOff, RotateCcw, Search, ShieldCheck } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { navSections } from '../../data/navigation'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { Modal } from '../ui/Modal'

interface ModuleAccessModalProps {
  open: boolean
  onClose: () => void
}

const PROTECTED_PATHS = new Set(['/dashboard', '/settings'])

export function ModuleAccessModal({ open, onClose }: ModuleAccessModalProps) {
  const { hiddenModules, isModuleVisible, setModuleHidden, showAllModules, notify } = useApp()
  const [query, setQuery] = useState('')

  const totalConfigurable = useMemo(
    () =>
      navSections.reduce(
        (sum, section) =>
          sum + section.items.filter((item) => !PROTECTED_PATHS.has(item.path)).length,
        0,
      ),
    [],
  )

  const filteredSections = useMemo(() => {
    const q = query.trim().toLowerCase()
    return navSections
      .map((section) => ({
        ...section,
        items: section.items.filter((item) => {
          if (PROTECTED_PATHS.has(item.path)) return false
          if (!q) return true
          return (
            item.label.toLowerCase().includes(q) ||
            item.description.toLowerCase().includes(q) ||
            section.label.toLowerCase().includes(q)
          )
        }),
      }))
      .filter((section) => section.items.length > 0)
  }, [query])

  const handleToggle = (path: string, label: string, hide: boolean) => {
    setModuleHidden(path, hide)
    notify({
      tone: hide ? 'info' : 'success',
      title: hide ? `${label} hidden` : `${label} shown`,
      description: hide
        ? 'Removed from Dashboard, All Modules, Sidebar and Search.'
        : 'Visible again across Dashboard and Navigation.',
    })
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Module Access (Show / Hide)"
      description="Control which modules appear across Dashboard, Sidebar, More menu, and Search"
      size="lg"
      footer={
        <div className="flex w-full items-center justify-between gap-2">
          <Button
            variant="secondary"
            size="sm"
            leadingIcon={<RotateCcw className="h-3.5 w-3.5" />}
            onClick={() => {
              showAllModules()
              notify({
                tone: 'success',
                title: 'All modules shown',
                description: 'Every module is now visible.',
              })
            }}
            disabled={hiddenModules.length === 0}
          >
            Show All ({hiddenModules.length} hidden)
          </Button>
          <Button variant="primary" size="sm" onClick={onClose}>
            Done
          </Button>
        </div>
      }
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-canvas/70 px-3 py-2.5 text-xs">
          <div className="flex items-center gap-2 text-ink font-medium">
            <ShieldCheck className="h-4 w-4 text-brand shrink-0" />
            <span>
              {totalConfigurable - hiddenModules.length} visible · {hiddenModules.length} hidden
            </span>
          </div>
          <Badge tone="neutral">Dashboard &amp; Settings stay always visible</Badge>
        </div>

        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-faint" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search module name..."
            className="h-10 w-full rounded-xl border border-line bg-canvas pl-9 pr-3 text-sm text-ink placeholder:text-faint focus:border-brand focus:bg-surface focus:outline-none"
          />
        </div>

        <div className="max-h-[55vh] overflow-y-auto space-y-4 pr-0.5">
          {filteredSections.length === 0 ? (
            <p className="py-6 text-center text-xs text-muted">
              No modules match "{query}".
            </p>
          ) : (
            filteredSections.map((section) => (
              <div key={section.id} className="space-y-2">
                <p className="px-1 text-[11px] font-bold uppercase tracking-wider text-faint">
                  {section.label}
                </p>
                <div className="divide-y divide-line/60 rounded-2xl border border-line bg-surface overflow-hidden">
                  {section.items.map((item) => {
                    const Icon = item.icon
                    const visible = isModuleVisible(item.path)
                    return (
                      <div
                        key={item.id}
                        className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 px-3.5 py-2.5"
                      >
                        <div className="flex items-center gap-2.5 min-w-0 flex-1">
                          <span
                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                              visible
                                ? 'bg-brand-soft text-brand'
                                : 'bg-canvas text-faint'
                            }`}
                          >
                            <Icon className="h-4 w-4" aria-hidden />
                          </span>
                          <div className="min-w-0 flex-1">
                            <p
                              className={`text-sm font-semibold truncate ${
                                visible ? 'text-ink' : 'text-muted line-through'
                              }`}
                            >
                              {item.label}
                            </p>
                            <p className="text-[11px] text-muted truncate">{item.description}</p>
                          </div>
                        </div>

                        <div className="inline-flex items-center gap-1 rounded-xl border border-line bg-canvas p-0.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleToggle(item.path, item.label, false)}
                            aria-pressed={visible}
                            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold transition-all cursor-pointer ${
                              visible
                                ? 'bg-sage text-white shadow-sm'
                                : 'text-muted hover:text-ink'
                            }`}
                          >
                            <Eye className="h-3.5 w-3.5" aria-hidden />
                            <span>Show</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggle(item.path, item.label, true)}
                            aria-pressed={!visible}
                            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold transition-all cursor-pointer ${
                              !visible
                                ? 'bg-danger text-white shadow-sm'
                                : 'text-muted hover:text-ink'
                            }`}
                          >
                            <EyeOff className="h-3.5 w-3.5" aria-hidden />
                            <span>Hide</span>
                          </button>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </Modal>
  )
}
