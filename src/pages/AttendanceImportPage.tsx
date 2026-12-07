import { useRef, useState } from 'react'
import { CalendarDays, Upload, AlertCircle } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAttendanceImport } from '../hooks/useAttendanceImport'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { PageShell } from '../components/layout/PageShell'

// CSV parsing helper
const parseCSV = (content: string): { employeeCode: string; date: string; status: string }[] => {
  const lines = content.trim().split('\n')
  if (lines.length < 2) return []

  const headers = lines[0].toLowerCase().split(',').map((h) => h.trim().replace(/['"]/g, ''))

  return lines.slice(1).map((line) => {
    // Simple CSV parsing - handle quoted values
    const values: string[] = []
    let current = ''
    let inQuotes = false

    for (let i = 0; i < line.length; i++) {
      const char = line[i]
      if (char === '"') {
        inQuotes = !inQuotes
      } else if (char === ',' && !inQuotes) {
        values.push(current.trim())
        current = ''
      } else {
        current += char
      }
    }
    values.push(current.trim())

    const record: Record<string, string> = {}
    headers.forEach((header, i) => {
      record[header] = values[i]?.replace(/['"]/g, '')?.trim() || ''
    })

    return {
      employeeCode: record['employee code'] || record['employeecode'] || '',
      date: record['date'] || '',
      status: record['status'] || '',
    }
  })
}

export function AttendanceImportPage() {
  const navigate = useNavigate()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const { importedRows, isProcessing, processImport, saveAttendance, setImportedRows } = useAttendanceImport()

  // File upload state
  const [fileContent, setFileContent] = useState('')
  const [fileName, setFileName] = useState('')
  const [showPreview, setShowPreview] = useState(false)

  // Import validation
  const validRows = importedRows.filter((r) => r.isValid)
  const invalidRows = importedRows.filter((r) => !r.isValid)
  const totalRows = importedRows.length

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    setFileName(file.name)
    const reader = new FileReader()
    reader.onload = () => {
      const content = reader.result as string
      setFileContent(content)
      setShowPreview(true)
    }
    reader.readAsText(file)
  }

  const handleImport = async () => {
    const rows = parseCSV(fileContent)
    await processImport(rows)
    setShowPreview(false)
  }

  const handleSaveAttendance = () => {
    saveAttendance()
    navigate('/hr/attendance')
  }

  const handleReset = () => {
    setImportedRows([])
    setFileContent('')
    setFileName('')
    setShowPreview(false)
  }

  return (
    <PageShell
      title="Attendance Import"
      description="Import attendance from company Excel/CSV files. Records are validated and grouped by employee code."
      crumbs={[{ label: 'HR & Wages' }, { label: 'Attendance' }, { label: 'Import' }]}
      icon={<CalendarDays className="h-6 w-6" />}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-display text-lg font-semibold text-ink">Import Attendance</h2>
        <Button variant="secondary" onClick={() => navigate('/hr/attendance')}>
          Back to Attendance
        </Button>
      </div>

      {/* Upload Section */}
      <Card className="p-4 mb-4">
        <div className="border-2 border-dashed border-line/60 rounded-xl p-6 text-center mb-4">
          <Upload className="h-8 w-8 text-muted mx-auto mb-2" />
          <p className="font-medium text-ink mb-1">Upload attendance file</p>
          <p className="text-xs text-muted mb-3">
            Supported formats: CSV, Excel (.xlsx, .xls)<br />
            Required columns: Employee Code | Date (YYYY-MM-DD) | Status (present/absent/leave/etc)
          </p>

          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,.xlsx,.xls"
            onChange={handleFileUpload}
            className="hidden"
            id="attendance-file-upload"
          />
          <Button type="button" variant="primary" onClick={() => fileInputRef.current?.click()}>
            <Upload className="h-4 w-4 mr-2" /> Choose File
          </Button>
        </div>

        {/* Preview Section */}
        {showPreview && fileContent && (
          <div className="mb-4">
            <h3 className="font-medium text-sm text-ink mb-2">Preview ({fileName})</h3>
            <pre className="bg-surface rounded p-3 text-xs overflow-x-auto max-h-40">
              {fileContent.split('\n').slice(0, 10).join('\n')}
            </pre>
            {fileContent.split('\n').length > 10 && (
              <p className="text-xs text-muted mt-1">...and {fileContent.split('\n').length - 10} more rows</p>
            )}
          </div>
        )}

        {/* Action Buttons */}
        {showPreview && (
          <div className="flex gap-2 justify-end">
            <Button variant="secondary" onClick={() => setShowPreview(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={handleImport}
              disabled={isProcessing}
            >
              {isProcessing ? 'Processing...' : 'Import Attendees'}
            </Button>
          </div>
        )}
      </Card>

      {/* Import Results */}
      {totalRows > 0 && (
        <Card className="p-4 mb-4">
          <div className="flex items-center gap-3 mb-3">
            <AlertCircle className="h-5 w-5 text-brand" />
            <div>
              <p className="font-medium text-ink">Import Summary</p>
              <p className="text-sm text-muted">
                {validRows.length} valid · {invalidRows.length} rejected
              </p>
            </div>
          </div>

          {/* Validation Errors */}
          {invalidRows.length > 0 && (
            <div className="mb-3">
              <h4 className="text-xs font-medium text-ink mb-2">Validation Errors (showing first 5)</h4>
              <div className="max-h-40 overflow-y-auto">
                {invalidRows.slice(0, 5).map((row, i) => (
                  <div key={i} className="text-xs p-2 bg-danger/5 rounded border border-danger/20 mb-1">
                    <span className="text-danger font-medium">Row {row.sourceRecordIndex + 1}:</span> {row.error}
                  </div>
                ))}
                {invalidRows.length > 5 && (
                  <p className="text-xs text-muted">+ {invalidRows.length - 5} more errors</p>
                )}
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-2 justify-end">
            <Button variant="secondary" onClick={handleReset}>
              Reset
            </Button>
            <Button variant="primary" onClick={handleSaveAttendance}>
              Save to Database
            </Button>
          </div>
        </Card>
      )}

      {/* Company-provided Attendance Notice */}
      <Card className="p-4 border-l-4 border-amber-500 bg-amber-50">
        <div className="flex items-start gap-3">
          <AlertCircle className="h-5 w-5 text-amber-600 mt-0.5" />
          <div>
            <h3 className="font-medium text-ink text-sm mb-1">Important Notice</h3>
            <p className="text-xs text-muted">
              Attendance provided by companies is marked as <strong>company-provided</strong> and is <strong>read-only</strong>.
              Supervisors cannot modify these records. Manual attendance records are kept separate and clearly identified.
            </p>
          </div>
        </div>
      </Card>
    </PageShell>
  )
}