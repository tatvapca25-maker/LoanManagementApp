import { Component, OnInit, ChangeDetectorRef, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { LoanService } from '@services/loan.service';
import { LoanResponseDto } from '@models/loan.model';
import { DashboardService, DashboardSummaryDto } from '@core/services/dashboard.service';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration, ChartType } from 'chart.js';

import { TranslocoModule } from '@ngneat/transloco';
import { LanguageService } from '@core/services/language.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, BaseChartDirective, TranslocoModule],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard implements OnInit { 
  totalLoans: number = 0;
  activeLoans: number = 0;
  totalPrincipal: number = 0;
  totalCustomers: number = 0;

  recentLoans: LoanResponseDto[] = [];
  isLoading: boolean = true;
  langOpen: boolean = false;

  // Chart data setup
  public doughnutChartLabels: string[] = [ 'Active', 'Closed' ];
  public doughnutChartData: ChartConfiguration['data'] = {
    labels: this.doughnutChartLabels,
    datasets: [
      { data: [0, 0], backgroundColor: ['#1cc88a', '#858796'] },
    ]
  };
  public doughnutChartType: ChartType = 'doughnut';

  constructor(
    private loanService: LoanService,
    private dashboardService: DashboardService,
    private cdr: ChangeDetectorRef,
    private languageService: LanguageService
  ) {}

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

  ngOnInit(): void {
    this.fetchDashboardData();
  }

  fetchDashboardData(): void {
    // Fetch summary stats and chart data
    this.dashboardService.getSummary().subscribe({
      next: (res) => {
        if (res.success && res.data) {
          const stats = res.data;
          this.totalLoans = stats.totalLoans;
          this.activeLoans = stats.activeLoans;
          this.totalPrincipal = stats.totalPrincipalDebt;
          this.totalCustomers = stats.totalCustomers;

          // Update Doughnut Chart
          this.doughnutChartData.datasets[0].data = [stats.activeLoans, stats.closedLoans];
        }
        
        // Let's also fetch the recent 5 loans
        this.fetchRecentLoans();
      },
      error: (err) => {
        console.error(err);
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  fetchRecentLoans(): void {
    this.loanService.getLoans({ pageNumber: 1, pageSize: 5 }).subscribe({
      next: (res) => {
        if (res.success && res.data) {
          this.recentLoans = (res.data as any).items || (res.data as any).Items || [];
        }
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error(err);
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }
}


