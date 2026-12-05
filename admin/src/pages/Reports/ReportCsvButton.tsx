import { useState } from 'react';
import { Download } from 'lucide-react';
import api from '../../config/api';

type Report = 'sales' | 'employee-financial' | 'void-refund';

export function ReportCsvButton({ report, filters }: { report: Report; filters: Record<string, unknown> }) {
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState(false);

  async function download() {
    setDownloading(true);
    setError(false);
    try {
      const { data } = await api.post<Blob>('/reports/export', { reportType: report }, { params: filters, responseType: 'blob' });
      const url = URL.createObjectURL(data);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${report}.csv`;
      document.body.append(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      setError(true);
    } finally {
      setDownloading(false);
    }
  }

  return <span className="flex flex-col items-end gap-1">
    <button type="button" disabled={downloading} onClick={() => void download()} className="flex items-center gap-2 rounded bg-white/10 px-3 py-1 text-sm text-white hover:bg-white/20 disabled:opacity-50">
      <Download size={14} /> {downloading ? 'Preparing CSV…' : 'Export CSV'}
    </button>
    {error && <span role="alert" className="text-xs text-red-300">Could not export. Check the selected branch and dates.</span>}
  </span>;
}
