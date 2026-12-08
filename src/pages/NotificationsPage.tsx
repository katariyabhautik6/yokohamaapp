import { useState } from 'react'
import {
  BellRing,
  CheckCircle2,
  Copy,
  History,
  Megaphone,
  MessageSquare,
  Send,
  Smartphone,
  Users,
  Wallet,
  Receipt,
  UserPlus,
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import { readJson, writeJson } from '../lib/storage'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card, SectionCard } from '../components/ui/Card'
import { Input } from '../components/ui/Input'
import { Select } from '../components/ui/Select'
import { Toggle } from '../components/ui/Toggle'
import { PageShell } from '../components/layout/PageShell'
import type { ActivityKind, NotificationKind } from '../types'

type TemplateCategory =
  | 'Salary Notification'
  | 'Salary Slip Notification'
  | 'Recruitment Notification'
  | 'Employee Notification'

type ChannelType = 'In-App + SMS' | 'SMS' | 'WhatsApp (Optional)'

interface NotificationTemplate {
  id: string
  category: TemplateCategory
  channel: ChannelType
  title: string
  message: string
}

interface NotificationDispatchLog {
  id: string
  category: TemplateCategory
  channel: ChannelType
  audience: string
  title: string
  message: string
  sentBy: string
  sentAt: string
}

const DEFAULT_TEMPLATES: NotificationTemplate[] = [
  {
    id: 'tpl-sal-1',
    category: 'Salary Notification',
    channel: 'In-App + SMS',
    title: 'Monthly Salary Credited',
    message:
      'Namaste {EmployeeName}, aapki {Month} ki salary ₹{NetAmount} bank account mein transfer ho gayi hai. App mein Salary section dekhein.',
  },
  {
    id: 'tpl-slip-1',
    category: 'Salary Slip Notification',
    channel: 'SMS',
    title: 'Salary Slip Ready to Download',
    message:
      'Crown Pvt. Ltd.: {Month} ki Salary Slip taiyar hai. Employee ID ({EmpCode}) aur PIN se login karke PDF download karein.',
  },
  {
    id: 'tpl-rec-1',
    category: 'Recruitment Notification',
    channel: 'SMS',
    title: 'Interview & Joining Update',
    message:
      'Congratulations {CandidateName}! Aapka interview {SiteName} ke liye {Date} ko schedule hai. Apne ID documents saath laayein.',
  },
  {
    id: 'tpl-emp-1',
    category: 'Employee Notification',
    channel: 'In-App + SMS',
    title: 'Shift & Site Safety Notice',
    message:
      'Crown Team Notice: Kal subah {SiteName} Gate par shift timing 08:30 AM rahegi. Kripya samay par pahunchein.',
  },
  {
    id: 'tpl-wa-opt',
    category: 'Salary Slip Notification',
    channel: 'WhatsApp (Optional)',
    title: 'Optional WhatsApp Slip Alert',
    message:
      'Crown Pvt. Ltd. Update: Salary Slip for {Month} is now available inside the Crown Pvt. Ltd. App under Payslips.',
  },
]

const CATEGORY_META: Record<TemplateCategory, { icon: typeof Wallet; kind: ActivityKind; notifKind: NotificationKind; tone: 'brand' | 'sage' | 'plum' | 'sky' }> = {
  'Salary Notification': { icon: Wallet, kind: 'employee', notifKind: 'payroll', tone: 'sage' },
  'Salary Slip Notification': { icon: Receipt, kind: 'document', notifKind: 'payroll', tone: 'brand' },
  'Recruitment Notification': { icon: UserPlus, kind: 'candidate', notifKind: 'recruitment', tone: 'plum' },
  'Employee Notification': { icon: Users, kind: 'employee', notifKind: 'employee', tone: 'sky' },
}

export function NotificationsPage() {
  const { activeRole, notifications, unreadCount, markNotificationRead, markAllNotificationsRead, addNotification, addQuickEntry, notify, isMobileShell } = useApp()
  const [templates, setTemplates] = useState<NotificationTemplate[]>(
    () => readJson<NotificationTemplate[]>('notifications.templates', DEFAULT_TEMPLATES) || DEFAULT_TEMPLATES,
  )
  const [history, setHistory] = useState<NotificationDispatchLog[]>(
    () => readJson<NotificationDispatchLog[]>('notifications.history', []) || [],
  )
  const [alertPrefs, setAlertPrefs] = useState(() =>
    readJson('notifications.settings', {
      salary: true,
      attendance: true,
      leave: true,
      query: true,
      sms: true,
      whatsappOptional: false,
    }),
  )
  const [inboxFilter, setInboxFilter] = useState<'all' | 'unread'>('all')

  const [categoryFilter, setCategoryFilter] = useState<'all' | TemplateCategory>('all')
  const [channelFilter, setChannelFilter] = useState<'all' | ChannelType>('all')
  const [activeTab, setActiveTab] = useState<'inbox' | 'compose' | 'templates' | 'settings' | 'history'>('inbox')

  const [category, setCategory] = useState<TemplateCategory>('Salary Notification')
  const [channel, setChannel] = useState<ChannelType>('In-App + SMS')
  const [audience, setAudience] = useState('All Active Employees (No WhatsApp Required)')
  const [title, setTitle] = useState('Monthly Salary Credited')
  const [message, setMessage] = useState(DEFAULT_TEMPLATES[0].message)

  const handleLoadTemplate = (tpl: NotificationTemplate) => {
    setCategory(tpl.category)
    setChannel(tpl.channel)
    setTitle(tpl.title)
    setMessage(tpl.message)
    setActiveTab('compose')
    notify({ tone: 'info', title: 'Template loaded', description: `${tpl.title} (${tpl.channel}) ready to send.` })
  }

  const handleSaveTemplate = () => {
    if (!title.trim() || !message.trim()) return
    const newTpl: NotificationTemplate = {
      id: `tpl-${Date.now().toString(36)}`,
      category,
      channel,
      title: title.trim(),
      message: message.trim(),
    }
    const updated = [newTpl, ...templates]
    setTemplates(updated)
    writeJson('notifications.templates', updated)
    notify({ tone: 'success', title: 'Template saved', description: `${newTpl.title} saved for future SMS / In-App alerts.` })
  }

  const handleCopyMessage = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      notify({ tone: 'success', title: 'SMS / Alert text copied', description: 'Ready to paste into SMS gateway or notice board.' })
    } catch {
      notify({ tone: 'info', title: 'Template text ready', description: text.slice(0, 70) })
    }
  }

  const handleSendNow = (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim() || !message.trim()) return

    const meta = CATEGORY_META[category]
    addNotification({
      title: `[${category}] ${title.trim()}`,
      body: `${audience}: ${message.trim()}`,
      kind: meta.notifKind,
      path: '/notifications',
    })
    addQuickEntry('Notification Sent', `${title.trim()} via ${channel} to ${audience}`, meta.kind)

    const log: NotificationDispatchLog = {
      id: `nlog-${Date.now().toString(36)}`,
      category,
      channel,
      audience,
      title: title.trim(),
      message: message.trim(),
      sentBy: activeRole.userName,
      sentAt: new Date().toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }),
    }
    const nextHistory = [log, ...history].slice(0, 40)
    setHistory(nextHistory)
    writeJson('notifications.history', nextHistory)

    notify({
      tone: 'success',
      title: 'Notification delivered In-App & logged',
      description: `Delivered via ${channel} to ${audience} (Bell alert updated).`,
    })
  }

  const filteredTemplates = templates.filter((t) => {
    if (categoryFilter !== 'all' && t.category !== categoryFilter) return false
    if (channelFilter !== 'all' && t.channel !== channelFilter) return false
    return true
  })

  return (
    <PageShell
      title="Notifications Management"
      description="In-App alerts, SMS templates and optional WhatsApp messages — built so every employee receives updates even without WhatsApp."
      crumbs={[{ label: 'HR & Administration' }, { label: 'Notifications' }]}
      icon={<Megaphone className="h-6 w-6" />}
    >
      {/* Info Strip highlighting No-WhatsApp compatibility */}
      <Card className="p-3.5 mb-4 border-sage/30 bg-sage-soft/40">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 text-ink">
            <Smartphone className="h-4 w-4 text-sage shrink-0" />
            <span>
              <strong>WhatsApp-Free Delivery:</strong> All Salary, Slip &amp; Shift notices are pushed to the In-App Notice Bell and formatted for standard SMS.
            </span>
          </div>
          <Badge tone="sage">SMS + In-App First</Badge>
        </div>
      </Card>

      {/* Quick Category Buttons */}
      <div className={`grid gap-2.5 mb-5 ${isMobileShell ? 'grid-cols-2' : 'grid-cols-2 lg:grid-cols-4'}`}>
        {(Object.keys(CATEGORY_META) as TemplateCategory[]).map((cat) => {
          const MetaIcon = CATEGORY_META[cat].icon
          const selected = category === cat
          return (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setCategory(cat)
                const match = templates.find((t) => t.category === cat)
                if (match) handleLoadTemplate(match)
              }}
              className={`tap-press flex items-center gap-2.5 rounded-2xl border p-3 text-left transition-all ${
                selected ? 'border-brand bg-brand-soft/60 shadow-sm' : 'border-line bg-surface hover:border-brand/40'
              }`}
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-brand">
                <MetaIcon className="h-4 w-4" />
              </span>
              <span className="text-xs font-semibold text-ink leading-tight">{cat}</span>
            </button>
          )
        })}
      </div>

      {/* Mode Tabs */}
      <div className="flex flex-wrap gap-2 mb-4">
        {[
          { id: 'inbox', label: `Notifications (${unreadCount} unread)`, icon: BellRing },
          { id: 'compose', label: 'Send Alert', icon: Send },
          { id: 'templates', label: `SMS Templates (${templates.length})`, icon: MessageSquare },
          { id: 'settings', label: 'Alert Toggles', icon: CheckCircle2 },
          { id: 'history', label: `History (${history.length})`, icon: History },
        ].map((tab) => {
          const Icon = tab.icon
          const active = activeTab === tab.id
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
                active ? 'bg-brand text-white shadow-sm' : 'border border-line bg-surface text-muted hover:text-ink'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{tab.label}</span>
            </button>
          )
        })}
      </div>

      {activeTab === 'inbox' && (
        <Card className="p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-line/70">
            <div className="flex items-center gap-3">
              {(['all', 'unread'] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setInboxFilter(f)}
                  className={`pb-1 text-xs font-semibold border-b-2 transition-colors ${
                    inboxFilter === f ? 'border-brand text-brand' : 'border-transparent text-muted hover:text-ink'
                  }`}
                >
                  {f === 'all' ? `All (${notifications.length})` : `Unread (${unreadCount})`}
                </button>
              ))}
            </div>
            {unreadCount > 0 && (
              <Button size="sm" variant="ghost" onClick={markAllNotificationsRead}>
                Mark all as read
              </Button>
            )}
          </div>
          <div className="divide-y divide-line/60">
            {notifications
              .filter((n) => inboxFilter === 'all' || !n.read)
              .map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => markNotificationRead(n.id)}
                  className="w-full py-3 flex items-start justify-between gap-3 text-left hover:bg-canvas/40 rounded-lg px-1"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      {!n.read && <span className="h-2 w-2 rounded-full bg-brand shrink-0" />}
                      <p className="text-sm font-semibold text-ink truncate">{n.title}</p>
                    </div>
                    <p className="text-xs text-muted mt-0.5">{n.body}</p>
                  </div>
                  <span className="text-[11px] text-faint shrink-0">{n.time}</span>
                </button>
              ))}
          </div>
        </Card>
      )}

      {activeTab === 'settings' && (
        <SectionCard
          title="Notification Alert Settings"
          subtitle="Control which alerts trigger In-App notices & SMS notifications"
          icon={<CheckCircle2 className="h-5 w-5" />}
        >
          <div className="space-y-3">
            <Toggle
              checked={alertPrefs.salary}
              onChange={(v) => setAlertPrefs((p) => ({ ...p, salary: v }))}
              label="Salary Notifications"
              description="Receive salary processed and payslip updates"
            />
            <Toggle
              checked={alertPrefs.attendance}
              onChange={(v) => setAlertPrefs((p) => ({ ...p, attendance: v }))}
              label="Attendance Alerts"
              description="Receive daily punch-in, absent & shift notifications"
            />
            <Toggle
              checked={alertPrefs.leave}
              onChange={(v) => setAlertPrefs((p) => ({ ...p, leave: v }))}
              label="Leave Notifications"
              description="Receive leave request & approval updates"
            />
            <Toggle
              checked={alertPrefs.query}
              onChange={(v) => setAlertPrefs((p) => ({ ...p, query: v }))}
              label="Query Notifications"
              description="Receive HR helpdesk ticket & reply updates"
            />
            <Toggle
              checked={alertPrefs.sms}
              onChange={(v) => setAlertPrefs((p) => ({ ...p, sms: v }))}
              label="SMS Notifications"
              description="Enable standard SMS alerts for workers without WhatsApp"
            />
            <Toggle
              checked={Boolean((alertPrefs as any).whatsappOptional)}
              onChange={(v) => setAlertPrefs((p) => ({ ...p, whatsappOptional: v }))}
              label="WhatsApp Templates (Optional Fallback)"
              description="Off by default — turn on only for staff/clients requesting optional WhatsApp copy"
            />
            <div className="pt-2">
              <Button
                variant="primary"
                onClick={() => {
                  writeJson('notifications.settings' as any, alertPrefs)
                  notify({ tone: 'success', title: 'Notification Settings Saved', description: 'Alert preferences updated.' })
                }}
              >
                Save Settings
              </Button>
            </div>
          </div>
        </SectionCard>
      )}

      {activeTab === 'compose' && (
        <SectionCard
          title="Send In-App & SMS Notification"
          subtitle="Creates an immediate In-App alert and logs an SMS-ready message"
          icon={<BellRing className="h-5 w-5" />}
        >
          <form onSubmit={handleSendNow} className="space-y-3.5">
            <div className={`grid gap-3 ${isMobileShell ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-3'}`}>
              <div>
                <label className="block text-xs font-semibold text-ink mb-1">Notification Type</label>
                <Select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as TemplateCategory)}
                  options={[
                    { value: 'Salary Notification', label: 'Salary Notification' },
                    { value: 'Salary Slip Notification', label: 'Salary Slip Notification' },
                    { value: 'Recruitment Notification', label: 'Recruitment Notification' },
                    { value: 'Employee Notification', label: 'Employee Notification' },
                  ]}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-ink mb-1">Channel</label>
                <Select
                  value={channel}
                  onChange={(e) => setChannel(e.target.value as ChannelType)}
                  options={[
                    { value: 'In-App + SMS', label: 'In-App + SMS (Recommended)' },
                    { value: 'SMS', label: 'SMS Template Only' },
                    { value: 'WhatsApp (Optional)', label: 'WhatsApp (Optional)' },
                  ]}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-ink mb-1">Target Audience</label>
                <Select
                  value={audience}
                  onChange={(e) => setAudience(e.target.value)}
                  options={[
                    { value: 'All Active Employees (No WhatsApp Required)', label: 'All Active Employees' },
                    { value: 'Bahadurgarh Plant · Site A', label: 'Bahadurgarh Plant · Site A' },
                    { value: 'Dahej Plant · Gate 2', label: 'Dahej Plant · Gate 2' },
                    { value: 'Shortlisted Candidates', label: 'Shortlisted Candidates' },
                  ]}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink mb-1">Title / Subject</label>
              <Input value={title} onChange={(e) => setTitle(e.target.value)} required />
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink mb-1">Message (Simple SMS / In-App Hindi+English)</label>
              <textarea
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full rounded-xl border border-line bg-surface p-3 text-sm text-ink focus:outline-none focus:border-brand"
                required
              />
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              <Button type="submit" variant="primary">
                <Send className="h-4 w-4 mr-1.5" /> Send Notification Now
              </Button>
              <Button type="button" variant="secondary" onClick={handleSaveTemplate}>
                <CheckCircle2 className="h-4 w-4 mr-1.5" /> Save as Template
              </Button>
              <Button type="button" variant="ghost" onClick={() => handleCopyMessage(message)}>
                <Copy className="h-4 w-4 mr-1.5" /> Copy SMS Text
              </Button>
            </div>
          </form>
        </SectionCard>
      )}

      {activeTab === 'templates' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <Select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as typeof categoryFilter)}
              className="w-full sm:w-56"
              options={[
                { value: 'all', label: 'All Notification Types' },
                { value: 'Salary Notification', label: 'Salary Notification' },
                { value: 'Salary Slip Notification', label: 'Salary Slip Notification' },
                { value: 'Recruitment Notification', label: 'Recruitment Notification' },
                { value: 'Employee Notification', label: 'Employee Notification' },
              ]}
            />
            <Select
              value={channelFilter}
              onChange={(e) => setChannelFilter(e.target.value as typeof channelFilter)}
              className="w-full sm:w-52"
              options={[
                { value: 'all', label: 'All Channels' },
                { value: 'In-App + SMS', label: 'In-App + SMS' },
                { value: 'SMS', label: 'SMS Templates' },
                { value: 'WhatsApp (Optional)', label: 'WhatsApp Templates' },
              ]}
            />
          </div>

          <div className={`grid gap-3 ${isMobileShell ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2'}`}>
            {filteredTemplates.map((tpl) => (
              <Card key={tpl.id} className="p-4 flex flex-col justify-between gap-3">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <Badge tone={CATEGORY_META[tpl.category].tone}>{tpl.category}</Badge>
                    <Badge tone={tpl.channel.includes('WhatsApp') ? 'neutral' : 'sage'}>{tpl.channel}</Badge>
                  </div>
                  <p className="font-display text-sm font-bold text-ink">{tpl.title}</p>
                  <p className="text-xs text-muted leading-relaxed">{tpl.message}</p>
                </div>
                <div className="flex gap-2 pt-2 border-t border-line/60">
                  <Button size="sm" variant="primary" onClick={() => handleLoadTemplate(tpl)}>
                    Use Template
                  </Button>
                  <Button size="sm" variant="secondary" onClick={() => handleCopyMessage(tpl.message)}>
                    <Copy className="h-3.5 w-3.5 mr-1" /> Copy SMS
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'history' && (
        <Card className="p-4">
          {history.length === 0 ? (
            <p className="text-center py-8 text-sm text-muted">
              No notifications dispatched yet. Use "Send Notification Now" to broadcast an In-App &amp; SMS alert.
            </p>
          ) : (
            <div className="divide-y divide-line/60">
              {history.map((log) => (
                <div key={log.id} className="py-3 flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5 mb-0.5">
                      <Badge tone={CATEGORY_META[log.category].tone}>{log.category}</Badge>
                      <Badge tone="neutral">{log.channel}</Badge>
                    </div>
                    <p className="text-sm font-semibold text-ink">{log.title}</p>
                    <p className="text-xs text-muted">{log.message}</p>
                    <p className="text-[11px] text-faint mt-0.5">Audience: {log.audience} · Sent by {log.sentBy}</p>
                  </div>
                  <span className="text-[11px] text-faint shrink-0">{log.sentAt}</span>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}
    </PageShell>
  )
}
