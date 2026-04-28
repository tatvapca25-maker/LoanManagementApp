import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router, ActivatedRoute } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { finalize } from 'rxjs';
import { TranslocoService, TranslocoModule } from '@ngneat/transloco';
import { environment } from '@env/environment';
import { LoanService } from '@services/loan.service';
import { CustomerService } from '@services/customer.service';
import { LoanRequestDto, CollateralMedia } from '@models/loan.model';
import { LoanStatus } from '@enums/loan.enum';
import { APP_CONSTANTS } from '@constants/app.constants';
import { ROUTE_CONSTANTS } from '@constants/route.constants';

@Component({
  selector: 'app-loan-form',
  standalone: true,
  imports: [CommonModule, RouterModule, ReactiveFormsModule, TranslocoModule],
  templateUrl: './loan-form.html',
  styleUrl: './loan-form.css'
})
export class LoanFormComponent implements OnInit {
  loanForm: FormGroup;
  isEdit = false;
  loanId?: string;
  loading = false;
  submitting = false;
  showSuccessModal = false;
  successMessage = '';
  accountNo = '';
  errorMessage = '';

  customers: any[] = [];
  filteredCustomers: any[] = [];
  showDropdown = false;
  selectedCustomerName = '';
  customerActiveIndex = -1;

  loanTypes: any[] = [];
  filteredLoanTypes: any[] = [];
  showLoanTypeDropdown = false;
  selectedLoanTypeName = '';
  loanTypeActiveIndex = -1;

  // File upload
  selectedFiles: File[] = [];
  existingMedia: CollateralMedia[] = [];
  fileUrlBase = environment.apiUrl.replace('/api', '');

  constructor(
    private fb: FormBuilder,
    private loanService: LoanService,
    private customerService: CustomerService,
    private router: Router,
    private route: ActivatedRoute,
    private cdr: ChangeDetectorRef,
    private sanitizer: DomSanitizer,
    private translocoService: TranslocoService
  ) {
    const now = new Date();

    this.loanForm = this.fb.group({
      customerId: ['', Validators.required],
      loanTypeId: ['', Validators.required],
      accountNumber: [{ value: '', disabled: true }, [Validators.maxLength(50)]],
      principalAmount: ['', [Validators.required, Validators.min(1)]],
      interestRate: ['', [Validators.required, Validators.min(0), Validators.max(100)]],
      startDate: [now.toISOString().split('T')[0], Validators.required],
      description: ['', [Validators.maxLength(500)]]
    });
  }

  ngOnInit(): void {
    const encryptedId = this.route.snapshot.params['id'];
    this.loanId = encryptedId;
    this.isEdit = !!this.loanId;

    if (this.isEdit) {
      this.loading = true;
      // Disable non-editable fields in Edit mode
      this.loanForm.get('customerId')?.disable();
      this.loanForm.get('loanTypeId')?.disable();
      this.loanForm.get('principalAmount')?.disable();
      this.loanForm.get('startDate')?.disable();
    }

    this.loadDependencies();
  }

  loadDependencies(): void {
    // In Edit mode, customer and loan type fields are disabled and their display
    // names come directly from the loan response — skip loading dropdown lists
    // to avoid unnecessary DB calls.
    if (this.isEdit) {
      this.loadLoan();
      return;
    }

    let requestsCompleted = 0;
    const totalRequests = 2;

    const checkComplete = () => {
      requestsCompleted++;
      if (requestsCompleted === totalRequests) {
        this.loading = false;
        // Set default loan type if available
        if (this.loanTypes && this.loanTypes.length > 0) {
          const defaultType = this.loanTypes[0];
          this.loanForm.patchValue({ loanTypeId: defaultType.loanTypeId });
          this.selectedLoanTypeName = defaultType.name;
        }
        this.cdr.detectChanges();
      }
    };

    // Load Customers (Lightweight dropdown endpoint)
    this.customerService.getDropdown().subscribe({
      next: (res) => {
        if (res.success && res.data) {
          this.customers = res.data;
          this.filteredCustomers = [...this.customers];
        }
        checkComplete();
      },
      error: () => checkComplete()
    });

    // Load Loan Types
    this.loanService.getLoanTypes().subscribe({
      next: (res) => {
        if (res.success && res.data) {
          const data = res.data as any;
          this.loanTypes = data.items || data.Items || (Array.isArray(data) ? data : []);
          this.filteredLoanTypes = [...this.loanTypes];
        }
        checkComplete();
      },
      error: () => checkComplete()
    });
  }

  loadLoan(): void {
    if (!this.loanId) {
      this.loading = false;
      return;
    }
    // This method is called from loadDependencies after core lists are ready
    this.loanService.getLoanById(this.loanId).subscribe({
      next: (res) => {
        this.loading = false;
        if (res.success && res.data) {
          const data = res.data;
          this.loanForm.patchValue({
            customerId: data.customerId,
            loanTypeId: data.loanTypeId,
            accountNumber: data.accountNumber,
            principalAmount: data.principalAmount,
            interestRate: data.interestRate,
            startDate: data.startDate ? data.startDate.toString().split('T')[0] : '',
            description: data.description
          });

          // Re-ensure readonly fields are disabled after patching
          this.loanForm.get('customerId')?.disable();
          this.loanForm.get('loanTypeId')?.disable();
          this.loanForm.get('accountNumber')?.disable();
          this.loanForm.get('principalAmount')?.disable();
          this.loanForm.get('startDate')?.disable();

          // Use names directly from the loan response instead of looking up by encrypted ID.
          // Encrypted IDs differ between API calls (DataProtection uses time-varying tokens),
          // so matching by encrypted ID against the dropdown list would always fail.
          this.selectedCustomerName = data.customerName || '';
          this.selectedLoanTypeName = data.loanTypeName || '';
          this.existingMedia = data.media || [];
        }
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.loading = false;
        this.errorMessage = this.translocoService.translate('MESSAGES.LOAN_FETCH_ERROR');
        this.cdr.detectChanges();
      }
    });
  }

  onFileSelected(event: any): void {
    const files: FileList = event.target.files;
    if (!files) return;

    for (let i = 0; i < files.length; i++) {
      if (this.selectedFiles.length + this.existingMedia.length >= APP_CONSTANTS.FILE_UPLOAD.MAX_FILES) {
        this.errorMessage = this.translocoService.translate('MESSAGES.MAX_FILES_ERROR', { count: APP_CONSTANTS.FILE_UPLOAD.MAX_FILES });
        break;
      }

      const file = files[i];
      if (file.size > APP_CONSTANTS.FILE_UPLOAD.MAX_SIZE_BYTES) {
        this.errorMessage = this.translocoService.translate('MESSAGES.FILE_SIZE_ERROR', { name: file.name });
        continue;
      }
      this.selectedFiles.push(file);
    }

    // reset input
    event.target.value = '';
    this.cdr.detectChanges();
  }

  removeFile(index: number): void {
    this.selectedFiles.splice(index, 1);
    this.cdr.detectChanges();
  }

  filterCustomers(event: any): void {
    const term = event.target.value.toLowerCase();
    this.selectedCustomerName = event.target.value;
    this.filteredCustomers = this.customers.filter(c =>
      c.fullName && c.fullName.toLowerCase().includes(term)
    );
    this.customerActiveIndex = -1;
    this.showDropdown = true;
  }

  onKeydownCustomer(event: KeyboardEvent) {
    if (!this.showDropdown) return;

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (this.customerActiveIndex < this.filteredCustomers.length - 1) {
        this.customerActiveIndex++;
      }
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (this.customerActiveIndex > 0) {
        this.customerActiveIndex--;
      }
    } else if (event.key === 'Enter') {
      event.preventDefault();
      if (this.customerActiveIndex >= 0 && this.customerActiveIndex < this.filteredCustomers.length) {
        const selected = this.filteredCustomers[this.customerActiveIndex];
        this.selectCustomer(selected);
      }
    }
  }

  toggleDropdown(): void {
    this.filteredCustomers = [...this.customers];
    this.customerActiveIndex = -1;
    this.showDropdown = !this.showDropdown;
  }

  onBlurDropdown(): void {
    setTimeout(() => {
      this.showDropdown = false;
      const currentId = this.loanForm.get('customerId')?.value;
      this.setCustomerNameById(currentId);
      this.cdr.detectChanges();
    }, 200);
  }

  selectCustomer(c: any): void {
    this.loanForm.patchValue({ customerId: c.customerId });
    this.selectedCustomerName = c.fullName;
    this.showDropdown = false;
    this.cdr.detectChanges();
  }

  setCustomerNameById(id: string): void {
    const cust = this.customers.find(c => c.customerId === id);
    if (cust) {
      this.selectedCustomerName = cust.fullName;
    } else if (!this.isEdit) {
      // Only clear in Add mode; in Edit mode encrypted IDs won't match
      // so preserve the name already set from the loan response
      this.selectedCustomerName = '';
      this.loanForm.patchValue({ customerId: '' });
    }
  }

  filterLoanTypes(event: any): void {
    const term = event.target.value.toLowerCase();
    this.selectedLoanTypeName = event.target.value;
    this.filteredLoanTypes = this.loanTypes.filter(t =>
      t.name && t.name.toLowerCase().includes(term)
    );
    this.loanTypeActiveIndex = -1;
    this.showLoanTypeDropdown = true;
  }

  onKeydownLoanType(event: KeyboardEvent) {
    if (!this.showLoanTypeDropdown) return;

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (this.loanTypeActiveIndex < this.filteredLoanTypes.length - 1) {
        this.loanTypeActiveIndex++;
      }
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (this.loanTypeActiveIndex > 0) {
        this.loanTypeActiveIndex--;
      }
    } else if (event.key === 'Enter') {
      event.preventDefault();
      if (this.loanTypeActiveIndex >= 0 && this.loanTypeActiveIndex < this.filteredLoanTypes.length) {
        const selected = this.filteredLoanTypes[this.loanTypeActiveIndex];
        this.selectLoanType(selected);
      }
    }
  }

  toggleLoanTypeDropdown(): void {
    this.filteredLoanTypes = [...this.loanTypes];
    this.loanTypeActiveIndex = -1;
    this.showLoanTypeDropdown = !this.showLoanTypeDropdown;
  }

  onBlurLoanTypeDropdown(): void {
    setTimeout(() => {
      this.showLoanTypeDropdown = false;
      const currentId = this.loanForm.get('loanTypeId')?.value;
      this.setLoanTypeNameById(currentId);
      this.cdr.detectChanges();
    }, 200);
  }

  selectLoanType(t: any): void {
    this.loanForm.patchValue({ loanTypeId: t.loanTypeId });
    this.selectedLoanTypeName = t.name;
    this.showLoanTypeDropdown = false;
    this.cdr.detectChanges();
  }

  setLoanTypeNameById(id: any): void {
    const type = this.loanTypes.find(t => t.loanTypeId == id);
    if (type) {
      this.selectedLoanTypeName = type.name;
    } else if (!this.isEdit) {
      this.selectedLoanTypeName = '';
      this.loanForm.patchValue({ loanTypeId: '' });
    }
  }

  isImage(path: string | undefined): boolean {
    if (!path) return false;
    const ext = path.split('.').pop()?.toLowerCase();
    return APP_CONSTANTS.FILE_UPLOAD.IMAGE_EXTENSIONS.includes(ext || '');
  }

  isLocalImage(file: File): boolean {
    return file.type.startsWith('image/');
  }

  getLocalImageUrl(file: File): SafeUrl {
    return this.sanitizer.bypassSecurityTrustUrl(URL.createObjectURL(file));
  }

  removeExistingMedia(index: number): void {
    this.existingMedia.splice(index, 1);
    this.cdr.detectChanges();
  }

  onSubmit(): void {
    if (this.loanForm.invalid) {
      this.loanForm.markAllAsTouched();
      return;
    }

    this.submitting = true;
    this.errorMessage = '';


    if (this.selectedFiles.length > 0) {
      // Step 1: Upload files first, then save loan with real paths
      this.loanService.uploadDocuments(this.selectedFiles).subscribe({
        next: (uploadRes) => {
          if (!uploadRes.success || !uploadRes.data) {
            this.errorMessage = uploadRes.message || this.translocoService.translate('MESSAGES.FILE_UPLOAD_FAILED');
            this.submitting = false;
            this.cdr.detectChanges();
            return;
          }
          // Build media list with real uploaded paths
          const uploadedPaths: string[] = uploadRes.data;
          const media: CollateralMedia[] = [...this.existingMedia];
          this.selectedFiles.forEach((f, idx) => {
            media.push({
              filePath: uploadedPaths[idx] ?? `${APP_CONSTANTS.FILE_UPLOAD.STORAGE_PATH}${f.name}`,
              originalName: f.name,
              displayName: f.name
            });
          });
          this.saveLoan(media);
        },
        error: () => {
          this.errorMessage = this.translocoService.translate('MESSAGES.NETWORK_ERROR');
          this.submitting = false;
          this.cdr.detectChanges();
        }
      });
    } else {
      // No new files — save directly with existing media
      this.saveLoan([...this.existingMedia]);
    }
  }

  private saveLoan(media: CollateralMedia[]): void {
    const formValues = this.loanForm.getRawValue();

    const request: LoanRequestDto = {
      loanId: this.isEdit ? this.loanId : undefined,
      customerId: formValues.customerId,
      loanTypeId: Number(formValues.loanTypeId),
      accountNumber: formValues.accountNumber,
      principalAmount: Number(formValues.principalAmount),
      interestRate: Number(formValues.interestRate),
      startDate: formValues.startDate,
      status: LoanStatus.Active,
      description: formValues.description,
      media: media
    };

    const apiCall = this.isEdit && this.loanId
      ? this.loanService.updateLoan(this.loanId, request)
      : this.loanService.addLoan(request);

    apiCall.pipe(
      finalize(() => {
        this.submitting = false;
        this.cdr.detectChanges();
      })
    ).subscribe({
      next: (res) => {
        if (res.success) {
          this.submitting = false; // Set to false here too for immediate UI update
          this.successMessage = this.isEdit 
            ? this.translocoService.translate('MESSAGES.LOAN_UPDATED') 
            : this.translocoService.translate('MESSAGES.LOAN_ADDED');
          const accNo = res.data?.accountNumber || (res.data as any)?.AccountNumber || '';
          this.accountNo = accNo ? this.translocoService.translate('MESSAGES.ACCOUNT_NO_INFO', { accNo }) : '';
          this.showSuccessModal = true;
          this.cdr.detectChanges();

          // Auto close after 2 seconds
          setTimeout(() => {
            if (this.showSuccessModal) {
              this.onSuccessModalClose();
            }
          }, APP_CONSTANTS.POPUP_DURATION);
        } else {
          this.errorMessage = res.message || this.translocoService.translate('MESSAGES.SAVE_ERROR');
        }
      },
      error: () => {
        this.submitting = false;
        this.errorMessage = this.translocoService.translate('MESSAGES.NETWORK_ERROR');
        this.cdr.detectChanges();
      }
    });
  }

  onSuccessModalClose(): void {
    this.showSuccessModal = false;
    this.router.navigate([`/${ROUTE_CONSTANTS.LOANS}`]);
  }
}
