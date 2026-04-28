import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '@services/auth.service';

import { LoanService } from '@services/loan.service';
import { LoanResponseDto, LoanListDto } from '@models/loan.model';
import { LoanSummaryCardComponent } from '../../../loan/components/loan-summary-card/loan-summary-card';
import { LoanListComponent } from '../../../loan/components/loan-list/loan-list';
import { TranslocoModule, TranslocoService } from '@ngneat/transloco';
import { LanguageService } from '@core/services/language.service';
import { HostListener } from '@angular/core';

@Component({
  selector: 'app-customer-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, LoanSummaryCardComponent, LoanListComponent, TranslocoModule],
  templateUrl: './customer-dashboard.html',
  styleUrl: './customer-dashboard.css',
})
export class CustomerDashboardComponent implements OnInit {
  customerName = '';
  customerId = '';
  isLoading = false;
  errorMessage = '';
  selectedLoan: LoanResponseDto | null = null;
  langOpen: boolean = false;

  constructor(
    private authService: AuthService,
    private router: Router,
    private cdr: ChangeDetectorRef,
    private loanService: LoanService,
    private languageService: LanguageService,
    private translocoService: TranslocoService
  ) { }

  ngOnInit(): void {
    const user = (this.authService as any).userSubject?.value;
    if (user) {
      this.customerName = user.firstName || 'Customer';
      this.customerId = user.userId;
    }
  }

  getCurrentLanguage(): string {
    return this.languageService.getCurrentLanguage();
  }

  toggleLang(event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    this.langOpen = !this.langOpen;
  }

  changeLanguage(lang: string): void {
    this.languageService.setLanguage(lang);
    this.langOpen = false;
  }

  @HostListener('document:click')
  closeAll(): void {
    this.langOpen = false;
  }

  logout(): void {
    this.authService.logout();
  }

  viewLoan(loan: LoanListDto): void {
    this.isLoading = true;
    this.errorMessage = '';
    this.loanService.getLoanById(loan.loanId).subscribe({
      next: (res) => {
        this.isLoading = false;
        if (res.success && res.data) {
          this.selectedLoan = res.data;
        } else {
          this.errorMessage = 'Failed to load loan details.';
        }
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.isLoading = false;
        this.errorMessage = 'Failed to load loan details.';
        this.cdr.detectChanges();
      }
    });
  }

  backToList(): void {
    this.selectedLoan = null;
  }
}
