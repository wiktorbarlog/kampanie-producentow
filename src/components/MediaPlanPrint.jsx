import { createPortal } from 'react-dom'
import { APP_NAME, LOGO_SRC } from '@/config/variant'

function Table({ head, rows, empty }) {
  if (!rows.length) return <p style={{ color: '#666' }}>{empty}</p>
  return (
    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 10 }}>
      <thead>
        <tr>{head.map((h) => <th key={h} style={{ textAlign: 'left', padding: '5px 6px', background: '#eee', fontWeight: 600 }}>{h}</th>)}</tr>
      </thead>
      <tbody>
        {rows.map((r, i) => (
          <tr key={i} style={{ breakInside: 'avoid' }}>
            {r.map((v, j) => <td key={j} style={{ padding: '5px 6px', borderBottom: '1px solid #ddd', verticalAlign: 'top' }}>{v}</td>)}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

const h2 = { fontSize: 13, fontWeight: 600, margin: '18px 0 6px' }

/** Dokument media planu do „Zapisz jako PDF” (widoczny tylko na wydruku). Kolory na sztywno: wydruk zawsze jasny. */
export function MediaPlanPrint({ doc }) {
  return createPortal(
    <div style={{ fontFamily: 'Geist, system-ui, sans-serif', fontSize: 11, lineHeight: 1.45 }}>
      <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #ddd', paddingBottom: 10, marginBottom: 14 }}>
        <img src={LOGO_SRC} alt={APP_NAME} style={{ height: 28, width: 'auto' }} />
        <span style={{ fontSize: 10, color: '#666' }}>Media plan · {doc.producer}</span>
      </header>
      <h1 style={{ fontSize: 20, fontWeight: 600, margin: '2px 0 4px' }}>{doc.title}</h1>
      {doc.sections.map((s) => (
        <section key={s.title} style={{ breakInside: 'avoid' }}>
          <h2 style={h2}>{s.title}</h2>
          <dl style={{ display: 'grid', gridTemplateColumns: '150px 1fr', gap: '3px 12px', margin: 0 }}>
            {s.rows.map(([k, v]) => [
              <dt key={`${k}-k`} style={{ color: '#666' }}>{k}</dt>,
              <dd key={`${k}-v`} style={{ margin: 0 }}>{v}</dd>,
            ])}
          </dl>
        </section>
      ))}
      <h2 style={h2}>Działania ({doc.actions.rows.length})</h2>
      <Table {...doc.actions} empty="Brak działań." />
      <h2 style={h2}>Formaty na stronie</h2>
      <Table {...doc.placements} empty="Brak rezerwacji." />
      {doc.usage.length > 0 && (
        <>
          <h2 style={h2}>Sell-out</h2>
          {doc.usage.map(([k, v]) => <p key={k} style={{ margin: 0 }}>{k}: {v}</p>)}
        </>
      )}
    </div>,
    document.getElementById('print-root'),
  )
}
