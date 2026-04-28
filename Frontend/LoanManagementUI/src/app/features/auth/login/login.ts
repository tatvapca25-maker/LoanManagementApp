import { Component, ChangeDetectorRef } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '@services/auth.service';
import { ROUTE_CONSTANTS } from '@constants/route.constants';
import { APP_CONSTANTS } from '@constants/app.constants';
import { CommonModule } from '@angular/common';

import { TranslocoModule } from '@ngneat/transloco';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [RouterModule, ReactiveFormsModule, CommonModule, TranslocoModule],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  loginForm: FormGroup;
  errorMessage: string = '';
  isLoading: boolean = false;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {
    this.loginForm = this.fb.group({
      emailId: ['', [Validators.required, Validators.email, Validators.minLength(3), Validators.maxLength(150)]],
      password: ['', [Validators.required, Validators.minLength(6), Validators.maxLength(15)]],
    });
  }

  onSubmit(): void {
    if (this.loginForm.valid) {
      this.isLoading = true;
      this.errorMessage = '';

      this.authService.login(this.loginForm.value).subscribe({
        next: () => {

          this.isLoading = false;
          this.router.navigate([ROUTE_CONSTANTS.DASHBOARD]);
          this.cdr.detectChanges();
        },
        error: (err) => {
          this.isLoading = false;

          if (err.status === 401) {
            this.errorMessage = APP_CONSTANTS.MESSAGES.INVALID_CREDENTIALS;
          } else if (typeof err === 'string') {
            this.errorMessage = err;
          } else {
            this.errorMessage = err.error?.message || err.message || APP_CONSTANTS.MESSAGES.LOGIN_FAILED;
          }

          this.cdr.detectChanges();
        },
      });
    } else {
      this.loginForm.markAllAsTouched();
    }
  }
}
