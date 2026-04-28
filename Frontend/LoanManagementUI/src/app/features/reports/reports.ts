import { Component, OnInit, OnDestroy, ChangeDetectorRef, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators, AbstractControl } from '@angular/forms';
import { ActivatedRoute, Router, NavigationEnd } from '@angular/router';
import { Subject, filter, takeUntil, finalize } from 'rxjs';
import { ReportService } from '@services/report.service';
import { UserService } from '@services/user.service';
import { CustomerService } from '@services/customer.service';
import { LoanStatusReportRequest, LoanStatusReportResponse, CustomerListReportRequest, CustomerListReportResponse, DailyCollectionRequest, DailyCollectionItem, DailyCollectionReportResponse, OutstandingLoansRequest, OutstandingLoanItem, OutstandingLoansSummary } from '@models/report.model';
import { APP_CONSTANTS } from '@constants/app.constants';
import { DatePipe } from '@angular/common';
import { PdfExport } from '@utils/pdf-export.util';
import { CsvExport } from '@utils/csv-export.util';

import { LoanStatusReportComponent } from './components/loan-status-report/loan-status-report';
import { CustomerListReportComponent } from './components/customer-list-report/customer-list-report';
import { DailyCollectionReportComponent } from './components/daily-collection-report/daily-collection-report';
import { OutstandingLoansReportComponent } from './components/outstanding-loans-report/outstanding-loans-report';
import { ReportFiltersComponent } from './components/report-filters/report-filters';

export enum ReportType {
  LoanStatus = 'LoanStatus',
  CustomerList = 'CustomerList',
  DailyCollection = 'DailyCollection',
  OutstandingLoans = 'OutstandingLoans'
}

interface ColumnDef {
  id: string;
  label: string;
  visible: boolean;
}

import { TranslocoModule } from '@ngneat/transloco';

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    LoanStatusReportComponent,
    CustomerListReportComponent,
    DailyCollectionReportComponent,
    OutstandingLoansReportComponent,
    ReportFiltersComponent,
    TranslocoModule
  ],
  templateUrl: './reports.html',
  styleUrl: './reports.css'
})
export class ReportsComponent implements OnInit, OnDestroy {
  ReportType = ReportType;
  currentReportType: ReportType = ReportType.LoanStatus;

  reportForm: FormGroup;
  loanStatusData: LoanStatusReportResponse[] = [];
  dailyCollectionData: DailyCollectionItem[] = [];
  outstandingData: OutstandingLoanItem[] = [];
  outstandingSummary: OutstandingLoansSummary | null = null;

  // Daily Collection Summary Totals
  dailyTotalCollection = 0;
  dailyTotalPrincipal = 0;
  dailyTotalInterest = 0;

  users: any[] = [];
  customers: any[] = [];
  customerListData: CustomerListReportResponse[] = [];

  // Pagination State
  totalCount = 0;
  pageNumber = 1;
  pageSize = 10;
  pageSizes = APP_CONSTANTS.PAGE_SIZES;

  loading = false;
  submitted = false;
  showColumnSelector = false;
  showExportMenu = false;

  loanColumns: ColumnDef[] = [
    { id: 'accountNumber', label: 'AC_NUMBER', visible: true },
    { id: 'fullName', label: 'CUSTOMER', visible: true },
    { id: 'principalAmount', label: 'PRINCIPAL', visible: true },
    { id: 'startDate', label: 'START_DATE', visible: true },
    { id: 'status', label: 'STATUS', visible: true }
  ];

  customerColumns: ColumnDef[] = [
    { id: 'fullName', label: 'FULL_NAME', visible: true },
    { id: 'mobile', label: 'MOBILE', visible: true },
    { id: 'city', label: 'CITY', visible: true },
    { id: 'address', label: 'ADDRESS', visible: true },
    { id: 'activeLoans', label: 'ACTIVE_LOANS', visible: true },
    { id: 'status', label: 'STATUS', visible: true },
    { id: 'createdAt', label: 'JOINED_SINCE', visible: true }
  ];

  dailyColumns: ColumnDef[] = [
    { id: 'paymentDate', label: 'DATE', visible: true },
    { id: 'customerName', label: 'CUSTOMER', visible: true },
    { id: 'mobile', label: 'MOBILE', visible: true },
    { id: 'accountNumber', label: 'AC_NUMBER', visible: true },
    { id: 'paymentMode', label: 'MODE', visible: true },
    { id: 'principalPaid', label: 'PRINCIPAL', visible: true },
    { id: 'interestPaid', label: 'INTEREST', visible: true },
    { id: 'paymentAmount', label: 'TOTAL', visible: true },
    { id: 'collectedBy', label: 'COLLECTED_BY', visible: true }
  ];

  outstandingColumns: ColumnDef[] = [
    { id: 'accountNumber', label: 'AC_NUMBER', visible: true },
    { id: 'customerName', label: 'CUSTOMER', visible: true },
    { id: 'principalAmount', label: 'PRINCIPAL', visible: true },
    { id: 'totalPrincipalPaid', label: 'PAID_PRINCIPAL', visible: true },
    { id: 'totalInterestPaid', label: 'PAID_INTEREST', visible: true },
    { id: 'totalPaidAmount', label: 'TOTAL_PAID', visible: true },
    { id: 'outstandingPrincipal', label: 'OUTSTANDING', visible: true },
    { id: 'startDate', label: 'START_DATE', visible: true }
  ];

  private destroy$ = new Subject<void>();

  constructor(
    private fb: FormBuilder,
    private reportService: ReportService,
    private userService: UserService,
    private customerService: CustomerService,
    private route: ActivatedRoute,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {
    const today = new Date();

    this.reportForm = this.fb.group({
      status: [''],
      fromDate: [this.formatDate(today), Validators.required],
      toDate: [this.formatDate(today), Validators.required],
      searchText: [''],
      userId: [''],
      customerId: ['']
    }, { validators: this.dateRangeValidator });
  }

  dateRangeValidator(group: AbstractControl): { [key: string]: any } | null {
    const from = group.get('fromDate')?.value;
    const to = group.get('toDate')?.value;
    if (from && to && new Date(from) > new Date(to)) {
      return { dateRangeInvalid: true };
    }
    return null;
  }

  ngOnInit(): void {
    // Determine report type based on URL
    this.updateReportTypeFromRoute();
    this.fetchUsers();
    this.fetchCustomers();

    // Subscribe to route changes
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd),
      takeUntil(this.destroy$)
    ).subscribe(() => {
      this.updateReportTypeFromRoute();
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private updateReportTypeFromRoute(): void {
    const path = this.router.url;
    if (path.includes('customer-list')) {
      this.currentReportType = ReportType.CustomerList;
    } else if (path.includes('daily-collection')) {
      this.currentReportType = ReportType.DailyCollection;
    } else if (path.includes('outstanding-loans')) {
      this.currentReportType = ReportType.OutstandingLoans;
    } else {
      this.currentReportType = ReportType.LoanStatus;
    }
    this.resetState();
  }

  private fetchUsers(): void {
    this.userService.getAll({ pageNumber: 1, pageSize: 100 }).subscribe({
      next: (res) => {
        if (res.success && res.data) {
          this.users = res.data.items || [];
          this.cdr.detectChanges();
        }
      }
    });
  }

  private fetchCustomers(): void {
    this.customerService.getDropdown().subscribe({
      next: (res) => {
        if (res.success && res.data) {
          this.customers = res.data || [];
          this.cdr.detectChanges();
        }
      }
    });
  }

  private resetState(): void {
    this.submitted = false;
    this.loanStatusData = [];
    this.customerListData = [];
    this.dailyCollectionData = [];
    this.outstandingData = [];
    this.outstandingSummary = null;
    this.dailyTotalCollection = 0;
    this.dailyTotalPrincipal = 0;
    this.dailyTotalInterest = 0;
    this.totalCount = 0;
    this.pageNumber = 1;
  }

  formatDate(date: Date): string {
    return date.toISOString().split('T')[0];
  }

  get totalPages(): number {
    return Math.ceil(this.totalCount / this.pageSize);
  }

  getPageNumbers(): number[] {
    const total = this.totalPages;
    const current = this.pageNumber;
    const delta = 2;
    const range: number[] = [];
    const start = Math.max(1, current - delta);
    const end = Math.min(total, current + delta);
    for (let i = start; i <= end; i++) range.push(i);
    return range;
  }

  getVisibleRange(): string {
    const start = (this.pageNumber - 1) * this.pageSize + 1;
    const end = Math.min(this.pageNumber * this.pageSize, this.totalCount);
    return `${start}-${end}`;
  }

  onPageChange(page: number): void {
    if (page < 1 || page > this.totalPages) return;
    this.pageNumber = page;
    this.generateReport(false);
  }

  onPageSizeChange(size: number): void {
    this.pageSize = size;
    this.pageNumber = 1;
    this.generateReport();
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const target = event.target as HTMLElement;
    // Check if click was outside both the export menu and the column selector
    if (!target.closest('.btn-group') && !target.closest('.dropdown')) {
      this.showExportMenu = false;
      this.showColumnSelector = false;
      this.cdr.detectChanges();
    }
  }

  toggleColumnSelector(event?: Event): void {
    if (event) {
      event.stopPropagation();
    }
    this.showColumnSelector = !this.showColumnSelector;
    if (this.showColumnSelector) this.showExportMenu = false;
  }

  toggleExportMenu(event?: Event): void {
    if (event) {
      event.stopPropagation();
    }
    this.showExportMenu = !this.showExportMenu;
    if (this.showExportMenu) this.showColumnSelector = false;
  }

  toggleColumn(column: ColumnDef): void {
    column.visible = !column.visible;
    // Recreate array references to trigger OnPush change detection in child components
    if (this.currentReportType === ReportType.LoanStatus) {
      this.loanColumns = [...this.loanColumns];
    } else if (this.currentReportType === ReportType.CustomerList) {
      this.customerColumns = [...this.customerColumns];
    } else if (this.currentReportType === ReportType.OutstandingLoans) {
      this.outstandingColumns = [...this.outstandingColumns];
    } else {
      this.dailyColumns = [...this.dailyColumns];
    }
    this.cdr.detectChanges();
  }

  get currentColumns(): ColumnDef[] {
    if (this.currentReportType === ReportType.LoanStatus) return this.loanColumns;
    if (this.currentReportType === ReportType.CustomerList) return this.customerColumns;
    if (this.currentReportType === ReportType.OutstandingLoans) return this.outstandingColumns;
    return this.dailyColumns;
  }

  generateReport(resetPage = true): void {
    if (this.reportForm.invalid) {
      if (this.reportForm.errors?.['dateRangeInvalid']) {
        alert('To Date cannot be earlier than From Date');
      } else {
        alert('Please fill all required fields correctly');
      }
      return;
    }

    if (resetPage) this.pageNumber = 1;
    this.loading = true;
    this.submitted = true;
    this.cdr.detectChanges();

    if (this.currentReportType === ReportType.LoanStatus) {
      const params: LoanStatusReportRequest = {
        Status: this.reportForm.value.status ? Number(this.reportForm.value.status) : undefined,
        FromDate: this.reportForm.value.fromDate,
        ToDate: this.reportForm.value.toDate,
        PageNumber: this.pageNumber,
        PageSize: this.pageSize
      };

      this.reportService.getLoanStatusReport(params).pipe(
        finalize(() => {
          this.loading = false;
          this.cdr.detectChanges();
        })
      ).subscribe({
        next: (res) => {
          if (res.success && res.data) {
            this.loanStatusData = res.data.items || [];
            this.totalCount = res.data.totalCount || 0;
          } else {
            this.loanStatusData = [];
            this.totalCount = 0;
          }
        },
        error: (err) => {
          this.loanStatusData = [];
          this.totalCount = 0;
          console.error('Loan Status Report Error:', err);
        }
      });
    } else if (this.currentReportType === ReportType.CustomerList) {
      const params: CustomerListReportRequest = {
        SearchText: this.reportForm.value.searchText || undefined,
        FromDate: this.reportForm.value.fromDate,
        ToDate: this.reportForm.value.toDate,
        PageNumber: this.pageNumber,
        PageSize: this.pageSize
      };

      this.reportService.getCustomerListReport(params).pipe(
        finalize(() => {
          this.loading = false;
          this.cdr.detectChanges();
        })
      ).subscribe({
        next: (res) => {
          if (res.success && res.data) {
            this.customerListData = res.data.items || [];
            this.totalCount = res.data.totalCount || 0;
          } else {
            this.customerListData = [];
            this.totalCount = 0;
          }
        },
        error: (err) => {
          this.customerListData = [];
          this.totalCount = 0;
          console.error('Customer List Report Error:', err);
        }
      });
    } else if (this.currentReportType === ReportType.DailyCollection) {
      const userIdVal = this.reportForm.value.userId;
      const customerIdVal = this.reportForm.value.customerId;
      const params: DailyCollectionRequest = {
        FromDate: this.reportForm.value.fromDate,
        ToDate: this.reportForm.value.toDate,
        UserId: (userIdVal === '' || userIdVal === 'undefined') ? undefined : userIdVal,
        CustomerId: (customerIdVal === '' || customerIdVal === 'undefined') ? undefined : customerIdVal,
        PageNumber: this.pageNumber,
        PageSize: this.pageSize
      };

      this.reportService.getDailyCollectionReport(params).pipe(
        finalize(() => {
          this.loading = false;
          this.cdr.detectChanges();
        })
      ).subscribe({
        next: (res) => {
          if (res.success && res.data) {
            this.dailyCollectionData = res.data.result.items || [];
            this.totalCount = res.data.result.totalCount || 0;
            this.dailyTotalCollection = res.data.totalCollection || 0;
            this.dailyTotalPrincipal = res.data.totalPrincipal || 0;
            this.dailyTotalInterest = res.data.totalInterest || 0;
          } else {
            this.dailyCollectionData = [];
            this.totalCount = 0;
            this.dailyTotalCollection = 0;
            this.dailyTotalPrincipal = 0;
            this.dailyTotalInterest = 0;
          }
        },
        error: (err) => {
          this.dailyCollectionData = [];
          this.totalCount = 0;
          this.dailyTotalCollection = 0;
          this.dailyTotalPrincipal = 0;
          this.dailyTotalInterest = 0;
          console.error('Daily Collection Report Error:', err);
        }
      });
    } else if (this.currentReportType === ReportType.OutstandingLoans) {
      const customerIdVal = this.reportForm.value.customerId;
      const params: OutstandingLoansRequest = {
        FromDate: this.reportForm.value.fromDate,
        ToDate: this.reportForm.value.toDate,
        CustomerId: (customerIdVal === '' || customerIdVal === 'undefined') ? undefined : customerIdVal,
        Status: this.reportForm.value.status ? Number(this.reportForm.value.status) : undefined
      };

      this.reportService.getOutstandingLoansReport(params).pipe(
        finalize(() => {
          this.loading = false;
          this.cdr.detectChanges();
        })
      ).subscribe({
        next: (res) => {
          if (res.success && res.data) {
            this.outstandingData = res.data.data || [];
            this.outstandingSummary = res.data.summary || null;
            this.totalCount = this.outstandingData.length;
          } else {
            this.outstandingData = [];
            this.outstandingSummary = null;
            this.totalCount = 0;
          }
        },
        error: (err) => {
          this.outstandingData = [];
          this.outstandingSummary = null;
          this.totalCount = 0;
          console.error('Outstanding Loans Report Error:', err);
        }
      });
    }
  }

  resetFilters(): void {
    const today = new Date();
    this.reportForm.patchValue({
      status: '',
      fromDate: this.formatDate(today),
      toDate: this.formatDate(today),
      searchText: '',
      userId: '',
      customerId: ''
    });
    this.resetState();
    this.cdr.detectChanges();
  }



  private getFilterInfo(): string[] {
    const filters: string[] = [];
    const f = this.reportForm.value;
    const dp = new DatePipe('en-US');

    if (f.fromDate) filters.push(`From Date: ${dp.transform(f.fromDate, 'dd-MMM-yyyy')}`);
    if (f.toDate) filters.push(`To Date: ${dp.transform(f.toDate, 'dd-MMM-yyyy')}`);

    if (this.currentReportType === ReportType.LoanStatus || this.currentReportType === ReportType.OutstandingLoans) {
      if (f.status) filters.push(`Status: ${f.status === '1' ? 'Active' : 'Closed'}`);
    }

    if (this.currentReportType === ReportType.CustomerList && f.searchText) {
      filters.push(`Search: ${f.searchText}`);
    }

    if (f.userId && f.userId !== 'undefined' && f.userId !== '') {
      const user = this.users.find(u => u.userId === f.userId);
      filters.push(`User: ${user ? user.fullName : f.userId}`);
    }

    if ((this.currentReportType === ReportType.DailyCollection || this.currentReportType === ReportType.OutstandingLoans) &&
      f.customerId && f.customerId !== 'undefined' && f.customerId !== '') {
      const cust = this.customers.find(c => c.customerId === f.customerId);
      filters.push(`Customer: ${cust ? cust.fullName : f.customerId}`);
    }

    return filters;
  }

  onExportCsv(): void {
    this.showExportMenu = false;
    const dp = new DatePipe('en-US');
    const filterInfo = this.getFilterInfo();

    let headers: string[] = [];
    let rows: any[][] = [];
    let reportName = 'Report';

    const visibleCols = this.currentColumns.filter(c => c.visible);
    headers = visibleCols.map(c => c.label);

    const currentData = this.getCurrentData();
    if (currentData.length === 0) return;

    rows = currentData.map(row => visibleCols.map(c => {
      const val = (row as any)[c.id];
      if (c.id === 'startDate' || c.id === 'paymentDate' || c.id === 'createdAt') return dp.transform(val, 'dd-MMM-yyyy');
      if (['principalAmount', 'principalPaid', 'interestPaid', 'paymentAmount', 'outstandingPrincipal'].includes(c.id)) {
        return val;
      }
      if (c.id === 'status') {
        if (this.currentReportType === ReportType.CustomerList) return row.isActive ? 'Active' : 'Inactive';
        return row.status === '1' || row.status === 'Active' ? 'Active' : 'Closed';
      }
      return val;
    }));

    CsvExport.exportTable({
      title: this.getReportTitle(),
      filename: this.currentReportType,
      headers: headers,
      rows: rows,
      filters: filterInfo
    });
  }

  async onExportPdf(): Promise<void> {
    this.showExportMenu = false;
    const dp = new DatePipe('en-US');
    const filterInfo = this.getFilterInfo();

    const currentData = this.getCurrentData();
    if (currentData.length === 0) return;

    const visibleCols = this.currentColumns.filter(c => c.visible);
    const headers = [visibleCols.map(c => c.label)];

    const rows = currentData.map(row => visibleCols.map(c => {
      const val = (row as any)[c.id];
      if (c.id === 'startDate' || c.id === 'paymentDate' || c.id === 'createdAt') return dp.transform(val, 'dd-MMM-yyyy');
      if (['principalAmount', 'principalPaid', 'interestPaid', 'paymentAmount', 'outstandingPrincipal', 'totalPrincipalPaid', 'totalInterestPaid', 'totalPaidAmount'].includes(c.id)) {
        return val.toLocaleString(undefined, { minimumFractionDigits: 2 });
      }
      if (c.id === 'status') {
        if (this.currentReportType === ReportType.CustomerList) return row.isActive ? 'Active' : 'Inactive';
        return row.status === '1' || row.status === 'Active' ? 'Active' : 'Closed';
      }
      return val;
    }));

    await PdfExport.exportTable({
      title: this.getReportTitle(),
      filename: this.currentReportType,
      head: headers,
      body: rows
    });
  }

  private getCurrentData(): any[] {
    switch (this.currentReportType) {
      case ReportType.LoanStatus: return this.loanStatusData;
      case ReportType.CustomerList: return this.customerListData;
      case ReportType.DailyCollection: return this.dailyCollectionData;
      case ReportType.OutstandingLoans: return this.outstandingData;
      default: return [];
    }
  }

  private getReportTitle(): string {
    switch (this.currentReportType) {
      case ReportType.LoanStatus: return 'Loan Status Report';
      case ReportType.CustomerList: return 'Customer List Report';
      case ReportType.DailyCollection: return 'Daily Collection Report';
      case ReportType.OutstandingLoans: return 'Outstanding Loans Report';
      default: return 'Report';
    }
  }
}
