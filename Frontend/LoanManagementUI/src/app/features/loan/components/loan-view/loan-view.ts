import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { environment } from '@env/environment';
import { LoanService } from '@services/loan.service';
import { LoanResponseDto, CollateralMedia } from '@models/loan.model';
import { LoanStatus } from '@enums/loan.enum';
import { APP_CONSTANTS } from '@constants/app.constants';
import { ROUTE_CONSTANTS } from '@constants/route.constants';
import { TranslocoModule } from '@ngneat/transloco';

@Component({
  selector: 'app-loan-view',
  standalone: true,
  imports: [CommonModule, RouterModule, TranslocoModule],
  templateUrl: './loan-view.html',
  styleUrl: './loan-view.css'
})
export class LoanViewComponent implements OnInit {
  loan: LoanResponseDto | null = null;
  loading = false;
  errorMessage = '';
  fileUrlBase = environment.apiUrl.replace(APP_CONSTANTS.API_PREFIX, '');

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private loanService: LoanService,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    const id = this.route.snapshot.params['id'];
    if (id) {
      this.loadLoan(id);
    } else {
      this.errorMessage = 'Invalid Loan ID';
    }
  }

  loadLoan(id: string): void {
    this.loading = true;
    this.loanService.getLoanById(id).subscribe({
      next: (res) => {
        this.loading = false;
        if (res.success && res.data) {
          this.loan = res.data;
        } else {
          this.errorMessage = res.message || APP_CONSTANTS.MESSAGES.LOAN_FETCH_ERROR;
        }
        this.cdr.detectChanges();
      },
      error: () => {
        this.loading = false;
        this.errorMessage = APP_CONSTANTS.MESSAGES.NETWORK_ERROR;
        this.cdr.detectChanges();
      }
    });
  }

  isImage(path: string | undefined): boolean {
    if (!path) return false;
    const ext = path.split('.').pop()?.toLowerCase();
    return APP_CONSTANTS.FILE_UPLOAD.IMAGE_EXTENSIONS.includes(ext || '');
  }

  getStatusKey(status: any): string {
    if (status === 1 || status === '1' || status === LoanStatus.Active) return 'ACTIVE';
    if (status === 2 || status === '2' || status === LoanStatus.Closed) return 'CLOSED';
    return 'UNKNOWN';
  }

  getStatusClass(status: any): string {
    const key = this.getStatusKey(status);
    return key === 'ACTIVE' ? 'badge-success' : 'badge-secondary';
  }


  goBack(): void {
    this.router.navigate([`/${ROUTE_CONSTANTS.LOANS}`]);
  }

  editLoan(): void {
    if (this.loan) {
      this.router.navigate([`/${ROUTE_CONSTANTS.LOANS}/edit`, this.loan.loanId]);
    }
  }
}
