import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '@services/auth.service';
import { UserRole } from '@core/enums/user-role.enum';
import { UI_CONSTANTS } from '@constants/ui.constants';

import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { finalize } from 'rxjs';

export interface NavItem {
  label: string;
  icon: string;
  route?: string;
  action?: string;
  roles?: UserRole[];
  children?: NavItem[];
}

import { TranslocoModule, TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule, ReactiveFormsModule, TranslocoModule],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.css'
})
export class SidebarComponent implements OnChanges {
  @Input() toggled = false;
  @Output() toggleClick = new EventEmitter<void>();

  // Change Password Modal State
  showChangePasswordModal = false;
  changePasswordForm: FormGroup;
  changingPassword = false;
  cpErrorMessage = '';
  cpSuccessMessage = '';

  // Sub-menu state
  toggledItems: Set<string> = new Set<string>();

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['toggled'] && changes['toggled'].currentValue === true) {
      // Only clear sub-menu state on desktop toggle (collapse sidebar)
      if (window.innerWidth >= 1024) {
        this.toggledItems.clear();
      }
    }
  }


  constructor(
    private authService: AuthService,
    private fb: FormBuilder,
    private router: Router,
    private translocoService: TranslocoService,
    private cdr: ChangeDetectorRef
  ) {
    this.changePasswordForm = this.fb.group({
      currentPassword: ['', [Validators.required]],
      newPassword: ['', [Validators.required, Validators.minLength(6), Validators.maxLength(15)]],
      confirmNewPassword: ['', [Validators.required]]
    }, { validators: this.passwordMatchValidator });
  }

  passwordMatchValidator(g: FormGroup) {
    const pass = g.get('newPassword')?.value;
    const confirmPass = g.get('confirmNewPassword')?.value;
    return pass === confirmPass ? null : { mismatch: true };
  }

  onAction(action: string, event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    if (action === 'changePassword') {
      this.showChangePasswordModal = true;
      this.cpErrorMessage = '';
      this.cpSuccessMessage = '';
      this.changePasswordForm.reset();
      this.cdr.detectChanges();
    } else if (action === 'logout') {
      this.authService.logout();
    }
  }

  closeChangePassword(): void {
    this.showChangePasswordModal = false;
    this.changePasswordForm.reset();
  }

  onChangePasswordSubmit(): void {
    if (this.changePasswordForm.invalid) {
      this.changePasswordForm.markAllAsTouched();
      return;
    }

    this.changingPassword = true;
    this.cpErrorMessage = '';
    this.cpSuccessMessage = '';

    const payload = {
      currentPassword: this.changePasswordForm.value.currentPassword,
      newPassword: this.changePasswordForm.value.newPassword
    };

    this.authService.changePassword(payload).pipe(
      finalize(() => {
        this.changingPassword = false;
        this.cdr.detectChanges();
      })
    ).subscribe({
      next: (res) => {
        if (res.success) {
          this.cpSuccessMessage = res.message || this.translocoService.translate('AUTH.PASS_CHANGED_SUCCESS');
          setTimeout(() => {
            this.closeChangePassword();
          }, 2000);
        } else {
          this.cpErrorMessage = res.message || this.translocoService.translate('AUTH.PASS_CHANGE_FAILED');
        }
      },
      error: (err) => {
        this.cpErrorMessage = this.translocoService.translate('MESSAGES.NETWORK_ERROR');
      }
    });
  }

  get navItems(): NavItem[] {
    const userRole = this.authService.getUserRole();
    return UI_CONSTANTS.SIDEBAR_NAVIGATION.filter(item => 
      !item.roles || (userRole !== null && item.roles.includes(userRole))
    );
  }

  getItemId(label: string): string {
    return 'collapse' + label.replace(/[^a-zA-Z0-9]/g, '');
  }

  toggleItem(label: string, event: Event): void {
    event.preventDefault();
    if (this.toggledItems.has(label)) {
      this.toggledItems.delete(label);
    } else {
      this.toggledItems.add(label);
    }
  }

  isItemToggled(label: string): boolean {
    // On mobile/tablet (<1024px), toggled means sidebar is OPEN, so allow sub-menus
    // On desktop (>=1024px), toggled means sidebar is COLLAPSED, so block sub-menus
    const isMobile = window.innerWidth < 1024;
    if (isMobile) {
      return this.toggledItems.has(label);
    }
    return !this.toggled && this.toggledItems.has(label);
  }


  isItemActive(item: NavItem): boolean {
    if (item.route) {
      return this.router.url.startsWith(item.route);
    }
    if (item.children) {
      return item.children.some(child => child.route && this.router.url.startsWith(child.route));
    }
    return false;
  }

  onToggle(): void {
    this.toggleClick.emit();
  }

  /** Auto-close sidebar on mobile after a nav item is selected */
  closeSidebarOnMobile(): void {
    if (window.innerWidth < 1024 && this.toggled) {
      this.toggleClick.emit();
    }
  }
}
