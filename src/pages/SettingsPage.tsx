import { Settings, Moon, Sun, RefreshCw, AlertTriangle, CheckCircle2 } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { Button } from '../components/ui/Button'
import { Card, SectionCard } from '../components/ui/Card'
import { Toggle } from '../components/ui/Toggle'
import { Badge } from '../components/ui/Badge'
import { PageShell } from '../components/layout/PageShell'

export function SettingsPage() {
  const {
    theme,
    setTheme,
    sidebarCollapsed,
    setSidebarCollapsed,
    preferences,
    updatePreferences,
    resetDemoData,
  } = useApp()

  return (
    <div className="flex flex-col gap-6">
      <PageShell
        title="Settings"
        description="Workspace preferences, appearance and demo data controls. All data is stored locally in your browser."
        crumbs={[{ label: 'Settings' }]}
        icon={<Settings className="h-6 w-6" />}
       
      >
        {/* Appearance */}
        <SectionCard
          title="Appearance"
          subtitle="Theme and display preferences for your workspace"
          icon={<Settings className="h-5 w-5" />}
        >
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 rounded-xl border border-line bg-surface">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-soft text-brand-deep">
                  <Settings className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-ink">Theme</p>
                  <p className="text-xs text-muted">Light, dark or follow system preference</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant={theme === 'light' ? 'primary' : 'secondary'}
                  size="sm"
                  onClick={() => setTheme('light')}
                  className="whitespace-nowrap"
                >
                  <Sun className="h-4 w-4 mr-2" /> Light
                </Button>
                <Button
                  variant={theme === 'dark' ? 'primary' : 'secondary'}
                  size="sm"
                  onClick={() => setTheme('dark')}
                  className="whitespace-nowrap"
                >
                  <Moon className="h-4 w-4 mr-2" /> Dark
                </Button>
                <Button
                  variant={theme === 'system' ? 'primary' : 'secondary'}
                  size="sm"
                  onClick={() => setTheme('system')}
                  className="whitespace-nowrap"
                >
                  System
                </Button>
              </div>
            </div>

            <Toggle
              checked={sidebarCollapsed}
              onChange={setSidebarCollapsed}
              label="Collapse sidebar"
              description="Show only icons in the main navigation sidebar"
            />

            <Toggle
              checked={preferences.reduceMotion}
              onChange={(v) => updatePreferences({ reduceMotion: v })}
              label="Reduce motion"
              description="Disable animations for accessibility"
            />

            <Toggle
              checked={preferences.desktopAlerts}
              onChange={(v) => updatePreferences({ desktopAlerts: v })}
              label="Desktop alerts"
              description="Show browser notifications for important updates"
            />

            <Toggle
              checked={preferences.weeklyDigest}
              onChange={(v) => updatePreferences({ weeklyDigest: v })}
              label="Weekly digest"
              description="Receive a weekly summary of pending actions"
            />
          </div>
        </SectionCard>

        {/* Demo Data */}
        <SectionCard
          title="Demo Data"
          subtitle="Reset or manage the local demonstration data"
          icon={<DatabaseIcon className="h-5 w-5" />}
        >
          <div className="space-y-4">
            <div className="p-4 rounded-xl border border-line bg-brand/5">
              <div className="flex items-start gap-3">
                <div className="flex shrink-0 items-center justify-center rounded-lg bg-brand text-brand">
                  <AlertTriangle className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-ink">All data is demo data</p>
                  <p className="text-xs text-muted">
                    Employee counts, candidate records, salaries and financial figures are sample values for
                    demonstration only. No real personal or financial information is stored.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-4">
              <div>
                <p className="text-sm font-semibold text-ink">Reset all demo data</p>
                <p className="text-xs text-muted">
                  Restores dashboard KPIs, notifications, preferences and clears quick captures. Cannot be undone.
                </p>
              </div>
              <Button
                variant="danger"
                onClick={() => {
                  if (window.confirm('Reset all demo data? This will restore sample values and clear quick captures.')) {
                    resetDemoData()
                  }
                }}
              >
                <RefreshCw className="h-4 w-4 mr-2" /> Reset Demo Data
              </Button>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-line/80">
              <div>
                <p className="text-sm font-semibold text-ink">Storage</p>
                <p className="text-xs text-muted">
                  Theme, sidebar state and demo data persist in browser LocalStorage
                </p>
              </div>
              <Badge tone="neutral">LocalStorage</Badge>
            </div>
          </div>
        </SectionCard>

        {/* Confirmation */}
        <Card className="p-6 rounded-2xl border border-dashed border-line bg-canvas/40">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-soft text-brand-deep">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-display text-base font-semibold text-ink">Settings saved locally</h3>
              <p className="text-sm text-muted">
                Your theme, sidebar and preference choices are stored in browser LocalStorage and persist across sessions.
              </p>
            </div>
          </div>
        </Card>
      </PageShell>
    </div>
  )
}

function DatabaseIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <ellipse cx="12" cy="5" rx="9" ry="3" />
      <path d="M3 5v14c0 1.6 5.4 3 10 3s10-1.4 10-3V5c0-1.6-5.4-3-10-3S3 3.4 3 5" />
      <line x1="3" y1="5" x2="21" y2="5" />
      <line x1="3" y1="10" x2="21" y2="10" />
      <line x1="3" y1="19" x2="21" y2="19" />
    </svg>
  )
}


