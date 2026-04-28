import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { finalize, take } from 'rxjs';
import { UserService } from '@services/user.service';
import { AuthService } from '@services/auth.service';
import { UserResponseModel, UserUpsertModel, LanguageCode } from '@models/user.model';
import { UI_CONSTANTS } from '@constants/ui.constants';
import { TranslocoModule, TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, RouterModule, ReactiveFormsModule, TranslocoModule],
  templateUrl: './profile.html',
  styleUrl: './profile.css'
})
export class ProfileComponent implements OnInit {
  profileForm: FormGroup;
  loading = false;
  submitting = false;
  user: UserResponseModel | null = null;

  successMessage = '';
  errorMessage = '';
  languages = UI_CONSTANTS.LANGUAGES;

  constructor(
    private fb: FormBuilder,
    private userService: UserService,
    private authService: AuthService,
    private cdr: ChangeDetectorRef,
    private router: Router,
    private translocoService: TranslocoService
  ) {
    this.profileForm = this.fb.group({
      firstName: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(50)]],
      lastName: ['', [Validators.required, Validators.maxLength(50)]],
      emailId: [{ value: '', disabled: true }],
      role: [{ value: '', disabled: true }],
      languageCode: [LanguageCode.en, [Validators.required]]
    });
  }

  ngOnInit(): void {
    this.authService.user$.pipe(take(1)).subscribe(currUser => {
      if (currUser && currUser.userId) {
        this.loadProfile(currUser.userId);
      } else {
        this.router.navigate(['/login']);
      }
    });
  }

  loadProfile(userId: string): void {
    this.loading = true;
    this.userService.getById(userId).pipe(
      finalize(() => {
        this.loading = false;
        this.cdr.detectChanges();
      })
    ).subscribe({
      next: (res) => {
        if (res.success && res.data) {
          this.user = res.data;
          this.profileForm.patchValue({
            firstName: res.data.firstName,
            lastName: res.data.lastName,
            emailId: res.data.emailId,
            role: this.getRoleLabel(res.data.role),
            languageCode: res.data.languageCode
          });
        }
      },
      error: (err) => {
        console.error('Error loading profile:', err);
        this.errorMessage = this.translocoService.translate('MESSAGES.USER_LOAD_ERROR');
      }
    });
  }

  getRoleLabel(roleValue: number): string {
    return UI_CONSTANTS.USER_ROLES.find(r => r.value === roleValue)?.label || 'Unknown';
  }

  onSave(): void {
    if (this.profileForm.invalid || !this.user) {
      this.profileForm.markAllAsTouched();
      return;
    }

    this.submitting = true;
    this.errorMessage = '';
    this.successMessage = '';

    const formData = this.profileForm.getRawValue();
    const request: UserUpsertModel = {
      userId: this.user.userId,
      emailId: this.user.emailId,
      firstName: formData.firstName,
      lastName: formData.lastName,
      role: this.user.role,
      languageCode: Number(formData.languageCode),
      // Pass empty/null password to avoid changing it if API allows it
    };

    this.userService.addEdit(request).pipe(
      finalize(() => {
        this.submitting = false;
        this.cdr.detectChanges();
      })
    ).subscribe({
      next: (res) => {
        if (res.success) {
          this.successMessage = this.translocoService.translate('MESSAGES.USER_UPDATED');

          // Auto clear success message after 2 seconds
          setTimeout(() => {
            this.successMessage = '';
            this.cdr.detectChanges();
          }, 2000);
          // Sync changes to local session for topbar and other components
          this.authService.updateLocalUser({
            firstName: request.firstName,
            lastName: request.lastName,
            languageCode: request.languageCode
          });

          // Update component's user object to reflect the new state for future resets
          if (this.user) {
            this.user.firstName = request.firstName;
            this.user.lastName = request.lastName!;
            this.user.languageCode = request.languageCode;
          }
          this.profileForm.markAsPristine();
        } else {
          this.errorMessage = res.message || this.translocoService.translate('MESSAGES.SAVE_ERROR');
        }
      },
      error: (err) => {
        this.errorMessage = this.translocoService.translate('MESSAGES.NETWORK_ERROR');
      }
    });
  }

  resetProfile(): void {
    if (this.user) {
      this.profileForm.reset({
        firstName: this.user.firstName,
        lastName: this.user.lastName,
        emailId: this.user.emailId,
        role: this.getRoleLabel(this.user.role),
        languageCode: this.user.languageCode
      });
    }
  }
}
