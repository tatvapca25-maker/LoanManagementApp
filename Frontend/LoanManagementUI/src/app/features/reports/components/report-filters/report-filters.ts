import { Component, Input, Output, EventEmitter, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormGroup } from '@angular/forms';

import { TranslocoModule } from '@ngneat/transloco';

@Component({
  selector: 'app-report-filters',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, TranslocoModule],
  template: `
    <section class="filters-container">
      <form [formGroup]="parentForm" (ngSubmit)="onGenerate()" class="filters-row">
        <!-- Date Filters (Common) -->
        <div class="filter-item">
          <label [class.text-danger]="parentForm.get('fromDate')?.invalid && parentForm.get('fromDate')?.touched">{{ 'FROM' | transloco }}</label>
          <input type="date" formControlName="fromDate" class="form-control form-control-sm shadow-none" 
                 [class.is-invalid]="parentForm.get('fromDate')?.invalid && parentForm.get('fromDate')?.touched"
                 [max]="today">
        </div>

        <div class="filter-item">
          <label [class.text-danger]="parentForm.get('toDate')?.invalid && parentForm.get('toDate')?.touched">{{ 'TO' | transloco }}</label>
          <input type="date" formControlName="toDate" class="form-control form-control-sm shadow-none"
                 [class.is-invalid]="parentForm.get('toDate')?.invalid && parentForm.get('toDate')?.touched"
                 [max]="today">
        </div>

        <!-- Dynamic Filter (Report Specific) -->
        <div class="filter-item" *ngIf="reportType === 'LoanStatus' || reportType === 'OutstandingLoans'">
          <label>{{ 'STATUS' | transloco }}</label>
          <div class="custom-dropdown" (click)="toggleStatus($event)">
            <div class="dropdown-trigger">
              {{ getStatusLabel() | transloco }}
              <i class="fas fa-chevron-down small opacity-50"></i>
            </div>
            <div class="dropdown-list animate__animated animate__fadeIn" *ngIf="isOpenStatus">
              <div class="dropdown-option" (click)="selectStatus('')">{{ 'ALL_STATUSES' | transloco }}</div>
              <div class="dropdown-option" (click)="selectStatus('1')">{{ 'ACTIVE' | transloco }}</div>
              <div class="dropdown-option" (click)="selectStatus('2')">{{ 'CLOSED' | transloco }}</div>
            </div>
          </div>
        </div>
        
        <div class="filter-item search-item" *ngIf="reportType === 'CustomerList'">
          <label>{{ 'SEARCH' | transloco }}</label>
          <div class="search-box">
            <i class="fas fa-search"></i>
            <input type="text" formControlName="searchText" class="form-control form-control-sm shadow-none" [placeholder]="'SEARCH_CUSTOMER_RECORDS' | transloco">
          </div>
        </div>

        <!-- User Dropdown (Daily Collection) -->
        <div class="filter-item" *ngIf="reportType === 'DailyCollection'">
          <label>{{ 'COLLECTED_BY' | transloco }}</label>
          <div class="custom-dropdown" (click)="toggleUser($event)">
            <div class="dropdown-trigger">
              {{ getUserLabel() | transloco }}
              <i class="fas fa-chevron-down small opacity-50"></i>
            </div>
            <div class="dropdown-list animate__animated animate__fadeIn" *ngIf="isOpenUser">
              <div class="dropdown-option" (click)="selectUser('')">{{ 'ALL_USERS' | transloco }}</div>
              <div class="dropdown-option" *ngFor="let user of users" (click)="selectUser(user.userId || user.id)">
                {{ user.firstName }} {{ user.lastName }}
              </div>
            </div>
          </div>
        </div>

        <!-- Customer Dropdown (Daily Collection & Outstanding Loans) -->
        <div class="filter-item" *ngIf="reportType === 'DailyCollection' || reportType === 'OutstandingLoans'">
          <label>{{ 'CUSTOMERS' | transloco }}</label>
          <div class="custom-dropdown" (click)="toggleCustomer($event)">
            <div class="dropdown-trigger">
              {{ getCustomerLabel() | transloco }}
              <i class="fas fa-chevron-down small opacity-50"></i>
            </div>
            <div class="dropdown-list animate__animated animate__fadeIn" *ngIf="isOpenCustomer">
              <div class="dropdown-option" (click)="selectCustomer('')">{{ 'ALL_CUSTOMERS' | transloco }}</div>
              <div class="dropdown-option" *ngFor="let c of customers" (click)="selectCustomer(c.customerId)">
                {{ c.fullName }}{{ c.mobile ? ' (' + c.mobile + ')' : '' }}
              </div>
            </div>
          </div>
        </div>

        <div class="filter-actions d-flex align-items-center">
          <button type="submit" class="btn btn-primary btn-sm shadow-sm font-weight-bold text-uppercase mr-2" [disabled]="loading || parentForm.invalid" style="height: 26px; font-size: 0.65rem; padding: 0 1rem;">
            {{ loading ? '...' : ('VIEW_REPORT' | transloco) }}
          </button>
          <button type="button" class="btn btn-secondary shadow-sm px-3" (click)="onReset()" [disabled]="loading" [title]="'SEARCH' | transloco" style="height: 26px; border: none; display: flex; align-items: center; justify-content: center;">
            <i class="fas fa-undo"></i>
          </button>
        </div>
      </form>
      <div class="error-msg animate__animated animate__fadeIn" *ngIf="parentForm.errors?.['dateRangeInvalid'] && (parentForm.get('fromDate')?.touched || parentForm.get('toDate')?.touched)">
        <i class="fas fa-exclamation-circle mr-1"></i> {{ 'DATE_RANGE_ERROR' | transloco }}
      </div>
    </section>
  `,
  styles: [`
    .filters-container { padding: 0.1rem 0; margin-bottom: 0.5rem; }
    .filters-row { display: flex; flex-wrap: wrap; gap: 1rem; align-items: flex-end; width: 100%; }
    .filter-item { display: flex; flex-direction: column; gap: 0.1rem; }
    .filter-item label { font-size: 0.65rem; font-weight: 700; color: #4e73df; text-transform: uppercase; margin-bottom: 0; }
    .filter-item .form-control-sm, .filter-item .custom-select-sm { height: 28px; font-size: 0.75rem; border-color: #e3e6f0; width: 100%; }
    .search-item { flex-grow: 1; max-width: 300px; }
    .search-box { position: relative; }
    .search-box i { position: absolute; left: 8px; top: 50%; transform: translateY(-50%); color: #b7b9cc; font-size: 0.7rem; }
    .search-box input { padding-left: 1.6rem; }
    .filter-actions { display: flex; align-items: center; gap: 0.5rem; }
    .btn-primary { 
      background-color: #4e73df;
      border: none;
      color: white;
    }
    .btn-secondary { background-color: #858796; color: white; border-radius: 4px; }
    .btn-primary:disabled, .btn-secondary:disabled { opacity: 0.7; cursor: not-allowed; }
    .error-msg { font-size: 0.7rem; color: #e74a3b; font-weight: 600; margin-top: 0.5rem; }
    .is-invalid { border-color: #e74a3b !important; }

    @media (max-width: 576px) {
      .filters-row { 
        gap: 0.75rem; 
        flex-direction: column; 
        align-items: stretch !important; 
      }
      .filter-item { 
        width: 100% !important; 
        max-width: 100% !important; 
      }
      .custom-dropdown { 
        width: 100% !important; 
      }
      .search-item { 
        max-width: 100% !important; 
      }
      .filter-actions { 
        margin-top: 0.5rem; 
        justify-content: flex-end; 
        width: 100%;
        display: flex;
      }
    }

    /* Custom Dropdown Styles */
    .custom-dropdown {
      position: relative;
      width: 180px;
      cursor: pointer;
    }
    .dropdown-trigger {
      height: 28px;
      padding: 0 0.75rem;
      background: white;
      border: 1px solid #e3e6f0;
      border-radius: 0.35rem;
      font-size: 0.75rem;
      display: flex;
      align-items: center;
      justify-content: space-between;
      color: #6e707e;
    }
    .dropdown-list {
      position: absolute;
      top: 105%;
      left: 0;
      right: 0;
      background: white;
      border: 1px solid #d1d3e2;
      border-radius: 0.35rem;
      box-shadow: 0 0.15rem 1.75rem 0 rgba(58, 59, 69, 0.15);
      z-index: 1000;
      max-height: 180px; /* Limits to ~6 items */
      overflow-y: auto;
      padding: 0.25rem 0;
    }
    .dropdown-option {
      padding: 0.5rem 0.75rem;
      font-size: 0.75rem;
      color: #6e707e;
      transition: background 0.2s;
    }
    .dropdown-option:hover {
      background: #f8f9fc;
      color: #4e73df;
    }
    .opacity-50 { opacity: 0.5; }
    .animate__animated { animation-duration: 0.2s; }
  `]
})
export class ReportFiltersComponent {
  @Input() parentForm!: FormGroup;
  @Input() loading = false;
  @Input() reportType: string = 'LoanStatus';
  @Input() users: any[] = [];
  @Input() customers: any[] = [];
  @Output() generate = new EventEmitter<void>();
  @Output() reset = new EventEmitter<void>();

  today = new Date().toISOString().split('T')[0];

  isOpenStatus = false;
  isOpenUser = false;
  isOpenCustomer = false;

  constructor() { }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent) {
    const target = event.target as HTMLElement;
    if (!target.closest('.custom-dropdown')) {
      this.isOpenStatus = false;
      this.isOpenUser = false;
      this.isOpenCustomer = false;
    }
  }

  toggleStatus(event: Event) {
    event.stopPropagation();
    this.isOpenStatus = !this.isOpenStatus;
    this.isOpenUser = false;
    this.isOpenCustomer = false;
  }

  toggleUser(event: Event) {
    event.stopPropagation();
    this.isOpenUser = !this.isOpenUser;
    this.isOpenStatus = false;
    this.isOpenCustomer = false;
  }

  toggleCustomer(event: Event) {
    event.stopPropagation();
    this.isOpenCustomer = !this.isOpenCustomer;
    this.isOpenStatus = false;
    this.isOpenUser = false;
  }

  selectStatus(value: string) {
    this.parentForm.patchValue({ status: value });
    this.isOpenStatus = false;
  }

  selectUser(value: string) {
    this.parentForm.patchValue({ userId: value });
    this.isOpenUser = false;
  }

  selectCustomer(value: string) {
    this.parentForm.patchValue({ customerId: value });
    this.isOpenCustomer = false;
  }

  getStatusLabel(): string {
    const val = this.parentForm.get('status')?.value;
    if (val === '1') return 'ACTIVE';
    if (val === '2') return 'CLOSED';
    return 'ALL_STATUSES';
  }

  getUserLabel(): string {
    const val = this.parentForm.get('userId')?.value;
    if (!val) return 'ALL_USERS';
    const user = this.users.find(u => (u.userId || u.id) === val);
    return user ? `${user.firstName} ${user.lastName}` : 'ALL_USERS';
  }

  getCustomerLabel(): string {
    const val = this.parentForm.get('customerId')?.value;
    if (!val) return 'ALL_CUSTOMERS';
    const cust = this.customers.find(c => c.customerId === val);
    return cust ? cust.fullName : 'ALL_CUSTOMERS';
  }


  onGenerate() {
    this.generate.emit();
  }

  onReset() {
    this.isOpenStatus = false;
    this.isOpenUser = false;
    this.isOpenCustomer = false;
    this.reset.emit();
  }
}
