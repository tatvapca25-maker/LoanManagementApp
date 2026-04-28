import { Component, OnInit, OnDestroy, ChangeDetectorRef, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup } from '@angular/forms';
import { Subject, takeUntil, finalize } from 'rxjs';
import { UserService } from '@services/user.service';
import { UserResponseModel, UserGetAllRequestModel, UserRole } from '@models/user.model';
import { APP_CONSTANTS } from '@constants/app.constants';
import { UI_CONSTANTS } from '@constants/ui.constants';
import { ROUTE_CONSTANTS } from '@constants/route.constants';
import { PdfExport } from '@utils/pdf-export.util';
import { CsvExport } from '@utils/csv-export.util';

import { TranslocoModule, TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'app-user-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, ReactiveFormsModule, TranslocoModule],
  templateUrl: './user-list.html',
  styleUrl: './user-list.css'
})
export class UserListComponent implements OnInit, OnDestroy {
  users: UserResponseModel[] = [];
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
  selectedUser: UserResponseModel | null = null;
  viewLoading = false;
  userToToggle: UserResponseModel | null = null;
  toggling = false;
  showExportMenu = false;

  searchForm: FormGroup;
  private destroy$ = new Subject<void>();

  // Use request model to manage filters, sorting and pagination
  request: UserGetAllRequestModel = {
    pageNumber: 1,
    pageSize: 10,
    sortExpression: APP_CONSTANTS.SORT_EXPRESSIONS.CREATED_AT,
    sortDirection: APP_CONSTANTS.SORTS.DESC
  };

  userRoles = UI_CONSTANTS.USER_ROLES.filter(role => role.value !== UserRole.Customer);
  pageSizes = APP_CONSTANTS.PAGE_SIZES;

  getVisibleRange(): string {
    if (this.totalCount === 0) return '0-0';
    const start = (this.request.pageNumber! - 1) * this.request.pageSize! + 1;
    const end = Math.min(this.request.pageNumber! * this.request.pageSize!, this.totalCount);
    return `${start}-${end}`;
  }

  constructor(
    private userService: UserService,
    private router: Router,
    private fb: FormBuilder,
    private cdr: ChangeDetectorRef,
    private translocoService: TranslocoService
  ) {

    this.searchForm = this.fb.group({
      searchText: [''],
      role: [null],
      fromDate: [null],
      toDate: [null]
    });
  }

  ngOnInit(): void {
    this.loadUsers();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  onSearch(): void {
    this.request.pageNumber = 1;
    this.loadUsers();
  }

  loadUsers(): void {
    // Sync current form values into the request model
    const formValues = this.searchForm.value;
    this.request = {
      ...this.request,
      searchText: formValues.searchText,
      role: formValues.role,
      fromDate: formValues.fromDate,
      toDate: formValues.toDate
    };

    this.loading = true;
    this.userService.getAll(this.request).subscribe({
      next: (res) => {
        this.loading = false;
        if (res.success && res.data) {
          const pagedData = res.data as any;
          this.users = pagedData.items || pagedData.Items || [];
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
    this.loadUsers();
  }

  getSortIcon(column: string): string {
    if (this.request.sortExpression !== column) return 'fas fa-sort text-muted';
    return this.request.sortDirection === APP_CONSTANTS.SORTS.ASC ? 'fas fa-sort-up' : 'fas fa-sort-down';
  }

  addUser(): void {
    this.router.navigate(['/' + ROUTE_CONSTANTS.USERS + '/add']);
  }

  editUser(id: string): void {
    this.router.navigate(['/' + ROUTE_CONSTANTS.USERS + '/edit', id]);
  }

  onPageChange(page: number): void {
    if (page < 1 || page > this.totalPages) return;
    this.request.pageNumber = page;
    this.loadUsers();
  }

  onPageSizeChange(size: number): void {
    this.request.pageSize = size;
    this.request.pageNumber = 1; // Reset to first page
    this.loadUsers();
  }

  viewUser(id: string): void {
    this.viewLoading = true;
    this.selectedUser = null;

    this.userService.getById(id).subscribe({
      next: (res) => {
        this.viewLoading = false;
        if (res.success && res.data) {
          this.selectedUser = res.data;
        } else {
          alert(APP_CONSTANTS.MESSAGES.USER_FETCH_ERROR);
        }
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.viewLoading = false;
        alert(APP_CONSTANTS.MESSAGES.USER_FETCH_GENERAL_ERROR);
        this.cdr.detectChanges();
      }
    });
  }

  closeViewModal(): void {
    this.selectedUser = null;
    this.cdr.detectChanges();
  }

  openToggleModal(user: UserResponseModel): void {
    this.userToToggle = user;
    this.cdr.detectChanges();
  }

  confirmToggle(): void {
    if (!this.userToToggle) return;

    this.toggling = true;
    this.userService.delete(this.userToToggle.userId).subscribe({
      next: (res) => {
        this.toggling = false;
        this.userToToggle = null;
        if (res.success) {
          this.loadUsers();
        } else {
          alert(res.message);
        }
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.toggling = false;
        this.userToToggle = null;
        alert(APP_CONSTANTS.MESSAGES.USER_STATUS_UPDATE_ERROR);
        this.cdr.detectChanges();
      }
    });
  }

  closeToggleModal(): void {
    this.userToToggle = null;
    this.cdr.detectChanges();
  }

  clearSearch(): void {
    this.searchForm.reset({
      searchText: '',
      role: null,
      fromDate: null,
      toDate: null
    }, { emitEvent: false });

    // Reset request filters while keeping pagination/sort
    this.request = {
      ...this.request,
      searchText: undefined,
      role: undefined,
      fromDate: undefined,
      toDate: undefined,
      emailId: undefined,
      firstName: undefined,
      lastName: undefined
    };

    this.loadUsers();
  }

  getMinHeight(): string {
    const rowHeight = 36;
    const headerHeight = 38;
    // Show at least 10 rows of space, but never more than the current pageSize allows
    const displayRows = Math.min(this.request.pageSize!, Math.max(this.users.length, 10));
    return `${(displayRows * rowHeight) + headerHeight}px`;
  }

  getRoleLabel(roleValue: number): string {
    const key = this.userRoles.find(r => r.value === roleValue)?.label;
    return key ? this.translocoService.translate(key) : 'Unknown';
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
    const csvRequest: UserGetAllRequestModel = {
      ...this.request,
      pageNumber: 1,
      pageSize: 10000 
    };

    this.exportLoading = true;
    this.userService.getAll(csvRequest).pipe(
      finalize(() => {
        this.exportLoading = false;
        this.cdr.detectChanges();
      })
    ).subscribe({
      next: (res: any) => {
        if (res.success && res.data) {
          const pagedData = res.data as any;
          const allData = pagedData.items || pagedData.Items || [];

          const headers = [
            this.translocoService.translate('USER_FORM.EMAIL_ADDRESS'),
            this.translocoService.translate('USER_FORM.FIRST_NAME'),
            this.translocoService.translate('USER_FORM.LAST_NAME'),
            this.translocoService.translate('ROLE_NAME'),
            this.translocoService.translate('STATUS')
          ];
          const rows = allData.map((u: any) => [
            u.emailId,
            u.firstName,
            u.lastName || '',
            this.getRoleLabel(u.role),
            u.isActive ? this.translocoService.translate('ACTIVE') : this.translocoService.translate('INACTIVE')
          ]);

          CsvExport.exportTable({
            title: this.translocoService.translate('USERS'),
            filename: 'User_List',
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
    const printRequest: UserGetAllRequestModel = {
      ...this.request,
      pageNumber: 1,
      pageSize: 10000 
    };

    this.exportLoading = true;
    this.userService.getAll(printRequest).pipe(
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

  private generatePDF(data: UserResponseModel[]): void {
    const t = this.translocoService;
    
    // Translate headers
    const head = [[
      t.translate('FULL_NAME'),
      t.translate('EMAIL'),
      t.translate('ROLE_NAME'),
      t.translate('STATUS')
    ]];
    
    // Translate body content (Roles and Statuses)
    const body = data.map(u => [
      `${u.firstName} ${u.lastName || ''}`.trim(),
      u.emailId,
      t.translate(this.getRoleLabel(u.role)),
      t.translate(u.isActive ? 'ACTIVE' : 'INACTIVE')
    ]);

    PdfExport.exportTable({
      title: t.translate('USERS'),
      filename: 'User_Report',
      head: head,
      body: body,
      lang: t.getActiveLang(),
      columnStyles: {
        2: { halign: 'center' }, // Role
        3: { halign: 'center' }  // Status
      }
    });
  }
}
