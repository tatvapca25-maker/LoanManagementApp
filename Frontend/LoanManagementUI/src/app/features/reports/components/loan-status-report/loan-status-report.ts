import { Component, Input, ChangeDetectionStrategy, ChangeDetectorRef, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LoanStatusReportResponse } from '@models/report.model';

import { TranslocoModule } from '@ngneat/transloco';

@Component({
  selector: 'app-loan-status-report',
  standalone: true,
  imports: [CommonModule, TranslocoModule],
  template: `
    <div class="table-responsive">
      <table class="table table-hover table-sm compact-table mb-0" *ngIf="data.length > 0">
        <thead class="bg-light">
          <tr>
            <th *ngFor="let col of visibleColumns" [ngClass]="{'text-right': col.id === 'principalAmount', 'text-center': col.id === 'startDate' || col.id === 'status'}">
              {{ col.label | transloco }}
            </th>
          </tr>
        </thead>
        <tbody>
          <tr *ngFor="let row of data; trackBy: trackByLoanId">
            <td *ngFor="let col of visibleColumns" [ngClass]="{'text-right font-weight-bold': col.id === 'principalAmount', 'text-center': col.id === 'startDate' || col.id === 'status'}">
              
              <ng-container [ngSwitch]="col.id">
                <span *ngSwitchCase="'accountNumber'" class="font-weight-bold text-primary">{{ row.accountNumber }}</span>
                
                <span *ngSwitchCase="'principalAmount'">₹{{ row.principalAmount | number:'1.2-2' }}</span>
                
                <span *ngSwitchCase="'startDate'">{{ row.startDate | date:'mediumDate' }}</span>
                
                <span *ngSwitchCase="'status'">
                  <span class="badge" [ngClass]="getStatusBadgeClass(row.status)">
                    {{ (row.status === '1' || row.status === 'Active' ? 'ACTIVE' : 'CLOSED') | transloco }}
                  </span>
                </span>
                
                <span *ngSwitchDefault>{{ getCellValue(row, col.id) }}</span>
              </ng-container>

            </td>
          </tr>
        </tbody>
      </table>
      
      <div class="empty-state p-5 text-center" *ngIf="data.length === 0 && !loading">
        <div class="mb-3">
          <i class="fas fa-folder-open fa-3x text-light"></i>
        </div>
        <h5 class="text-muted">{{ 'NO_DATA' | transloco }}</h5>
        <p class="small text-muted">{{ 'SEARCH_BY_NAME_EMAIL' | transloco }}</p>
      </div>
    </div>
  `,
  styles: [`
    .table-responsive {
      max-height: calc(100vh - 420px);
      overflow-y: auto;
      overflow-x: auto;
      -webkit-overflow-scrolling: touch;
    }
    .compact-table { font-size: 0.85rem; border-collapse: separate; border-spacing: 0; }
    .compact-table thead th { 
      position: sticky;
      top: 0;
      background-color: #f8f9fc !important;
      z-index: 10;
      font-weight: 700; 
      color: #4e73df; 
      text-transform: uppercase; 
      font-size: 0.7rem; 
      letter-spacing: 0.5px;
      padding: 0.75rem 0.5rem !important;
      border-top: none;
      box-shadow: inset 0 -2px 0 #e3e6f0;
      white-space: nowrap;
    }
    .compact-table td { 
      padding: 0.6rem 0.5rem !important; 
      vertical-align: middle; 
      border-color: #f8f9fc;
      white-space: nowrap;
    }
    .badge { border-radius: 50rem; font-size: 0.65rem; padding: 0.25em 0.6em; }
    .text-primary { color: #4e73df !important; }

    /* Mobile Adjustments */
    @media (max-width: 768px) {
      .table-responsive { max-height: calc(100vh - 520px); }
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class LoanStatusReportComponent {
  @Input() data: LoanStatusReportResponse[] = [];
  @Input() loading = false;
  @Input() columns: any[] = [];
  
  constructor(private cdr: ChangeDetectorRef) {}
  
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['data'] || changes['loading'] || changes['columns']) {
      this.cdr.detectChanges();
    }
  }

  get visibleColumns() {
    return this.columns.filter(c => c.visible);
  }

  getCellValue(row: any, colId: string): any {
    return row[colId];
  }

  trackByLoanId(index: number, item: LoanStatusReportResponse): string {
    return item.loanId;
  }

  getStatusBadgeClass(status: string): string {
    if (!status) return 'badge-info';
    const s = status.toLowerCase();
    if (s === 'active' || s === '1') return 'badge-success';
    if (s === 'closed' || s === '2') return 'badge-secondary';
    return 'badge-info';
  }
}

