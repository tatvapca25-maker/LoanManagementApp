import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router, ActivatedRoute } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import { finalize } from 'rxjs';
import { TranslocoService, TranslocoModule } from '@ngneat/transloco';
import { UserService } from '@services/user.service';
import { UserRole, UserUpsertModel, LanguageCode } from '@models/user.model';
import { APP_CONSTANTS } from '@constants/app.constants';
import { UI_CONSTANTS } from '@constants/ui.constants';
import { ROUTE_CONSTANTS } from '@constants/route.constants';

@Component({
  selector: 'app-user-form',
  standalone: true,
  imports: [CommonModule, RouterModule, ReactiveFormsModule, TranslocoModule],
  templateUrl: './user-form.html',
  styleUrl: './user-form.css'
})
export class UserFormComponent implements OnInit {
  userForm: FormGroup;
  isEdit = false;
  userId?: string;
  loading = false;
  submitting = false;
  showSuccessModal = false;
  successMessage = '';
  errorMessage = '';

  userRoles = UI_CONSTANTS.USER_ROLES.filter(r => r.value !== UserRole.Customer);
  languages = UI_CONSTANTS.LANGUAGES;

  constructor(
    private fb: FormBuilder,
    private userService: UserService,
    private router: Router,
    private route: ActivatedRoute,
    private cdr: ChangeDetectorRef,
    private translocoService: TranslocoService
  ) {
    this.userForm = this.fb.group({
      emailId: ['', [Validators.required, Validators.email, Validators.maxLength(150)]],
      firstName: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(50)]],
      lastName: ['', [Validators.maxLength(50)]],
      role: [UserRole.Operator, [Validators.required]],
      languageCode: [LanguageCode.en, [Validators.required]],
      password: ['', [Validators.required, Validators.minLength(6), Validators.maxLength(15)]],
      confirmPassword: ['', [Validators.required]]
    }, { validators: this.passwordMatchValidator() });
  }

  passwordMatchValidator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const password = control.get('password')?.value;
      const confirmPassword = control.get('confirmPassword')?.value;

      if (password && confirmPassword && password !== confirmPassword) {
        control.get('confirmPassword')?.setErrors({ passwordMismatch: true });
        return { passwordMismatch: true };
      }
      return null;
    };
  }


  ngOnInit(): void {
    this.userId = this.route.snapshot.params['id'];
    this.isEdit = !!this.userId;

    if (this.isEdit && this.userId) {
      this.loadUser();
      // Password is not required for Edit, unless we want to change it
      this.userForm.get('password')?.clearValidators();
      this.userForm.get('password')?.updateValueAndValidity();
      this.userForm.get('confirmPassword')?.clearValidators();
      this.userForm.get('confirmPassword')?.updateValueAndValidity();
    }
  }

  loadUser(): void {
    if (!this.userId) return;

    this.loading = true;
    this.userService.getById(this.userId).subscribe({
      next: (res) => {
        this.loading = false;
        if (res.success && res.data) {
          const user = res.data;
          this.userForm.patchValue({
            emailId: user.emailId,
            firstName: user.firstName,
            lastName: user.lastName,
            role: user.role,
            languageCode: user.languageCode
          });
        }
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error loading user:', err);
        this.errorMessage = this.translocoService.translate('MESSAGES.USER_LOAD_ERROR');
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }


  onSubmit(): void {
    if (this.userForm.invalid) {
      this.userForm.markAllAsTouched();
      return;
    }

    this.submitting = true;
    this.errorMessage = ''; // Clear previous error
    const formData = this.userForm.value;
    const request: UserUpsertModel = {
      userId: this.userId,
      emailId: formData.emailId,
      firstName: formData.firstName,
      lastName: formData.lastName,
      role: Number(formData.role),
      languageCode: Number(formData.languageCode),
      password: formData.password || ''
    };

    this.userService.addEdit(request).pipe(
      finalize(() => {
        this.submitting = false;
        this.cdr.detectChanges();
      })
    ).subscribe({
      next: (res: any) => {

        if (res.success) {
          this.successMessage = this.isEdit
            ? this.translocoService.translate('MESSAGES.USER_UPDATED')
            : this.translocoService.translate('MESSAGES.USER_ADDED');
          this.showSuccessModal = true;
          this.cdr.detectChanges();

          // Auto-close after 2 seconds
          setTimeout(() => {
            if (this.showSuccessModal) {
              this.onSuccessModalClose();
            }
          }, APP_CONSTANTS.POPUP_DURATION);
        } else {
          this.errorMessage = res.message || this.translocoService.translate('MESSAGES.USER_SAVE_ERROR');
        }
      },
      error: (err) => {
        this.errorMessage = this.translocoService.translate('MESSAGES.NETWORK_ERROR');
      }
    });
  }

  onSuccessModalClose(): void {
    this.showSuccessModal = false;
    this.router.navigate(['/' + ROUTE_CONSTANTS.USERS]);
  }
}
