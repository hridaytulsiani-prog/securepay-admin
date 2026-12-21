// Owner-only list of "Book a call" requests from the merchant landing page. Open a request to see what the
// merchant asked for, confirm the final time (this emails them with a calendar file), or mark the call as
// completed / no show / cancelled.
import { useCallback, useEffect, useState } from 'react'
import { api } from '../api/client'
import Modal from '../components/Modal'

const STATUS_FILTERS = [
  { value: '', label: 'All' },
  { value: 'requested', label: 'Requested' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
]

// One colour per status: yellow = requested, blue = confirmed, green = completed, red = cancelled.
const STATUS_PILL_CLASS = {
  requested: 'call-status-requested',
  confirmed: 'call-status-confirmed',
  completed: 'call-status-completed',
  cancelled: 'call-status-cancelled',
}



const SLOT_START = { morning: '10:00', afternoon: '14:00', evening: '17:00' }

// "3:30 PM" from "15:30". Older requests have only a time window, so fall back to its label.
function askedForTime(row) {
  if (!row.preferred_time) return row.preferred_slot_label || '-'
  const [hours, minutes] = row.preferred_time.split(':').map(Number)
  return `${hours % 12 || 12}:${String(minutes).padStart(2, '0')} ${hours >= 12 ? 'PM' : 'AM'} IST`
}

function formatDateTime(value) {
  return value ? new Date(value).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' }) + ' IST' : '-'
}

function formatDay(value) {
  return value ? new Date(`${value}T00:00:00`).toLocaleDateString('en-IN', { dateStyle: 'medium' }) : '-'
}

function CallModal({ row, onClose, onChanged }) {
  const [callAt, setCallAt] = useState(row.preferred_date ? `${row.preferred_date}T${row.preferred_time || SLOT_START[row.preferred_slot] || '10:00'}` : '')
  const [meetLink, setMeetLink] = useState(row.meet_link || '')
  const [emailNote, setEmailNote] = useState('')
  const [internalNote, setInternalNote] = useState(row.internal_note || '')
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')
  const finished = row.call_status === 'completed'

  async function run(label, action, doneText, closeAfter = false) {
    setBusy(label)
    setError('')
    setInfo('')
    try {
      await action()
      onChanged()
      if (closeAfter) {
        // The list refreshes behind the popup, so the new status shows right away.
        onClose()
        return
      }
      setInfo(doneText)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy('')
    }
  }

  const confirmCall = (event) => {
    event.preventDefault()
    run('confirm', () => api.confirmCall(row.id, { call_at: callAt, meet_link: meetLink, note: emailNote }), 'Confirmation email sent to the merchant.', true)
  }
  const setStatus = (value) => run(value, () => api.updateContactMessage(row.id, { call_status: value }), 'Status updated.', true)
  const saveNote = () => run('note', () => api.updateContactMessage(row.id, { internal_note: internalNote }), 'Note saved.')

  return (
    <Modal title="Call request" onClose={onClose} width={640}>
      <div className="contact-modal">
        <div className="contact-modal-identity call-modal-identity">
          <div className="contact-modal-person">
            <span>{row.business_name}</span>
            <strong>{row.name}</strong>
            <span className="call-modal-email">{row.email}</span>
          </div>
          <span className={`status-pill contact-modal-status-pill ${STATUS_PILL_CLASS[row.call_status] || ''}`}>{row.call_status_label}</span>
        </div>

        <div className="contact-modal-info-grid">
          <div><span>Phone</span><strong>{row.phone}</strong></div>
          <div><span>Asked for</span><strong>{formatDay(row.preferred_date)} · {askedForTime(row)}</strong></div>
          <div><span>Requested on</span><strong>{formatDateTime(row.created_at)}</strong></div>
          {row.call_at && <div><span>Confirmed for</span><strong>{formatDateTime(row.call_at)}</strong></div>}
        </div>

        {row.message ? (
          <div className="contact-modal-message">
            <div className="contact-modal-message-heading"><span>What they want to discuss</span></div>
            <p className="contact-modal-text">{row.message}</p>
          </div>
        ) : null}

        {error && <div className="error-banner call-modal-banner">{error}</div>}
        {info && <div className="contact-modal-notice">{info}</div>}

        {!finished && (
          <form className="contact-modal-message" onSubmit={confirmCall}>
            <div className="contact-modal-message-heading"><span>{row.call_status === 'confirmed' ? 'Change the time and re-send' : 'Confirm the call'}</span></div>
            <div className="call-modal-fields">
              <label>Call date and time (IST)
                <input type="datetime-local" required value={callAt} onChange={(event) => setCallAt(event.target.value)} />
              </label>
              <label>Meeting link, or how you will reach them
                <input type="text" maxLength={300} value={meetLink} onChange={(event) => setMeetLink(event.target.value)} placeholder="https://meet.google.com/..." />
              </label>
              <label>Extra line for the email (optional)
                <input type="text" maxLength={1000} value={emailNote} onChange={(event) => setEmailNote(event.target.value)} />
              </label>
              <div>
                <button type="submit" className="contact-reply-btn" disabled={Boolean(busy)}>
                  {busy === 'confirm' ? 'Sending...' : row.call_status === 'confirmed' ? 'Re-send confirmation' : 'Confirm and email merchant'}
                </button>
              </div>
            </div>
          </form>
        )}

        <div className="contact-modal-message">
          <div className="contact-modal-message-heading"><span>Internal note</span><small>Only you see this</small></div>
          <div className="call-modal-fields">
            <textarea rows={3} maxLength={2000} value={internalNote} onChange={(event) => setInternalNote(event.target.value)} />
            <div>
              <button type="button" className="contact-reply-btn" disabled={Boolean(busy)} onClick={saveNote}>{busy === 'note' ? 'Saving...' : 'Save note'}</button>
            </div>
          </div>
        </div>

        {['requested', 'confirmed'].includes(row.call_status) && (
          <div className="contact-modal-footer call-modal-actions">
            {row.call_status === 'confirmed' && (
              <button type="button" className="contact-reply-btn" disabled={Boolean(busy)} onClick={() => setStatus('completed')}>
                {busy === 'completed' ? 'Saving...' : 'Mark completed'}
              </button>
            )}
            <button type="button" className="contact-reply-btn" disabled={Boolean(busy)} onClick={() => setStatus('cancelled')}>
              {busy === 'cancelled' ? 'Saving...' : 'Cancel request'}
            </button>
          </div>
        )}
      </div>
    </Modal>
  )
}

export default function CallRequestsPage() {
  const [rows, setRows] = useState([])
  const [counts, setCounts] = useState({})
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [q, setQ] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [selectedId, setSelectedId] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  const load = useCallback(() => {
    setLoading(true)
    api
      .contactMessages({ page, limit: 25, q, status: statusFilter, source: 'merchant', kind: 'call' })
      .then((data) => {
        setRows(data.results || [])
        setCounts(data.counts || {})
        setTotalPages(data.total_pages || 1)
        setError('')
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [page, q, statusFilter])

  useEffect(() => { load() }, [load])

  const selectedRow = rows.find((row) => row.id === selectedId) || null
  const pageNumbers = Array.from({ length: totalPages }, (_, index) => index + 1)

  return (
    <div className="audit-page">
      <div className="panel-card audit-surface">
        <div className="section-title audit-section-title">
          <div className="section-title-left">Call requests</div>
        </div>
        <p className="contact-intro">
          Merchants who asked for a call from the "Book a call" button on the merchant site.
          {counts.requested ? ` ${counts.requested} waiting to be confirmed.` : ''} Open a request to confirm the time, which emails the merchant.
        </p>

        <form className="toolbar audit-toolbar" onSubmit={(event) => { event.preventDefault(); setPage(1); setQ(event.target.elements.search.value) }}>
          <div className="toolbar-field">
            <label htmlFor="call-search">Search:</label>
            <input id="call-search" name="search" placeholder="name, business, email or phone" defaultValue={q} />
          </div>
          <div className="toolbar-field">
            <label htmlFor="call-status">Status:</label>
            <select id="call-status" value={statusFilter} onChange={(event) => { setPage(1); setStatusFilter(event.target.value) }}>
              {STATUS_FILTERS.map((item) => <option key={item.value || 'all'} value={item.value}>{item.label}</option>)}
            </select>
          </div>
          <button type="submit">Search</button>
          <button type="button" onClick={load}>Refresh</button>
        </form>

        {error && <div className="error-banner">{error}</div>}

        <div className="table-wrap audit-table-wrap">
          <table className="audit-table">
            <thead>
              <tr>
                <th>Requested</th>
                <th>Store</th>
                <th>Merchant</th>
                <th>Phone</th>
                <th>Asked for</th>
                <th>Call time</th>
                <th>Status</th>
                <th>Details</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={8} className="empty-row">Loading...</td></tr>
              ) : rows.length === 0 ? (
                <tr><td colSpan={8} className="empty-row">No call requests yet.</td></tr>
              ) : (
                rows.map((row) => (
                  <tr key={row.id} className={row.call_status === 'requested' ? 'contact-row-new' : ''}>
                    <td style={{ whiteSpace: 'nowrap' }}><span className="cell-muted">{formatDateTime(row.created_at)}</span></td>
                    <td><span className="cell-strong">{row.business_name}</span></td>
                    <td>{row.name}</td>
                    <td>{row.phone}</td>
                    <td style={{ whiteSpace: 'nowrap' }}>{formatDay(row.preferred_date)} · {askedForTime(row)}</td>
                    <td style={{ whiteSpace: 'nowrap' }}>{row.call_at ? formatDateTime(row.call_at) : <span className="cell-muted">-</span>}</td>
                    <td><span className={`status-pill ${STATUS_PILL_CLASS[row.call_status] || ''}`}>{row.call_status_label}</span></td>
                    <td><button type="button" className="table-action-link" onClick={() => setSelectedId(row.id)}>Open</button></td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="contact-pagination">
          <button type="button" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Prev</button>
          {pageNumbers.map((n) => (
            <button key={n} type="button" className={n === page ? 'is-active' : ''} onClick={() => setPage(n)}>{n}</button>
          ))}
          <button type="button" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>Next</button>
        </div>
      </div>
      {selectedRow && <CallModal key={selectedRow.id} row={selectedRow} onClose={() => setSelectedId(null)} onChanged={load} />}
    </div>
  )
}
