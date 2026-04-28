import { Component, ChangeDetectorRef, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '@services/auth.service';
import { ROUTE_CONSTANTS } from '@constants/route.constants';

import { TranslocoModule } from '@ngneat/transloco';

@Component({
  selector: 'app-customer-login',
  standalone: true,
  imports: [CommonModule, RouterModule, ReactiveFormsModule, TranslocoModule],
  templateUrl: './customer-login.html',
  styleUrl: './customer-login.css',
})
export class CustomerLoginComponent implements OnDestroy {
  mobileForm: FormGroup;
  otpForm: FormGroup;
  otpSent = false;
  isLoading = false;
  errorMessage = '';
  successMessage = '';
  resendCooldown = 0;
  private cooldownInterval: any;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {
    this.mobileForm = this.fb.group({
      mobile: ['', [Validators.required, Validators.pattern('^[0-9]{10,15}$')]],
    });
    this.otpForm = this.fb.group({
      otp: ['', [Validators.required, Validators.minLength(4), Validators.maxLength(8)]],
    });
  }

  onSendOtp(): void {
    if (this.mobileForm.invalid) {
      this.mobileForm.markAllAsTouched();
      return;
    }
    this.isLoading = true;
    this.errorMessage = '';
    const mobile = this.mobileForm.value.mobile;

    this.authService.sendOtp(mobile).subscribe({
      next: (res) => {
        this.isLoading = false;

        if (res.success) {
          this.otpSent = true;
          this.successMessage = 'OTP sent to your registered mobile number.';
          this.startCooldown();
        } else {
          this.errorMessage = res.message || 'Failed to send OTP. Please try again.';
        }
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.isLoading = false;
        console.error('Send OTP error:', err);
        this.errorMessage =
          err?.error?.message ||
          err?.error?.title ||
          err?.message ||
          (typeof err === 'string' ? err : 'Failed to send OTP. Please try again.');
        this.cdr.detectChanges();
      },
    });
  }

  onVerifyOtp(): void {
    if (this.otpForm.invalid) {
      this.otpForm.markAllAsTouched();
      return;
    }
    this.isLoading = true;
    this.errorMessage = '';
    const mobile = this.mobileForm.value.mobile;
    const otp = this.otpForm.value.otp;

    this.authService.verifyOtp(mobile, otp).subscribe({
      next: () => {
        this.isLoading = false;
        this.router.navigate([ROUTE_CONSTANTS.CUSTOMER_DASHBOARD]);
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.isLoading = false;
        this.errorMessage = err?.error?.message || err || 'Invalid OTP. Please try again.';
        this.cdr.detectChanges();
      },
    });
  }

  onResendOtp(): void {
    if (this.resendCooldown > 0) return;
    this.otpForm.reset();
    this.successMessage = '';
    this.errorMessage = '';
    this.onSendOtp();
  }

  startCooldown(): void {
    this.resendCooldown = 50;
    if (this.cooldownInterval) {
      clearInterval(this.cooldownInterval);
    }
    this.cooldownInterval = setInterval(() => {
      this.resendCooldown--;
      this.cdr.detectChanges();
      if (this.resendCooldown <= 0) {
        clearInterval(this.cooldownInterval);
        this.cooldownInterval = null;
      }
    }, 1000);
  }

  ngOnDestroy(): void {
    if (this.cooldownInterval) {
      clearInterval(this.cooldownInterval);
    }
  }
}
