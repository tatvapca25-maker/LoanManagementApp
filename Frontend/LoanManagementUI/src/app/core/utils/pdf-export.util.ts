import { jsPDF } from 'jspdf';
import autoTable, { UserOptions } from 'jspdf-autotable';

export interface PdfExportOptions {
  title: string;
  filename: string;
  head: string[][];
  body: any[][];
  columnStyles?: { [key: string]: any };
  headStyles?: any;
  didParseCell?: (data: any) => void;
  lang?: string; // Add language support
}

export class PdfExport {
  public static async exportTable(options: PdfExportOptions): Promise<void> {
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    });

    let workingFontName = 'helvetica';
    const isHindi = options.lang === 'hi';

    // Load necessary fonts based on language
    try {
      if (isHindi) {
        // Load Mukta font which supports both Hindi (Devanagari) and English (Latin)
        const hindiRes = await fetch('https://fonts.gstatic.com/s/mukta/v13/pxiByp8kv8JHgFVrELfFng.ttf');
        if (hindiRes.ok) {
          const hindiBuffer = await hindiRes.arrayBuffer();
          const hindiBase64 = this.arrayBufferToBase64(hindiBuffer);
          doc.addFileToVFS('Mukta.ttf', hindiBase64);
          doc.addFont('Mukta.ttf', 'Mukta', 'normal');
          workingFontName = 'Mukta';
        }
      } else {
        // Load Roboto for English support
        const robotoRes = await fetch('https://fonts.gstatic.com/s/roboto/v30/KFOmCnqEu92Fr1Mu4mxK.ttf');
        if (robotoRes.ok) {
          const robotoBuffer = await robotoRes.arrayBuffer();
          const robotoBase64 = this.arrayBufferToBase64(robotoBuffer);
          doc.addFileToVFS('Roboto-Regular.ttf', robotoBase64);
          doc.addFont('Roboto-Regular.ttf', 'Roboto', 'normal');
          workingFontName = 'Roboto';
        }
      }

      doc.setFont(workingFontName);
    } catch (err) {
      console.warn('Failed to load custom font, falling back to standard fonts', err);
      workingFontName = 'helvetica';
    }


    // Header
    doc.setFontSize(18);
    doc.setTextColor(78, 115, 223); // Standard primary color
    doc.setFont(workingFontName);
    doc.text(options.title, 14, 20);

    // Table
    const tableOptions: UserOptions = {
      startY: 28,
      head: options.head,
      body: options.body,
      theme: 'grid',
      styles: { 
        font: workingFontName,
        fontSize: 8,
        cellPadding: 3
      },
      headStyles: { 
        fillColor: [78, 115, 223], 
        textColor: [255, 255, 255], 
        fontSize: 9,
        font: workingFontName,
        ...options.headStyles
      },
      columnStyles: options.columnStyles,
      didParseCell: options.didParseCell
    };

    autoTable(doc, tableOptions);

    // Footer with page numbers and generation timestamp
    const pageCount = (doc as any).internal.getNumberOfPages();
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const timestamp = `Generated on: ${new Date().toLocaleString()}`;

    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.setTextColor(150);
      doc.setFont(workingFontName);
      
      // Page Number
      doc.text(`Page ${i} of ${pageCount}`, pageWidth / 2, pageHeight - 10, { align: 'center' });

      // Timestamp in bottom-right
      doc.text(timestamp, pageWidth - 14, pageHeight - 10, { align: 'right' });
    }

    doc.save(`${options.filename}_${new Date().getTime()}.pdf`);
  }

  private static arrayBufferToBase64(buffer: ArrayBuffer): string {
    const bytes = new Uint8Array(buffer);
    let binary = '';
    for (let i = 0; i < bytes.byteLength; i++) {
        binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  }
}
