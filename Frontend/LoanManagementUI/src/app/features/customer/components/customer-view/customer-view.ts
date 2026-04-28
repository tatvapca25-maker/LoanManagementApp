import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute } from '@angular/router';
import { CustomerService } from '@services/customer.service';
import { CustomerResponseDto, LoanResponseDto } from '@models/customer.model';
import { APP_CONSTANTS } from '@constants/app.constants';

@Component({
  selector: 'app-customer-view',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './customer-view.html',
  styleUrl: './customer-view.css'
})
export class CustomerViewComponent implements OnInit {
  customer?: CustomerResponseDto;
  loans: LoanResponseDto[] = [];
  loading = false;
  loansLoading = false;

  constructor(
    private customerService: CustomerService,
    private route: ActivatedRoute,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    const customerId = this.route.snapshot.params['id'];
    if (customerId) {
      this.loadCustomer(customerId);
      this.loadLoans(customerId);
    }
  }

  loadCustomer(id: string): void {
    this.loading = true;
    this.customerService.getById(id).subscribe({
      next: (res) => {
        this.loading = false;
        if (res.success && res.data) {
          this.customer = res.data;
        }
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error(APP_CONSTANTS.MESSAGES.CUSTOMER_LOAD_ERROR, err);
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  loadLoans(id: string): void {
    this.loansLoading = true;
    this.customerService.getLoans(id).subscribe({
      next: (res) => {
        this.loansLoading = false;
        if (res.success && res.data) {
          this.loans = res.data;
        }
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error(APP_CONSTANTS.MESSAGES.CUSTOMER_LOANS_ERROR, err);
        this.loansLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  getStatusBadgeClass(status: string): string {
    switch (status?.toLowerCase()) {
      case 'active': return 'badge-success';
      case 'completed': return 'badge-info';
      case 'closed': return 'badge-secondary';
      case 'default': return 'badge-danger';
      default: return 'badge-light';
    }
  }
}
