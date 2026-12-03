import { useState, useMemo } from 'react'
import { MessageSquare, Search, Eye, Mail, MessageCircle, AlertTriangle, XCircle } from 'lucide-react'
import { useEmployeeQueries, type EmployeeQuery, type QueryFormData, QUERY_CATEGORIES, QUERY_PRIORITIES } from '../hooks/useEmployeeQueries'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Input } from '../components/ui/Input'
import { Select } from '../components/ui/Select'
import { Modal } from '../components/ui/Modal'
import { PageShell } from '../components/layout/PageShell'
import type { Employee } from '../types'

const PRIORITY_TONES: Record<string, 'brand' | 'sage' | 'sky' | 'plum' | 'gold' | 'neutral' | 'danger'> = {
  low: 'neutral',
  medium: 'sky',
  high: 'gold',
  urgent: 'danger',
}

const STATUS_TONES: Record<string, 'brand' | 'sage' | 'sky' | 'plum' | 'gold' | 'neutral' | 'danger'> = {
  open: 'neutral',
  'in-progress': 'brand',
  'waiting-for-employee': 'gold',
  resolved: 'sage',
  rejected: 'danger',
}

export function EmployeeQueriesPage() {
  const { queries, searchEmployees, addQuery, updateQueryStatus, assignQuery, addReply } = useEmployeeQueries()

  // State
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [priorityFilter, setPriorityFilter] = useState('all')

  // Modals
  const [isAddOpen, setIsAddOpen] = useState(false)
  const [isViewOpen, setIsViewOpen] = useState(false)
  const [selectedQuery, setSelectedQuery] = useState<EmployeeQuery | null>(null)
  const [isReplyOpen, setIsReplyOpen] = useState(false)
  const [replyMessage, setReplyMessage] = useState('')
  const [isInternalReply, setIsInternalReply] = useState(false)
  const [isAssignOpen, setIsAssignOpen] = useState(false)
  const [assignTo, setAssignTo] = useState('')
  const [isStatusOpen, setIsStatusOpen] = useState(false)
  const [newStatus, setNewStatus] = useState('')

  // Form state
  const [formData, setFormData] = useState<QueryFormData>({
    employeeCode: '',
    subject: '',
    description: '',
    category: 'other',
    priority: 'medium',
  })

  const [employeeSuggestions, setEmployeeSuggestions] = useState<Employee[]>([])
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formErrors, setFormErrors] = useState<Partial<Record<keyof Omit<QueryFormData, 'attachments'>, string>>>({})

  // Filtered queries
  const filteredQueries = useMemo(() => {
    return queries.filter((query) => {
      const matchesSearch = !searchQuery ||
        query.employeeCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
        query.subject.toLowerCase().includes(searchQuery.toLowerCase())
      const matchesStatus = statusFilter === 'all' || query.status === statusFilter
      const matchesCategory = categoryFilter === 'all' || query.category === categoryFilter
      const matchesPriority = priorityFilter === 'all' || query.priority === priorityFilter
      return matchesSearch && matchesStatus && matchesCategory && matchesPriority
    })
  }, [queries, searchQuery, statusFilter, categoryFilter, priorityFilter])

  // Handle employee code change with suggestions
  const handleEmployeeCodeChange = (value: string) => {
    setFormData(prev => ({ ...prev, employeeCode: value }))
    if (value.length >= 2) {
      const suggestions = searchEmployees(value)
      setEmployeeSuggestions(suggestions)
      setShowSuggestions(true)
    } else {
      setShowSuggestions(false)
    }
  }

  // Validate form
  const validateForm = (): boolean => {
    const errors: Partial<Record<keyof Omit<QueryFormData, 'attachments'>, string>> = {}
    if (!formData.employeeCode) errors.employeeCode = 'Employee code is required'
    if (!formData.subject?.trim()) errors.subject = 'Subject is required'
    if (!formData.description?.trim()) errors.description = 'Description is required'
    if (!formData.category) errors.category = 'Category is required'
    if (!formData.priority) errors.priority = 'Priority is required'
    setFormErrors(errors)
    return Object.keys(errors).length === 0
  }

  // Reset form
  const resetForm = () => {
    setFormData({
      employeeCode: '',
      subject: '',
      description: '',
      category: 'other',
      priority: 'medium',
    })
    setFormErrors({})
    setEmployeeSuggestions([])
    setShowSuggestions(false)
  }

  // Handle employee select
  const handleEmployeeSelect = (emp: Employee) => {
    setFormData(prev => ({
      ...prev,
      employeeCode: emp.employeeCode,
    }))
    setShowSuggestions(false)
  }

  // Get priority tone
  const getPriorityTone = (priority: string): 'brand' | 'sage' | 'sky' | 'plum' | 'gold' | 'neutral' | 'danger' => {
    return PRIORITY_TONES[priority] || 'neutral'
  }

  // Get status tone
  const getStatusTone = (status: string): 'brand' | 'sage' | 'sky' | 'plum' | 'gold' | 'neutral' | 'danger' => {
    return STATUS_TONES[status] || 'neutral'
  }

  // Handle add query
  const handleAddQuery = () => {
    if (!validateForm()) return
    setIsSubmitting(true)
    try {
      addQuery(formData)
      setIsAddOpen(false)
      resetForm()
    } catch (error: any) {
      alert(error.message || 'Failed to add query')
    } finally {
      setIsSubmitting(false)
    }
  }

  // Handle add reply
  const handleAddReply = () => {
    if (selectedQuery && replyMessage.trim()) {
      addReply(selectedQuery.id, 'current-user', 'staff', replyMessage, isInternalReply)
      setIsReplyOpen(false)
      setReplyMessage('')
    }
  }

  // Handle assign query
  const handleAssignQuery = () => {
    if (selectedQuery && assignTo.trim()) {
      assignQuery(selectedQuery.id, assignTo)
      setIsAssignOpen(false)
      setAssignTo('')
    }
  }

  // Handle status change
  const handleStatusChange = () => {
    if (selectedQuery && newStatus) {
      updateQueryStatus(selectedQuery.id, newStatus as any, 'current-user')
      setIsStatusOpen(false)
      setNewStatus('')
    }
  }

  // Get sender name for reply display
  const getReplySenderName = (reply: any): string => {
    return reply.senderName || reply.author || 'Staff'
  }

  return (
    <PageShell
      title="Employee Queries"
      description="Manage employee inquiries, complaints, and requests with tracking and follow-ups"
      crumbs={[{ label: 'Employee Support' }, { label: 'Employee Queries' }]}
      icon={<MessageSquare className="h-6 w-6" />}
    >
      <div className="flex flex-col gap-6">
        <div className="flex items-center justify-between">
          <div />
          <Button variant="primary" onClick={() => { resetForm(); setIsAddOpen(true); }}>
            <svg className="h-4 w-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
            New Query
          </Button>
        </div>

        {/* Filters */}
        <Card className="p-4 mb-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted" />
              <Input
                placeholder="Search by employee code, subject..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex gap-2">
              <Select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                options={[
                  { value: 'all', label: 'All Status' },
                  { value: 'open', label: 'Open' },
                  { value: 'in-progress', label: 'In Progress' },
                  { value: 'waiting-for-employee', label: 'Waiting For Employee' },
                  { value: 'resolved', label: 'Resolved' },
                  { value: 'rejected', label: 'Rejected' },
                ]}
                placeholder="All Status"
              />
              <Select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                options={[
                  { value: 'all', label: 'All Categories' },
                  ...QUERY_CATEGORIES.map((c: any) => ({ value: c.value, label: c.label })),
                ]}
                placeholder="All Categories"
              />
              <Select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                options={[
                  { value: 'all', label: 'All Priorities' },
                  ...QUERY_PRIORITIES.map((p: any) => ({ value: p.value, label: p.label })),
                ]}
                placeholder="All Priorities"
              />
            </div>
          </div>
        </Card>

        {/* Queries Table */}
        <div className="overflow-x-auto">
          {filteredQueries.length === 0 ? (
            <div className="p-8 text-center text-muted">
              <MessageSquare className="h-8 w-8 mx-auto mb-2" />
              <p>No queries found</p>
            </div>
          ) : (
            <table className="w-full table-auto border-collapse">
              <thead>
                <tr className="border-b border-line/60 bg-surface/30">
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted">Query #</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted">Employee</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted">Subject</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted">Category</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted">Priority</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted">Status</th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-muted">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredQueries.map((query) => (
                  <tr key={query.id} className="border-b border-line/30 hover:bg-surface/30">
                    <td className="px-4 py-3 font-mono text-sm min-w-0">{query.id}</td>
                    <td className="px-4 py-3 min-w-0">
                      <div className="font-medium">{query.employeeName}</div>
                      <div className="text-xs text-muted">{query.employeeCode}</div>
                    </td>
                    <td className="px-4 py-3 min-w-0">
                      <div className="font-medium">{query.subject}</div>
                      <div className="text-xs text-muted break-words">{query.description}</div>
                    </td>
                    <td className="px-4 py-3 min-w-0">
                      <span className={`text-${getPriorityTone(query.priority)} text-xs font-medium`}>
                        {query.priority}
                      </span>
                    </td>
                    <td className="px-4 py-3 min-w-0">
                      <span className={`text-${getStatusTone(query.status)} text-xs font-medium`}>
                        {query.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center min-w-0">
                      <div className="flex items-center justify-center gap-1">
                        <Button size="icon-sm" variant="ghost" title="View" onClick={() => { setSelectedQuery(query); setIsViewOpen(true); }}>
                          <Eye className="h-4 w-4" />
                        </Button>
                        {query.status === 'open' && (
                          <Button size="icon-sm" variant="soft" title="Assign" onClick={() => { setSelectedQuery(query); setIsAssignOpen(true); }}>
                            <Mail className="h-4 w-4" />
                          </Button>
                        )}
                        {query.status === 'open' && (
                          <Button size="icon-sm" variant="soft" title="Reply" onClick={() => { setSelectedQuery(query); setIsReplyOpen(true); }}>
                            <MessageCircle className="h-4 w-4" />
                          </Button>
                        )}
                        {query.status !== 'resolved' && query.status !== 'rejected' && (
                          <Button size="icon-sm" variant="danger" title="Delete" onClick={() => {/* delete */}}>
                            <XCircle className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Add Query Modal */}
        <Modal open={isAddOpen} onClose={() => setIsAddOpen(false)} title="Add New Query" size="lg">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {/* Employee Selection */}
            <div className="md:col-span-2">
              <label className="text-xs text-muted mb-1 block">Employee *</label>
              <div className="relative">
                <Input
                  placeholder="Search by code, name, or mobile..."
                  value={formData.employeeCode}
                  onChange={(e) => handleEmployeeCodeChange(e.target.value)}
                  onFocus={() => formData.employeeCode.length >= 2 && setEmployeeSuggestions(searchEmployees(formData.employeeCode))}
                  onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                  error={!!formErrors.employeeCode}
                />
                {formErrors.employeeCode && <p className="text-xs text-danger mt-1">{formErrors.employeeCode}</p>}
                {showSuggestions && employeeSuggestions.length > 0 && (
                  <div className="absolute z-10 w-full mt-1 surface-card border border-line rounded-xl shadow-lg max-h-60 overflow-auto">
                    {employeeSuggestions.map((emp) => (
                      <button
                        key={emp.id}
                        onClick={() => handleEmployeeSelect(emp)}
                        className="w-full px-4 py-3 text-left hover:bg-surface/50 border-b border-line/30 last:border-0"
                      >
                        <div className="font-medium">{emp.fullName}</div>
                        <div className="text-xs text-muted">{emp.employeeCode} • {emp.workSite}</div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div>
              <label className="text-xs text-muted mb-1 block">Subject *</label>
              <Input
                placeholder="Query subject..."
                value={formData.subject}
                onChange={(e) => setFormData(prev => ({ ...prev, subject: e.target.value }))}
                error={!!formErrors.subject}
              />
              {formErrors.subject && <p className="text-xs text-danger mt-1">{formErrors.subject}</p>}
            </div>

            <div>
              <label className="text-xs text-muted mb-1 block">Description *</label>
              <textarea
                className="flex h-24 w-full rounded-xl border bg-surface px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand/30"
                placeholder="Describe the query..."
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              />
              {formErrors.description && <p className="text-xs text-danger mt-1">{formErrors.description}</p>}
            </div>

            <div>
              <label className="text-xs text-muted mb-1 block">Category *</label>
              <Select
                value={formData.category}
                onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value as any }))}
                options={[
                  { value: 'other', label: 'Other' },
                  ...QUERY_CATEGORIES.map((c: any) => ({ value: c.value, label: c.label })),
                ]}
                placeholder="Category"
              />
            </div>

            <div>
              <label className="text-xs text-muted mb-1 block">Priority *</label>
              <Select
                value={formData.priority}
                onChange={(e) => setFormData(prev => ({ ...prev, priority: e.target.value as any }))}
                options={[
                  { value: 'low', label: 'Low' },
                  { value: 'medium', label: 'Medium' },
                  { value: 'high', label: 'High' },
                  { value: 'urgent', label: 'Urgent' },
                ]}
                placeholder="Priority"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 mt-6">
            <Button variant="secondary" onClick={() => { resetForm(); setIsAddOpen(false); }}>Cancel</Button>
            <Button variant="primary" onClick={handleAddQuery} isLoading={isSubmitting}>Add Query</Button>
          </div>
        </Modal>

        {/* View Query Modal */}
        <Modal open={isViewOpen} onClose={() => setIsViewOpen(false)} title="Query Details" size="lg">
          {selectedQuery && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <p className="text-xs text-muted">Query #</p>
                  <p className="font-mono font-medium">{selectedQuery.id}</p>
                </div>
                <div>
                  <p className="text-xs text-muted">Employee</p>
                  <p className="font-medium">{selectedQuery.employeeName} ({selectedQuery.employeeCode})</p>
                </div>
                <div>
                  <p className="text-xs text-muted">Subject</p>
                  <p className="font-medium">{selectedQuery.subject}</p>
                </div>
                <div>
                  <p className="text-xs text-muted">Description</p>
                  <p className="text-sm">{selectedQuery.description}</p>
                </div>
                <div>
                  <p className="text-xs text-muted">Category</p>
                  <p>{selectedQuery.category}</p>
                </div>
                <div>
                  <p className="text-xs text-muted">Priority</p>
                  <p>{selectedQuery.priority}</p>
                </div>
                <div>
                  <p className="text-xs text-muted">Status</p>
                  <span className={`text-${getStatusTone(selectedQuery.status)} font-medium text-sm`}>
                    {selectedQuery.status}
                  </span>
                </div>
                <div>
                  <p className="text-xs text-muted">Created</p>
                  <p>{new Date(selectedQuery.createdAt).toLocaleDateString()}</p>
                </div>
                <div>
                  <p className="text-xs text-muted">Assigned To</p>
                  <p>{selectedQuery.assignedTo || 'Unassigned'}</p>
                </div>
              </div>

              <div>
                <p className="text-xs text-muted mb-2">Replies</p>
                <div className="space-y-2">
                  {selectedQuery.replies?.map((reply) => (
                    <div key={reply.id} className="flex items-start gap-3 p-3 bg-surface/50 rounded">
                      <div className="flex-shrink-0">
                        {reply.isInternal ? <AlertTriangle className="h-4 w-4 text-gold" /> : <Mail className="h-4 w-4 text-sky" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-ink">{getReplySenderName(reply)}</p>
                        <p className="text-xs text-muted">{new Date(reply.createdAt).toLocaleDateString()}</p>
                        <p className="text-sm line-clamp-3">{reply.message}</p>
                      </div>
                    </div>
                  ))}
                  {!selectedQuery.replies?.length && <p className="text-xs text-muted">No replies yet</p>}
                </div>
              </div>
            </div>
          )}
          <Button variant="secondary" onClick={() => setIsViewOpen(false)}>Close</Button>
        </Modal>

        {/* Reply Modal */}
        <Modal open={isReplyOpen} onClose={() => setIsReplyOpen(false)} title="Add Reply" size="lg">
          <p className="text-sm text-muted mb-4">Add a reply to this query.</p>
          <textarea
            className="flex h-24 w-full rounded-xl border bg-surface px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand/30"
            placeholder="Your reply..."
            value={replyMessage}
            onChange={(e) => setReplyMessage(e.target.value)}
          />
          <div className="mt-4 flex items-center gap-2">
            <input
              type="checkbox"
              id="internal-reply"
              checked={isInternalReply}
              onChange={(e) => setIsInternalReply(e.target.checked)}
              className="h-4 w-4 rounded border border-line text-brand focus:ring-brand/20"
            />
            <label htmlFor="internal-reply" className="text-sm text-ink">Internal note (staff only)</label>
          </div>
          {isInternalReply && (
            <div className="mt-2">
              <textarea
                className="flex h-16 w-full rounded-xl border bg-surface px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand/30"
                placeholder="Internal note (staff only)..."
                value={replyMessage}
                onChange={(e) => setReplyMessage(e.target.value)}
              />
            </div>
          )}
          <div className="flex justify-end gap-2 mt-6">
            <Button variant="secondary" onClick={() => setIsReplyOpen(false)}>Cancel</Button>
            <Button variant="primary" onClick={handleAddReply}>Send Reply</Button>
          </div>
        </Modal>

        {/* Assign Modal */}
        <Modal open={isAssignOpen} onClose={() => setIsAssignOpen(false)} title="Assign Query" size="lg">
          <p className="text-sm text-muted mb-4">Assign this query to a staff member.</p>
          <Select
            value={assignTo}
            onChange={(e) => setAssignTo(e.target.value)}
          >
            <option value="">Assign to staff member</option>
          </Select>
          <div className="mt-4">
            <p className="text-xs text-muted mb-1">Reason for assignment</p>
            <textarea
              className="flex h-16 w-full rounded-xl border bg-surface px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand/30"
              placeholder="Assignment reason..."
            />
          </div>
          <div className="flex justify-end gap-2 mt-6">
            <Button variant="secondary" onClick={() => setIsAssignOpen(false)}>Cancel</Button>
            <Button variant="primary" onClick={handleAssignQuery}>Assign</Button>
          </div>
        </Modal>

        {/* Status Change Modal */}
        <Modal open={isStatusOpen} onClose={() => setIsStatusOpen(false)} title="Change Query Status" size="lg">
          <p className="text-sm text-muted mb-4">Change the status of this query.</p>
          <Select
            value={newStatus}
            onChange={(e) => setNewStatus(e.target.value)}
            className="mb-4"
          >
            <option value="">Select Status</option>
            <option value="open">Open</option>
            <option value="in-progress">In Progress</option>
            <option value="waiting-for-employee">Waiting For Employee</option>
            <option value="resolved">Resolved</option>
            <option value="rejected">Rejected</option>
          </Select>
          <p className="text-xs text-muted mb-1">Reason for status change</p>
          <textarea
            className="flex h-16 w-full rounded-xl border bg-surface px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand/30"
            placeholder="Status change reason..."
          />
          <div className="flex justify-end gap-2 mt-6">
            <Button variant="secondary" onClick={() => setIsStatusOpen(false)}>Cancel</Button>
            <Button variant="primary" onClick={handleStatusChange}>Update Status</Button>
          </div>
        </Modal>
      </div>
    </PageShell>
  )
}