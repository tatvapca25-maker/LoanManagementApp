import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges, ChangeDetectorRef, OnDestroy, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { LoanListDto, PaymentRequestDto, PaymentDetail } from '@models/loan.model';
import { LoanService } from '@services/loan.service';
import { APP_CONSTANTS } from '@constants/app.constants';
import { Calculations } from '@utils/calculations.util';
import { Subject, takeUntil, finalize } from 'rxjs';
import { TranslocoService, TranslocoModule } from '@ngneat/transloco';

@Component({
  selector: 'app-loan-payment',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, TranslocoModule],
  templateUrl: './loan-payment.html',
  styleUrl: './loan-payment.css'
})
export class LoanPaymentComponent implements OnChanges, OnDestroy {
  @Input() loan: LoanListDto | null = null;
  @Input() showModal: boolean = false;
  @Output() onClosed = new EventEmitter<void>();
  @Output() onSaved = new EventEmitter<void>();
  @ViewChild('paymentDateInput') paymentDateInput!: ElementRef;

  private destroy$ = new Subject<void>();

  paymentForm: FormGroup;
  submitting = false;
  errorMessage = '';
  interestAmount: number = 0;
  totalDue: number = 0;
  daysDifference: number = 0;
  principalPaid: number = 0;
  remainingBalance: number = 0;
  transactions: PaymentDetail[] = [];
  loadingTransactions = false;

  minDate: string = '';
  maxDate: string = '';

  paymentModes = APP_CONSTANTS.PAYMENT_MODES;

  constructor(
    private fb: FormBuilder,
    private loanService: LoanService,
    private cdr: ChangeDetectorRef,
    private translocoService: TranslocoService
  ) {
    const max = new Date();
    max.setFullYear(max.getFullYear() + 100);
    this.maxDate = max.toISOString().substring(0, 10);
    this.paymentForm = this.fb.group({
      paymentDate: ['', [Validators.required, this.dateValidator.bind(this)]],
      paymentMode: ['Cash', Validators.required],
      interestPaid: [{ value: 0, disabled: true }, [Validators.required, Validators.min(0)]],
      paymentAmount: ['', [Validators.required, Validators.min(0), this.paymentAmountValidator.bind(this)]],
      referenceNo: ['', [Validators.maxLength(100)]]
    });

    this.paymentForm.get('paymentDate')?.valueChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.calculateInterest();
        this.updateFinancialSummary();
        this.cdr.detectChanges();
      });

    this.paymentForm.get('paymentAmount')?.valueChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.updateFinancialSummary();
        this.cdr.detectChanges();
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['showModal']?.currentValue === true && this.loan) {
      const start = new Date(this.loan.startDate);
      this.minDate = `${start.getFullYear()}-${(start.getMonth() + 1).toString().padStart(2, '0')}-${start.getDate().toString().padStart(2, '0')}`;
      this.resetForm();
      this.calculateInterest();
      this.loadTransactions();
      this.cdr.detectChanges();
      
      // Auto-focus the date input when modal opens
      setTimeout(() => {
        this.paymentDateInput?.nativeElement?.focus();
      }, 100);
    }
  }

  loadTransactions(): void {
    if (!this.loan) {
      this.loadingTransactions = false;
      return;
    }

    this.loadingTransactions = true;
    this.loanService.getPayments(this.loan.loanId)
      .pipe(
        takeUntil(this.destroy$),
        finalize(() => {
          this.loadingTransactions = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: (res) => {
          if (res.success && res.data) {
            const data = res.data as any;
            // Handle both direct array and PagedList structures
            this.transactions = Array.isArray(data) ? data : (data.items || data.Items || []);
          } else {
            this.transactions = [];
          }
        },
        error: (err) => {
          console.error('Error fetching transactions:', err);
          this.transactions = [];
        }
      });
  }

  resetForm(): void {
    this.paymentForm.get('paymentDate')?.setValue(new Date().toISOString().substring(0, 10));
    this.paymentForm.get('paymentMode')?.setValue('Cash');
    this.paymentForm.get('interestPaid')?.setValue('');
    this.paymentForm.get('paymentAmount')?.setValue('');
    this.paymentForm.get('referenceNo')?.setValue('');
    this.interestAmount = 0;
    this.errorMessage = '';

    this.paymentForm.markAsPristine();
    this.paymentForm.markAsUntouched();

    this.cdr.detectChanges();
  }

  calculateInterest(): void {
    if (!this.loan) return;

    const endDate = this.paymentForm.get('paymentDate')?.value || new Date().toISOString().substring(0, 10);

    this.interestAmount = Calculations.InterestAmountToBePaid(
      this.loan.outstandingPrincipal || this.loan.principalAmount,
      this.loan.interestRate,
      this.loan.startDate,
      endDate,
      this.loan.isFirstInstallment
    );

    this.daysDifference = Calculations.CalculateDays(
      this.loan.startDate,
      endDate,
      this.loan.isFirstInstallment
    );

    const currentAmount = this.paymentForm.get('paymentAmount')?.value;
    
    // Update interestPaid field (always tied to the date)
    this.paymentForm.get('interestPaid')?.setValue(this.interestAmount.toFixed(2), { emitEvent: false });

    // Only default paymentAmount if it hasn't been set by the user yet
    if (currentAmount === null || currentAmount === undefined || currentAmount === '' || Number(currentAmount) === 0) {
      this.paymentForm.get('paymentAmount')?.setValue(this.interestAmount, { emitEvent: false });
    }

    this.updateFinancialSummary();
    this.paymentForm.get('paymentAmount')?.updateValueAndValidity();
  }

  updateFinancialSummary(): void {
    if (!this.loan) return;

    const paidAmount = Number(this.paymentForm.get('paymentAmount')?.value) || 0;
    const summary = Calculations.CalculateFinancialSummary(
      this.loan.outstandingPrincipal,
      this.interestAmount,
      paidAmount
    );

    this.principalPaid = summary.principalPaid;
    this.totalDue = summary.totalDue;
    this.remainingBalance = summary.remainingBalance;
  }

  paymentAmountValidator(control: any) {
    if (control.value === null || control.value === undefined || control.value === '' || !this.loan) return null;
    const amount = Number(control.value);
    const roundedAmount = Math.round(amount * 100) / 100;

    // Force numeric conversion to avoid string concatenation issues
    const outstanding = Number(this.loan.outstandingPrincipal || this.loan.principalAmount) || 0;
    const interest = Number(this.interestAmount) || 0;
    const totalDue = outstanding + interest;

    // If amount is 0, return required error as requested
    if (roundedAmount <= 0) {
      return { required: true };
    }

    // Minimum check: Must cover at least the interest
    const minRequired = Number(interest);
    if (roundedAmount < minRequired) {
      return { minInterest: true };
    }

    // Maximum check: Cannot exceed total due (Principal + Interest)
    if (roundedAmount > totalDue + 0.01) {
      return { maxAmount: true };
    }

    return null;
  }

  dateValidator(control: any) {
    if (!control.value || !this.loan) return null;
    
    const paymentDate = new Date(control.value);
    paymentDate.setHours(0, 0, 0, 0);

    const startDate = new Date(this.loan.startDate);
    startDate.setHours(0, 0, 0, 0);

    // Basic validity check
    if (isNaN(paymentDate.getTime()) || paymentDate.getFullYear() < 1900) {
      return { invalidDate: true };
    }

    // Future check (max 100 years)
    const maxLimit = new Date();
    maxLimit.setFullYear(maxLimit.getFullYear() + 100);
    if (paymentDate > maxLimit) {
      return { tooFarInFuture: true };
    }

    // Comparison with start date - allowing same day by checking time difference
    const diffInMs = paymentDate.getTime() - startDate.getTime();
    if (diffInMs < -1000) { // Allowing 1 second leeway for same-day
      return { dateBeforeStart: true };
    }
    
    return null;
  }


  close(): void {
    this.onClosed.emit();
  }

  save(): void {
    if (this.paymentForm.invalid || !this.loan) {
      this.paymentForm.markAllAsTouched();
      return;
    }

    this.submitting = true;
    this.errorMessage = '';

    const payload: PaymentRequestDto = {
      loanId: this.loan.loanId,
      interestPaid: this.interestAmount,
      paymentAmount: Number(this.paymentForm.get('paymentAmount')?.value) || 0,
      paymentDate: this.paymentForm.get('paymentDate')?.value,
      paymentMode: this.paymentForm.get('paymentMode')?.value,
      referenceNo: this.paymentForm.get('referenceNo')?.value,
      loanStartDate: this.loan.startDate
    };

    this.loanService.addPayment(payload).subscribe({
      next: (res) => {
        this.submitting = false;
        if (res && res.success) {
          this.onSaved.emit();
        } else {
          this.errorMessage = res?.message || this.translocoService.translate('LOAN.PAYMENT.SAVE_ERROR');
        }
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.submitting = false;
        this.errorMessage = err?.error?.message || this.translocoService.translate('LOAN.PAYMENT.SAVE_ERROR');
        this.cdr.detectChanges();
        console.error('Payment Save Error:', err);
      }
    });
  }
}
