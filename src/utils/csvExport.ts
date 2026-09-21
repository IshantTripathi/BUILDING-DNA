/**
 * Building DNA — Real CSV Generation & Export Utility
 */

export interface CSVColumn<T> {
  header: string;
  accessor: (row: T) => string | number | boolean | null | undefined;
}

export function exportToCSV<T>(
  filename: string,
  data: T[],
  columns: CSVColumn<T>[]
): void {
  if (!data || data.length === 0) {
    alert('No data available to export.');
    return;
  }

  // 1. Build Header Row
  const headerRow = columns.map(c => escapeCSV(c.header)).join(',');

  // 2. Build Data Rows
  const rows = data.map(row => {
    return columns.map(col => {
      const val = col.accessor(row);
      return escapeCSV(val);
    }).join(',');
  });

  const csvContent = [headerRow, ...rows].join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename.endsWith('.csv') ? filename : `${filename}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function escapeCSV(val: any): string {
  if (val === null || val === undefined) return '""';
  const str = String(val);
  if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes('\r')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return `"${str}"`;
}
