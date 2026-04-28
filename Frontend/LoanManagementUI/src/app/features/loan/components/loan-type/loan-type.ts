import { Component, OnInit, ChangeDetectorRef, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { LoanService } from '@services/loan.service';
import { AuthService } from '@services/auth.service';
import { LoanType } from '@models/loan.model';
import { finalize } from 'rxjs';

import { TranslocoModule, TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'app-loan-type',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, TranslocoModule],
  templateUrl: './loan-type.html',
  styleUrl: './loan-type.css'
})
export class LoanTypeComponent implements OnInit, OnDestroy {
  loanTypes: LoanType[] = [];
  loading = false;
  submitting = false;
  errorMessage = '';
  isAdmin = false;

  // Modal state
  showModal = false;
  isEdit = false;
  loanTypeForm: FormGroup;

  // Success message state
  showSuccessModal = false;
  successMessage = '';
  private successTimer: any;

  constructor(
    private loanService: LoanService,
    private authService: AuthService,
    private fb: FormBuilder,
    private cdr: ChangeDetectorRef,
    private translocoService: TranslocoService
  ) {
    this.isAdmin = this.authService.isAdmin();
    this.loanTypeForm = this.fb.group({
      loanTypeId: [0],
      name: ['', [Validators.required, Validators.maxLength(50)]],
      description: ['', [Validators.maxLength(255)]]
    });
  }

  ngOnInit(): void {
    this.loadLoanTypes();
  }

  ngOnDestroy(): void {
    if (this.successTimer) {
      clearTimeout(this.successTimer);
    }
  }

  loadLoanTypes(): void {
    this.loading = true;
    this.loanService.getLoanTypes().pipe(
      finalize(() => {
        this.loading = false;
        this.cdr.detectChanges();
      })
    ).subscribe({
      next: (res: any) => {
        if (res.success && res.data) {
          // Handle both direct array and paginated response
          this.loanTypes = res.data.items || res.data.Items || (Array.isArray(res.data) ? res.data : []);
        }
      },
      error: (err) => {
        console.error('Error loading loan types:', err);
      }
    });
  }

  openAddModal(): void {
    this.isEdit = false;
    this.loanTypeForm.reset({ loanTypeId: 0, name: '', description: '' });
    this.showModal = true;
    this.errorMessage = '';
  }

  openEditModal(loanType: LoanType): void {
    this.isEdit = true;
    this.loanTypeForm.patchValue(loanType);
    this.showModal = true;
    this.errorMessage = '';
  }

  closeModal(): void {
    this.showModal = false;
  }

  onSubmit(): void {
    if (this.loanTypeForm.invalid) {
      this.loanTypeForm.markAllAsTouched();
      return;
    }

    this.submitting = true;
    const data = this.loanTypeForm.value;

    const request = this.isEdit
      ? this.loanService.updateLoanType(data)
      : this.loanService.addLoanType(data);

    request.pipe(
      finalize(() => {
        this.submitting = false;
        this.cdr.detectChanges();
      })
    ).subscribe({
      next: (res) => {
        if (res.success) {
          this.successMessage = this.isEdit 
            ? this.translocoService.translate('MESSAGES.LOAN_TYPE_UPDATED') 
            : this.translocoService.translate('MESSAGES.LOAN_TYPE_ADDED');
          this.showSuccessModal = true;

          if (this.successTimer) clearTimeout(this.successTimer);
          this.successTimer = setTimeout(() => {
            this.closeSuccessModal();
            this.cdr.detectChanges();
          }, 2000);

          this.closeModal();
          this.loadLoanTypes();
        } else {
          this.errorMessage = res.message || this.translocoService.translate('MESSAGES.SAVE_ERROR');
        }
      },
      error: (err) => {
        this.errorMessage = this.translocoService.translate('MESSAGES.NETWORK_ERROR');
      }
    });
  }

  closeSuccessModal(): void {
    if (this.successTimer) clearTimeout(this.successTimer);
    this.showSuccessModal = false;
  }
}
