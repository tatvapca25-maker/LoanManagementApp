import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { finalize } from 'rxjs';


import { CustomerService } from '@services/customer.service';
import { AuthService } from '@services/auth.service';
import { CustomerResponseDto, CustomerUpsertModel, LanguageCode } from '@models/customer.model';
import { UI_CONSTANTS } from '@constants/ui.constants';
import { TranslocoModule, TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'app-customer-profile',
  standalone: true,
  imports: [CommonModule, RouterModule, ReactiveFormsModule, TranslocoModule],

  templateUrl: './customer-profile.html',
  styleUrl: './customer-profile.css'
})
export class CustomerProfileComponent implements OnInit {
  profileForm: FormGroup;
  loading = false;
  submitting = false;
  customer: CustomerResponseDto | null = null;
  
  successMessage = '';
  errorMessage = '';
  languages = UI_CONSTANTS.LANGUAGES;

  constructor(
    private fb: FormBuilder,
    private customerService: CustomerService,
    private authService: AuthService,
    private cdr: ChangeDetectorRef,
    private router: Router,
    private transloco: TranslocoService
  ) {
    this.profileForm = this.fb.group({
      fullName: ['', [
        Validators.required, 
        Validators.minLength(3), 
        Validators.maxLength(250)
      ]],
      mobile: ['', [Validators.required, Validators.pattern('^[0-9]{10}$')]],
      city: ['', [Validators.required]],
      address: ['', [Validators.required, Validators.maxLength(500)]],
      languageCode: [LanguageCode.en, [Validators.required]]
    });
  }

  ngOnInit(): void {
    const user = (this.authService as any).userSubject?.value;
    if (user && user.userId) {
      this.loadProfile(user.userId);
    } else {
      this.router.navigate(['/customer/login']);
    }
  }

  loadProfile(customerId: string): void {
    this.loading = true;
    this.customerService.getById(customerId).pipe(
      finalize(() => {
        this.loading = false;
        this.cdr.detectChanges();
      })
    ).subscribe({
      next: (res) => {
        if (res.success && res.data) {
          this.customer = res.data;
          this.profileForm.patchValue({
            fullName: res.data.fullName,
            mobile: res.data.mobile,
            city: res.data.city,
            address: res.data.address,
            languageCode: res.data.languageCode
          });
          this.profileForm.disable();
        }
      },
      error: (err) => {
        console.error('Error loading profile:', err);
        this.errorMessage = this.transloco.translate('CUSTOMER_PROFILE.LOAD_ERROR');
      }
    });
  }

  onSave(): void {
    if (this.profileForm.invalid || !this.customer) {
      this.profileForm.markAllAsTouched();
      return;
    }

    this.submitting = true;
    this.errorMessage = '';
    this.successMessage = '';
    
    const formData = this.profileForm.value;
    const request: CustomerUpsertModel = {
      customerId: this.customer.customerId,
      fullName: formData.fullName,
      mobile: formData.mobile,
      city: formData.city,
      address: formData.address,
      languageCode: formData.languageCode
    };

    this.customerService.addEdit(request, this.customer.customerId).pipe(
      finalize(() => {
        this.submitting = false;
        this.cdr.detectChanges();
      })
    ).subscribe({
      next: (res) => {
        if (res.success) {
          this.successMessage = this.transloco.translate('CUSTOMER_PROFILE.UPDATE_SUCCESS');
          
          // Sync changes to local session and apply language immediately
          this.authService.updateLocalUser({
            firstName: request.fullName.split(' ')[0],
            languageCode: request.languageCode
          });
          
          const lang = request.languageCode === LanguageCode.hi ? 'hi' : 'en';
          // Use LanguageService to update UI
          this.authService.languageService.changeLanguage(lang);
          
          setTimeout(() => {
            this.successMessage = '';
            this.cdr.detectChanges();
          }, 3000);

          this.profileForm.markAsPristine();
        } else {
          this.errorMessage = res.message || this.transloco.translate('CUSTOMER_PROFILE.SAVE_ERROR');
        }
      },
      error: (err) => {
         this.errorMessage = this.transloco.translate('MESSAGES.NETWORK_ERROR');
      }
    });
  }

  goBack(): void {
    this.router.navigate(['/customer/dashboard']);
  }
}
