import { Component, Input, Output, EventEmitter, HostListener, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '@services/auth.service';
import { UI_CONSTANTS } from '@constants/ui.constants';
import { TranslocoModule } from '@ngneat/transloco';
import { LanguageService } from '@core/services/language.service';

@Component({
  selector: 'app-topbar',
  standalone: true,
  imports: [CommonModule, RouterModule, TranslocoModule],
  templateUrl: './topbar.html',
  styleUrl: './topbar.css'
})
export class TopbarComponent {
  @Input() sidebarToggled = false;
  @Output() sidebarToggle = new EventEmitter<void>();

  currentUser: any = { name: 'User', roleLabel: '' };

  alertsOpen = false;
  userOpen = false;
  langOpen = false;

  constructor(
    private router: Router,
    private authService: AuthService,
    private cdr: ChangeDetectorRef,
    private languageService: LanguageService
  ) {

    this.authService.user$.subscribe(user => {
      if (user) {
        this.currentUser = { 
          name: `${user.firstName} ${user.lastName || ''}`.trim(),
          roleLabel: UI_CONSTANTS.USER_ROLES.find(r => r.value === user.role)?.label || ''
        };
      }
    });
  }

  onSidebarToggle(): void {
    this.sidebarToggle.emit();
  }

  toggleAlerts(event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    this.alertsOpen = !this.alertsOpen;
    this.userOpen = false;
  }

  toggleUser(event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    this.userOpen = !this.userOpen;
    this.alertsOpen = false;
  }

  toggleLang(event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    this.langOpen = !this.langOpen;
    this.userOpen = false;
    this.alertsOpen = false;
  }

  getCurrentLanguage(): string {
    return this.languageService.getCurrentLanguage();
  }

  changeLanguage(lang: string): void {
    this.languageService.setLanguage(lang);
    this.langOpen = false;
  }

  logout(event: Event): void {
    event.preventDefault();
    this.authService.logout();
  }

  @HostListener('document:click')
  closeAll(): void {
    this.alertsOpen = false;
    this.userOpen = false;
    this.langOpen = false;
  }
}
