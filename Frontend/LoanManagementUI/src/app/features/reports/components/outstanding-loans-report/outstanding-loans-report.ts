import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OutstandingLoanItem } from '@models/report.model';

import { TranslocoModule } from '@ngneat/transloco';

@Component({
  selector: 'app-outstanding-loans-report',
  standalone: true,
  imports: [CommonModule, TranslocoModule],
  templateUrl: './outstanding-loans-report.html',
  styles: [`
    .table-responsive {
      max-height: calc(100vh - 420px);
      overflow-y: auto;
      overflow-x: auto;
      -webkit-overflow-scrolling: touch;
    }
    .table thead th { 
      position: sticky;
      top: 0;
      background-color: #f8f9fc !important;
      z-index: 10;
      font-size: 0.75rem; 
      text-transform: uppercase; 
      letter-spacing: 0.05rem; 
      white-space: nowrap;
      box-shadow: inset 0 -2px 0 #e3e6f0;
    }
    .table td { font-size: 0.85rem; vertical-align: middle; white-space: nowrap; }
    .table tfoot td { 
      position: sticky;
      bottom: 0;
      z-index: 10;
      font-size: 0.85rem; 
      font-weight: 700; 
      background-color: #f8f9fc; 
      box-shadow: inset 0 2px 0 #e3e6f0;
    }
    .badge-info { background-color: #36b9cc; }
    .opacity-25 { opacity: 0.25; }
    .loading { position: relative; }

    /* Mobile Adjustments */
    @media (max-width: 768px) {
      .table-responsive { max-height: calc(100vh - 520px); }
    }
  `]
})
export class OutstandingLoansReportComponent {
  @Input() data: OutstandingLoanItem[] = [];
  @Input() loading = false;
  @Input() columns: any[] = [];
  @Input() totalOutstanding = 0;
  @Input() totalPrincipalPaid = 0;
  @Input() totalInterestPaid = 0;
  @Input() totalLoans = 0;

  isColumnVisible(columnId: string): boolean {
    const col = this.columns.find(c => c.id === columnId);
    return col ? col.visible : true;
  }
}
