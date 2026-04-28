import { Component } from '@angular/core';
import { ReportService } from './report.service';

@Component({
  selector: 'app-reports',
  templateUrl: './reports.component.html'
})
export class ReportsComponent {

  dailyCollection: any[] = [];
  customerHistory: any[] = [];
  loanClosure: any[] = [];

  // default date range to today
  fromDate: string = new Date().toISOString().split('T')[0];
  toDate: string = new Date().toISOString().split('T')[0];
  customerId = '';

  loading = false;

  constructor(private reportService: ReportService) {}

  async loadDaily() {
    this.loading = true;
    try {
      const res = await this.reportService.getDailyCollection(this.fromDate, this.toDate);
      this.dailyCollection = res.data ?? [];
    } finally {
      this.loading = false;
    }
  }

  async loadCustomerHistory() {
    this.loading = true;
    try {
      const res = await this.reportService.getCustomerTransactionHistory(this.customerId, this.fromDate, this.toDate);
      this.customerHistory = res.data ?? [];
    } finally {
      this.loading = false;
    }
  }

  async loadLoanClosure() {
    this.loading = true;
    try {
      const res = await this.reportService.getLoanClosure(this.fromDate, this.toDate);
      this.loanClosure = res.data ?? [];
    } finally {
      this.loading = false;
    }
  }
}
