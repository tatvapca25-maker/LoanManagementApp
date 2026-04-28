import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router, ActivatedRoute } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { finalize, debounceTime, distinctUntilChanged, switchMap, of } from 'rxjs';
import { TranslocoService, TranslocoModule } from '@ngneat/transloco';
import { CustomerService } from '@services/customer.service';
import { CustomerUpsertModel, LanguageCode } from '@models/customer.model';
import { APP_CONSTANTS } from '@constants/app.constants';
import { UI_CONSTANTS } from '@constants/ui.constants';
import { ROUTE_CONSTANTS } from '@constants/route.constants';

@Component({
  selector: 'app-customer-form',
  standalone: true,
  imports: [CommonModule, RouterModule, ReactiveFormsModule, TranslocoModule],
  templateUrl: './customer-form.html',
  styleUrl: './customer-form.css'
})
export class CustomerFormComponent implements OnInit {
  customerForm: FormGroup;
  isEdit = false;
  customerId?: string;
  loading = false;
  submitting = false;
  showSuccessModal = false;
  successMessage = '';
  errorMessage = '';
  citySuggestions: string[] = [];
  isSearchingCities = false;
  languages = UI_CONSTANTS.LANGUAGES;

  constructor(
    private fb: FormBuilder,
    private customerService: CustomerService,
    private router: Router,
    private route: ActivatedRoute,
    private cdr: ChangeDetectorRef,
    private translocoService: TranslocoService
  ) {
    this.customerForm = this.fb.group({
      fullName: ['', [
        Validators.required, 
        Validators.maxLength(250)
      ]],
      mobile: ['', [Validators.required, Validators.pattern('^[0-9]{10,15}$'), Validators.maxLength(15)]],
      address: ['', [Validators.maxLength(255)]],
      city: ['', [Validators.maxLength(150)]],
      languageCode: [LanguageCode.en, [Validators.required]]
    });
  }

  ngOnInit(): void {
    this.customerId = this.route.snapshot.params['id'];
    this.isEdit = !!this.customerId;

    if (this.isEdit && this.customerId) {
      this.loadCustomer();
    }

    this.setupCitySearch();
  }

  private setupCitySearch(): void {
    this.customerForm.get('city')?.valueChanges.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      switchMap(value => {
        if (!value || value.length < 2) {
          this.citySuggestions = [];
          return of([]);
        }
        this.isSearchingCities = true;
        return this.customerService.searchCities(value).pipe(
          finalize(() => {
            this.isSearchingCities = false;
            this.cdr.detectChanges();
          })
        );
      })
    ).subscribe({
      next: (cities) => {
        this.citySuggestions = cities;
        this.cdr.detectChanges();
      },
      error: () => {
        this.citySuggestions = [];
        this.cdr.detectChanges();
      }
    });
  }

  selectCity(city: string): void {
    this.customerForm.get('city')?.setValue(city, { emitEvent: false });
    this.citySuggestions = [];
    this.cdr.detectChanges();
  }

  loadCustomer(): void {
    if (!this.customerId) return;
    this.loading = true;
    this.customerService.getById(this.customerId).subscribe({
      next: (res) => {
        this.loading = false;
        if (res.success && res.data) {
          const customer = res.data;
          this.customerForm.patchValue({
            ...customer
          }, { emitEvent: false });

          if (!customer.isActive) {
            this.customerForm.disable();
          }
        }
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.loading = false;
        this.errorMessage = this.translocoService.translate('MESSAGES.CUSTOMER_LOAD_ERROR');
        this.cdr.detectChanges();
      }
    });
  }

  onSubmit(): void {
    if (this.customerForm.invalid) {
      this.customerForm.markAllAsTouched();
      return;
    }

    this.submitting = true;
    this.errorMessage = '';
    const request: CustomerUpsertModel = {
      ...this.customerForm.value,
      languageCode: Number(this.customerForm.value.languageCode),
      customerId: this.customerId
    };

    this.customerService.addEdit(request, this.customerId).pipe(
      finalize(() => {
        this.submitting = false;
        this.cdr.detectChanges();
      })
    ).subscribe({
      next: (res) => {
        if (res.success) {
          this.successMessage = this.isEdit 
            ? this.translocoService.translate('MESSAGES.CUSTOMER_UPDATED') 
            : this.translocoService.translate('MESSAGES.CUSTOMER_ADDED');
          this.showSuccessModal = true;
          this.cdr.detectChanges();

          // Auto-close after 2 seconds
          setTimeout(() => {
            if (this.showSuccessModal) {
              this.onSuccessModalClose();
            }
          }, APP_CONSTANTS.POPUP_DURATION);
        } else {
          this.errorMessage = res.message || this.translocoService.translate('MESSAGES.SAVE_ERROR');
        }
      },
      error: (err) => {
        this.errorMessage = this.translocoService.translate('MESSAGES.NETWORK_ERROR');
      }
    });
  }

  onSuccessModalClose(): void {
    this.showSuccessModal = false;
    this.router.navigate(['/' + ROUTE_CONSTANTS.CUSTOMERS]);
  }
}
