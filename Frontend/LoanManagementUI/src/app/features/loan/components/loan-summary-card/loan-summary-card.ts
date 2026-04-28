import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { environment } from '@env/environment';
import { LoanResponseDto, CollateralMedia } from '@models/loan.model';
import { LoanStatus } from '@enums/loan.enum';
import { APP_CONSTANTS } from '@constants/app.constants';

import { TranslocoModule } from '@ngneat/transloco';

@Component({
  selector: 'app-loan-summary-card',
  standalone: true,
  imports: [CommonModule, TranslocoModule],
  templateUrl: './loan-summary-card.html',
  styleUrl: './loan-summary-card.css'
})
export class LoanSummaryCardComponent {
  @Input() loan!: LoanResponseDto;
  
  fileUrlBase = environment.apiUrl.replace(APP_CONSTANTS.API_PREFIX, '');

  isImage(path: string | undefined): boolean {
    if (!path) return false;
    const ext = path.split('.').pop()?.toLowerCase();
    return APP_CONSTANTS.FILE_UPLOAD.IMAGE_EXTENSIONS.includes(ext || '');
  }

  getStatusDisplayName(status: any): string {
    if (status === 1 || status === '1' || status === LoanStatus.Active) return 'ACTIVE';
    if (status === 2 || status === '2' || status === LoanStatus.Closed) return 'INACTIVE';
    return status?.toString() || 'N/A';
  }

  getStatusClass(status: any): string {
    const display = this.getStatusDisplayName(status);
    return display === 'Active' ? 'badge-success' : 'badge-secondary';
  }
}
