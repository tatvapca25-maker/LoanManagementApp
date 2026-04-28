import { Component, Input, ChangeDetectionStrategy, ChangeDetectorRef, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CustomerListReportResponse } from '@models/report.model';

@Component({
  selector: 'app-customer-list-report',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="table-responsive">
      <table class="table table-hover table-sm compact-table mb-0" *ngIf="data.length > 0">
        <thead class="bg-light">
          <tr>
            <th *ngFor="let col of visibleColumns" [ngClass]="{'text-center': col.id === 'activeLoans' || col.id === 'status' || col.id === 'createdAt'}">
              {{ col.label }}
            </th>
          </tr>
        </thead>
        <tbody>
          <tr *ngFor="let row of data; trackBy: trackByCustomerId">
            <td *ngFor="let col of visibleColumns" [ngClass]="{'text-center': col.id === 'activeLoans' || col.id === 'status' || col.id === 'createdAt'}">
              
              <ng-container [ngSwitch]="col.id">
                <span *ngSwitchCase="'fullName'">{{ row.fullName }}</span>
                
                <span *ngSwitchCase="'mobile'">{{ row.mobile }}</span>
                
                <span *ngSwitchCase="'city'">{{ row.city || '-' }}</span>
                
                <span *ngSwitchCase="'address'" class="text-truncate d-inline-block" style="max-width: 200px;" title="{{ row.address }}">
                  {{ row.address || '-' }}
                </span>
                
                <span *ngSwitchCase="'activeLoans'">
                  <span class="badge badge-info px-2 py-1" *ngIf="row.activeLoans > 0">
                    {{ row.activeLoans }}
                  </span>
                  <span *ngIf="row.activeLoans === 0" class="text-muted small">0</span>
                </span>
                
                <span *ngSwitchCase="'status'">
                  <span class="badge" [ngClass]="row.isActive ? 'badge-success' : 'badge-danger'">
                    {{ row.isActive ? 'Active' : 'Inactive' }}
                  </span>
                </span>
                
                <span *ngSwitchCase="'createdAt'">
                  {{ row.createdAt | date:'mediumDate' }}
                </span>
                
                <span *ngSwitchDefault>{{ getCellValue(row, col.id) }}</span>
              </ng-container>

            </td>
          </tr>
        </tbody>
      </table>
      
      <div class="empty-state p-5 text-center" *ngIf="data.length === 0 && !loading">
        <div class="mb-3">
          <i class="fas fa-users-slash fa-3x text-light"></i>
        </div>
        <h5 class="text-muted">No records found</h5>
        <p class="small text-muted">Adjust your filters and try again.</p>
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
    .text-truncate { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; vertical-align: middle; }
    .badge { border-radius: 50rem; font-size: 0.65rem; padding: 0.25em 0.6em; }
    .badge-info { background-color: #36b9cc; color: #fff; }
    .text-primary { color: #4e73df !important; }

    /* Mobile Adjustments */
    @media (max-width: 768px) {
      .table-responsive { max-height: calc(100vh - 520px); }
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CustomerListReportComponent {
  @Input() data: CustomerListReportResponse[] = [];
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

  trackByCustomerId(index: number, item: CustomerListReportResponse): string {
    return item.customerId;
  }
}

