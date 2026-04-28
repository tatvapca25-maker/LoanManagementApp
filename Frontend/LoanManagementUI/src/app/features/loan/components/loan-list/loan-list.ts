import { Component, OnInit, OnDestroy, ChangeDetectorRef, Input, Output, EventEmitter, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule, ActivatedRoute } from '@angular/router';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup } from '@angular/forms';
import { Subject, debounceTime, distinctUntilChanged, takeUntil, finalize } from 'rxjs';
import { LoanService } from '@services/loan.service';
import { LoanListDto, LoanGetAllRequestModel, LoanResponseDto } from '@models/loan.model';
import { APP_CONSTANTS } from '@constants/app.constants';
import { ROUTE_CONSTANTS } from '@constants/route.constants';

import { LoanPaymentComponent } from '../loan-payment/loan-payment';
import { PdfExport } from '@utils/pdf-export.util';
import { CsvExport } from '@utils/csv-export.util';

import { TranslocoModule, TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'app-loan-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, ReactiveFormsModule, LoanPaymentComponent, TranslocoModule],
  templateUrl: './loan-list.html',
  styleUrl: './loan-list.css'
})
export class LoanListComponent implements OnInit, OnDestroy {
  @Input() isCustomerMode = false;
  @Input() fixedCustomerId?: string;
  @Output() rowDoubleClicked = new EventEmitter<LoanListDto>();

  public readonly APP_CONSTANTS = APP_CONSTANTS;
  loans: LoanListDto[] = [];
  totalCount = 0;
  showPaymentModal = false;
  selectedLoan: LoanListDto | null = null;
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
  private _isFirstLoad = true;

  request: LoanGetAllRequestModel = {
    pageNumber: 1,
    pageSize: 10,
    sortExpression: APP_CONSTANTS.LOAN_COLUMNS.CREATED_DATE,
    sortDirection: APP_CONSTANTS.SORTS.DESC
  };

  constructor(
    private loanService: LoanService,
    private router: Router,
    private route: ActivatedRoute,
    private fb: FormBuilder,
    private cdr: ChangeDetectorRef,
    private translocoService: TranslocoService
  ) {
    this.searchForm = this.fb.group({
      searchText: [''],
      status: ['']
    });
  }

  ngOnInit(): void {
    if (this.fixedCustomerId) {
      this.request.customerId = this.fixedCustomerId;
    }
    // Check for query params (e.g. navigated from customer list)
    this.route.queryParams.pipe(takeUntil(this.destroy$)).subscribe(params => {
      let hasChanges = false;

      if (!this.fixedCustomerId && params['customerId']) {
        if (this.request.customerId !== params['customerId']) {
          this.request.customerId = params['customerId'];
          hasChanges = true;
        }
      }

      if (!this.fixedCustomerId && params['searchText']) {
        if (this.request.searchText !== params['searchText']) {
          this.request.searchText = params['searchText'];
          this.searchForm.patchValue({ searchText: params['searchText'] }, { emitEvent: false });
          hasChanges = true;
        }
      }

      if (hasChanges || this._isFirstLoad) {
        this.loadLoans();
      }
      this._isFirstLoad = false;
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  onSearch(): void {
    this.request.pageNumber = 1;
    this.loadLoans();
  }

  loadLoans(): void {
    // Sync current form values into the request model
    const formValues = this.searchForm.value;
    this.request = {
      ...this.request,
      searchText: formValues.searchText,
      status: formValues.status ? Number(formValues.status) : undefined
    };

    this.loading = true;
    this.cdr.detectChanges(); // Ensure loader shows immediately

    this.loanService.getLoans(this.request).pipe(
      finalize(() => {
        this.loading = false;
        this.cdr.detectChanges();
      })
    ).subscribe({
      next: (res) => {
        if (res.success && res.data) {
          const pagedData = res.data as any;
          this.loans = pagedData.items || pagedData.Items || [];
          this.totalCount = pagedData.totalCount || pagedData.TotalCount || 0;
        }
      },
      error: (err) => {
        console.error('API Error:', err);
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
    this.loadLoans();
  }

  onRowDoubleClick(loan: LoanListDto): void {
    if (this.isCustomerMode) {
      this.rowDoubleClicked.emit(loan);
    } else {
      this.viewLoan(loan.loanId);
    }
  }

  getSortIcon(column: string): string {
    if (this.request.sortExpression !== column) return 'fas fa-sort text-muted';
    return this.request.sortDirection === APP_CONSTANTS.SORTS.ASC ? 'fas fa-sort-up' : 'fas fa-sort-down';
  }

  addLoan(): void {
    this.router.navigate([`/${ROUTE_CONSTANTS.LOANS}/add`]);
  }

  editLoan(id: string): void {
    this.router.navigate([`/${ROUTE_CONSTANTS.LOANS}/edit`, id]);
  }

  onPageChange(page: number): void {
    if (page < 1 || page > this.totalPages) return;
    this.request.pageNumber = page;
    this.loadLoans();
  }

  onPageSizeChange(size: number): void {
    this.request.pageSize = size;
    this.request.pageNumber = 1;
    this.loadLoans();
  }

  viewLoan(id: string): void {
    this.router.navigate([`/${ROUTE_CONSTANTS.LOANS}/view`, id]);
  }

  addPayment(loan: LoanListDto): void {
    this.selectedLoan = loan;
    this.showPaymentModal = true;
    this.cdr.detectChanges();
  }

  onPaymentSaved(): void {
    this.showPaymentModal = false;
    this.selectedLoan = null;
    this.loadLoans();
  }

  onPaymentClosed(): void {
    this.showPaymentModal = false;
    this.selectedLoan = null;
  }

  clearSearch(): void {
    this.searchForm.reset({
      searchText: '',
      status: ''
    }, { emitEvent: false });
    this.request = {
      ...this.request,
      searchText: undefined,
      status: undefined,
      customerId: this.fixedCustomerId ? this.fixedCustomerId : undefined
    };
   
    if (!this.fixedCustomerId) {
      this.router.navigate([], {
        relativeTo: this.route,
        queryParams: {
          customerId: null,
          searchText: null
        },
        queryParamsHandling: 'merge'
      });
    }

    this.loadLoans();
  }

  getMinHeight(): string {
    const rowHeight = 36;
    const headerHeight = 38;
    // Show at least 10 rows of space, but never more than the current pageSize allows
    const displayRows = Math.min(this.request.pageSize!, Math.max(this.loans.length, 10));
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
    const csvRequest: LoanGetAllRequestModel = {
      ...this.request,
      pageNumber: 1,
      pageSize: 10000
    };

    this.exportLoading = true;
    this.loanService.getLoans(csvRequest).pipe(
      finalize(() => {
        this.exportLoading = false;
        this.cdr.detectChanges();
      })
    ).subscribe({
      next: (res: any) => {
        if (res.success && res.data) {
          const pagedData = res.data as any;
          const allData = pagedData.items || pagedData.Items || [];

          const headers = ['Account No', 'Customer Name', 'Loan Type', 'Amount', 'Status'];
          const rows = allData.map((loan: any) => [
            loan.accountNumber,
            loan.customerName || 'N/A',
            loan.loanTypeName || 'N/A',
            loan.principalAmount,
            loan.status || 'Active'
          ]);

          CsvExport.exportTable({
            title: 'Loan List',
            filename: 'Loan_List',
            headers: headers,
            rows: rows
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
    const printRequest: LoanGetAllRequestModel = {
      ...this.request,
      pageNumber: 1,
      pageSize: 10000 // Pass large page size to fetch all records for printing
    };

    this.exportLoading = true;
    this.loanService.getLoans(printRequest).pipe(
      finalize(() => {
        this.exportLoading = false;
        this.cdr.detectChanges();
      })
    ).subscribe({
      next: (res: any) => {
        if (res.success && res.data) {
          const pagedData = res.data as any;
          const allData = pagedData.items || pagedData.Items || [];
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

  private generatePDF(data: LoanListDto[]): void {
    const t = this.translocoService;
    
    // Translate headers
    const head = [[
      t.translate('ACCOUNT_NO'),
      t.translate('CUSTOMER_NAME'),
      t.translate('LOAN_TYPE'),
      t.translate('AMOUNT'),
      t.translate('STATUS')
    ]];

    const body = data.map(loan => [
      loan.accountNumber,
      loan.customerName || 'N/A',
      loan.loanTypeName || 'N/A',
      `Rs. ${loan.principalAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}`,
      t.translate((loan.status || 'ACTIVE').toUpperCase())
    ]);

    PdfExport.exportTable({
      title: t.translate('LOANS'),
      filename: 'Loans_Report',
      head: head,
      body: body,
      lang: t.getActiveLang(),
      columnStyles: {
        3: { halign: 'right' }, // Amount column
        4: { halign: 'center' } // Status column
      },
      didParseCell: (data) => {
        if (data.section === 'head' && data.column.index === 3) {
          data.cell.styles.halign = 'center';
        }
      }
    });
  }
}
