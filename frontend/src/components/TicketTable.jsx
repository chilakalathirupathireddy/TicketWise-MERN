import { Link } from 'react-router-dom';
import { Badge } from './ui.jsx';
import { fmtDate } from '../utils/format.js';

// Shared by the dashboard ("recent") and the tickets page. `extra` adds an admin column.
export default function TicketTable({ tickets, showCustomer = true, renderAssign }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[720px]">
        <thead className="border-b border-line bg-slate-50/70">
          <tr><th className="th">Ticket</th>{showCustomer && <th className="th">Customer</th>}<th className="th">Category</th><th className="th">Priority</th><th className="th">Status</th><th className="th">{renderAssign ? 'Assigned to' : 'Created'}</th></tr>
        </thead>
        <tbody className="divide-y divide-line">
          {tickets.map((t) => (
            <tr key={t.id} className="hover:bg-slate-50/60">
              <td className="td max-w-xs">
                <Link to={`/tickets/${t.id}`} className="block font-medium text-ink hover:text-accent"><span className="truncate block">{t.subject}</span></Link>
                <span className="text-xs text-muted">{t.ticketId}{t.isDemo && ' · demo'}</span>
              </td>
              {showCustomer && <td className="td text-muted">{t.customer?.name || '-'}</td>}
              <td className="td"><Badge value={t.category} /></td>
              <td className="td"><Badge value={t.priority} /></td>
              <td className="td"><Badge value={t.status} /></td>
              <td className="td text-muted">{renderAssign ? renderAssign(t) : fmtDate(t.createdAt)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
