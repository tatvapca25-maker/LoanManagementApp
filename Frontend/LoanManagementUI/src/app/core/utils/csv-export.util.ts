export interface CsvExportOptions {
  filename: string;
  headers: string[];
  rows: any[][];
  title?: string;
  filters?: string[];
}

export class CsvExport {
  public static exportTable(options: CsvExportOptions): void {
    const csvRows: string[] = [];

    // Title and Metadata
    if (options.title) {
      csvRows.push(`Report: ${options.title}`);
    }
    csvRows.push(`Generated: ${new Date().toLocaleString()}`);
    
    if (options.filters && options.filters.length > 0) {
      csvRows.push(`Filters: ${options.filters.join(' | ')}`);
    }
    
    csvRows.push(''); // Empty line before data

    // Header
    csvRows.push(options.headers.join(','));

    // Data - Ensure values containing commas are quoted
    options.rows.forEach(row => {
      const formattedRow = row.map(val => {
        const stringVal = val === null || val === undefined ? '' : String(val);
        // If value has comma, newline or quotes, wrap in quotes and escape internal quotes
        if (stringVal.includes(',') || stringVal.includes('\n') || stringVal.includes('"')) {
          return `"${stringVal.replace(/"/g, '""')}"`;
        }
        return stringVal;
      });
      csvRows.push(formattedRow.join(','));
    });

    const csvContent = csvRows.join('\n');
    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8' });
    
    // Create a link and trigger download
    const link = document.createElement('a');
    const url = window.URL.createObjectURL(blob);
    
    link.href = url;
    link.download = `${options.filename}_${new Date().getTime()}.csv`;
    document.body.appendChild(link);
    link.click();
    
    // Clean up
    setTimeout(() => {
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    }, 0);
  }
}
