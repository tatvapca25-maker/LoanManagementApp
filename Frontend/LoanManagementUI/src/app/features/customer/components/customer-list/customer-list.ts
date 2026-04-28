import { Component, OnInit, OnDestroy, ChangeDetectorRef, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup } from '@angular/forms';
import { Subject, debounceTime, distinctUntilChanged, takeUntil, finalize } from 'rxjs';
import { CustomerService } from '@services/customer.service';
import { CustomerResponseDto, CustomerGetAllRequestModel } from '@models/customer.model';
import { APP_CONSTANTS } from '@constants/app.constants';
import { ROUTE_CONSTANTS } from '@constants/route.constants';
import { DatePipe } from '@angular/common';
import { PdfExport } from '@utils/pdf-export.util';
import { CsvExport } from '@utils/csv-export.util';
import { ReportService } from '@services/report.service';
import { CustomerListReportRequest, CustomerListReportResponse } from '@models/report.model';

import { TranslocoModule, TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'app-customer-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, ReactiveFormsModule, TranslocoModule],
  templateUrl: './customer-list.html',
  styleUrl: './customer-list.css'
})
export class CustomerListComponent implements OnInit, OnDestroy {
  customers: CustomerResponseDto[] = [];
  totalCount = 0;
  get totalPages(): number {
    return Math.ceil(this.totalCount / this.request.pageSize!);
  }
  getPageNumbers(): number[] {
    const total = this.totalPages;
    const current = this.request.pageNumber!;
    const delta = 2;
    const range: number[] = [];
    const start = Math.max(1, current - delta);
    const end = Math.min(total, current + delta);
    for (let i = start; i <= end; i++) range.push(i);
    return range;
  }
  loading = false;
  exportLoading = false;
  selectedCustomer: CustomerResponseDto | null = null;
  viewLoading = false;
  customerToToggle: CustomerResponseDto | null = null;
  toggling = false;
  pageSizes = APP_CONSTANTS.PAGE_SIZES;
  showExportMenu = false;

  getVisibleRange(): string {
    const start = (this.request.pageNumber! - 1) * this.request.pageSize! + 1;
    const end = Math.min(this.request.pageNumber! * this.request.pageSize!, this.totalCount);
    return `${start}-${end}`;
  }

  searchForm: FormGroup;
  private searchSubject = new Subject<void>();
  private destroy$ = new Subject<void>();

  request: CustomerGetAllRequestModel = {
    pageNumber: 1,
    pageSize: 10,
    sortExpression: APP_CONSTANTS.SORT_EXPRESSIONS.CREATED_AT,
    sortDirection: APP_CONSTANTS.SORTS.DESC
  };

  constructor(
    private customerService: CustomerService,
    private reportService: ReportService,
    private router: Router,
    private fb: FormBuilder,
    private cdr: ChangeDetectorRef,
    private translocoService: TranslocoService
  ) {
    this.searchForm = this.fb.group({
      searchText: [''],
      fromDate: [null],
      toDate: [null]
    });
  }

  ngOnInit(): void {
    this.loadCustomers();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  onSearch(): void {
    this.request.pageNumber = 1;
    this.loadCustomers();
  }

  loadCustomers(): void {
    // Sync current form values into the request model
    const formValues = this.searchForm.value;
    this.request = {
      ...this.request,
      searchText: formValues.searchText,
      fromDate: formValues.fromDate,
      toDate: formValues.toDate
    };

    this.loading = true;
    this.customerService.getAll(this.request).subscribe({
      next: (res) => {
        this.loading = false;
        if (res.success && res.data) {
          const pagedData = res.data as any;
          this.customers = pagedData.items || pagedData.Items || [];
          this.totalCount = pagedData.totalCount || pagedData.TotalCount || 0;
        }
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('API Error:', err);
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  onSort(column: string): void {
    if (this.request.sortExpression === column) {
      this.request.sortDirection = this.request.sortDirection === APP_CONSTANTS.SORTS.ASC ? APP_CONSTANTS.SORTS.DESC : APP_CONSTANTS.SORTS.ASC;
    } else {
      this.request.sortExpression = column;
      this.request.sortDirection = APP_CONSTANTS.SORTS.ASC;
    }
    this.loadCustomers();
  }

  getSortIcon(column: string): string {
    if (this.request.sortExpression !== column) return 'fas fa-sort text-muted';
    return this.request.sortDirection === APP_CONSTANTS.SORTS.ASC ? 'fas fa-sort-up' : 'fas fa-sort-down';
  }

  addCustomer(): void {
    this.router.navigate(['/' + ROUTE_CONSTANTS.CUSTOMERS + '/add']);
  }

  editCustomer(id: string): void {
    this.router.navigate(['/' + ROUTE_CONSTANTS.CUSTOMERS + '/edit', id]);
  }

  viewCustomerLoans(customerId: string, customerName: string): void {
    this.router.navigate(['/' + ROUTE_CONSTANTS.LOANS], {
      queryParams: {
        customerId: customerId,
        searchText: customerName
      }
    });
  }

  onPageChange(page: number): void {
    if (page < 1 || page > this.totalPages) return;
    this.request.pageNumber = page;
    this.loadCustomers();
  }

  onPageSizeChange(size: number): void {
    this.request.pageSize = size;
    this.request.pageNumber = 1; // Reset to first page
    this.loadCustomers();
  }

  viewCustomer(id: string): void {
    this.viewLoading = true;
    this.selectedCustomer = null;
    this.customerService.getById(id).subscribe({
      next: (res) => {
        this.viewLoading = false;
        if (res.success && res.data) {
          this.selectedCustomer = res.data;
        } else {
          alert(APP_CONSTANTS.MESSAGES.CUSTOMER_FETCH_ERROR);
        }
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.viewLoading = false;
        alert(APP_CONSTANTS.MESSAGES.CUSTOMER_FETCH_GENERAL_ERROR);
        this.cdr.detectChanges();
      }
    });
  }

  openToggleModal(customer: CustomerResponseDto): void {
    this.customerToToggle = customer;
    this.cdr.detectChanges();
  }

  confirmToggle(): void {
    if (!this.customerToToggle) return;
    this.toggling = true;
    // Assuming delete endpoint handles deactivation/activation or soft delete correctly based on context
    this.customerService.delete(this.customerToToggle.customerId).subscribe({
      next: (res) => {
        this.toggling = false;
        this.customerToToggle = null;
        if (res.success) {
          this.loadCustomers();
        } else {
          alert(res.message);
        }
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.toggling = false;
        this.customerToToggle = null;
        alert(APP_CONSTANTS.MESSAGES.CUSTOMER_STATUS_UPDATE_ERROR);
        this.cdr.detectChanges();
      }
    });
  }

  closeToggleModal(): void {
    this.customerToToggle = null;
    this.cdr.detectChanges();
  }

  clearSearch(): void {
    this.searchForm.reset({
      searchText: '',
      fromDate: null,
      toDate: null
    }, { emitEvent: false });
    this.request = {
      ...this.request,
      searchText: undefined,
      fromDate: undefined,
      toDate: undefined
    };
    this.loadCustomers();
  }

  getMinHeight(): string {
    const rowHeight = 36;
    const headerHeight = 38;
    // Show at least 10 rows of space, but never more than the current pageSize allows
    const displayRows = Math.min(this.request.pageSize!, Math.max(this.customers.length, 10));
    return `${(displayRows * rowHeight) + headerHeight}px`;
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const target = event.target as HTMLElement;
    if (!target.closest('.btn-group')) {
      this.showExportMenu = false;
      this.cdr.detectChanges();
    }
  }

  toggleExportMenu(event?: Event): void {
    if (event) {
      event.stopPropagation();
    }
    this.showExportMenu = !this.showExportMenu;
  }

  onExportCsv(): void {
    const formValues = this.searchForm.value;
    const reportRequest: CustomerListReportRequest = {
      SearchText: formValues.searchText,
      FromDate: formValues.fromDate,
      ToDate: formValues.toDate,
      PageNumber: 1,
      PageSize: 10000
    };

    this.exportLoading = true;
    this.reportService.getCustomerListReport(reportRequest).pipe(
      finalize(() => {
        this.exportLoading = false;
        this.cdr.detectChanges();
      })
    ).subscribe({
      next: (res: any) => {
        if (res.success && res.data) {
          const allData = res.data.items || [];

          const headers = ['Full Name', 'Mobile', 'Address', 'City', 'Status', 'Active Loans'];
          const rows = allData.map((c: any) => [
            c.fullName,
            c.mobile || '',
            c.address || '',
            c.city || '',
            c.isActive ? 'Active' : 'Inactive',
            c.activeLoans || 0
          ]);

          CsvExport.exportTable({
            title: 'Customer List',
            filename: 'Customer_List',
            headers: headers,
            rows: rows,
            filters: this.getFilterInfo()
          });
        }
      },
      error: (err: any) => {
        console.error('CSV Export Error:', err);
        alert('Failed to export CSV. Please try again.');
      }
    });
    this.showExportMenu = false;
  }

  onExportPdf(): void {
    const formValues = this.searchForm.value;
    const reportRequest: CustomerListReportRequest = {
      SearchText: formValues.searchText,
      FromDate: formValues.fromDate,
      ToDate: formValues.toDate,
      PageNumber: 1,
      PageSize: 10000
    };

    this.exportLoading = true;
    this.reportService.getCustomerListReport(reportRequest).pipe(
      finalize(() => {
        this.exportLoading = false;
        this.cdr.detectChanges();
      })
    ).subscribe({
      next: (res: any) => {
        if (res.success && res.data) {
          const allData = res.data.items || [];
          this.generatePDF(allData);
        }
      },
      error: (err: any) => {
        console.error('Print Error:', err);
        alert('Failed to generate PDF. Please try again.');
      }
    });
    this.showExportMenu = false;
  }

  private getFilterInfo(): string[] {
    const filters: string[] = [];
    const f = this.searchForm.value;
    const dp = new DatePipe('en-US');

    if (f.searchText) filters.push(`Search: ${f.searchText}`);
    if (f.fromDate) filters.push(`From: ${dp.transform(f.fromDate, 'dd-MMM-yyyy')}`);
    if (f.toDate) filters.push(`To: ${dp.transform(f.toDate, 'dd-MMM-yyyy')}`);

    return filters;
  }

  private generatePDF(data: CustomerListReportResponse[]): void {
    const t = this.translocoService;
    
    // Translate headers
    const head = [[
      t.translate('FULL_NAME'),
      t.translate('MOBILE'),
      t.translate('ADDRESS'),
      t.translate('CITY'),
      t.translate('STATUS'),
      t.translate('ACTIVE_LOANS')
    ]];

    const body = data.map(c => [
      c.fullName,
      c.mobile || '',
      c.address || '',
      c.city || '',
      t.translate(c.isActive ? 'ACTIVE' : 'INACTIVE'),
      c.activeLoans || 0
    ]);

    PdfExport.exportTable({
      title: t.translate('CUSTOMER_LIST'),
      filename: 'Customer_Report',
      head: head,
      body: body,
      lang: t.getActiveLang(),
      columnStyles: {
        4: { halign: 'center' }, // Status
        5: { halign: 'center' }  // Active Loans
      }
    });
  }
}
