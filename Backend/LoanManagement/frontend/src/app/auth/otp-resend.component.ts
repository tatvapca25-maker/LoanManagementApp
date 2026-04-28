import { Component, OnDestroy, Input } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { lastValueFrom } from 'rxjs';

@Component({
  selector: 'app-otp-resend',
  templateUrl: './otp-resend.component.html'
})
export class OtpResendComponent implements OnDestroy {
  @Input() mobileNumber: string = '';

  countdown = 0;
  isCooldown = false;
  private cooldownTimer: any = null;

  constructor(private http: HttpClient) {}

  async resendOtp(): Promise<void> {
    if (this.isCooldown) return;

    if (!this.mobileNumber) {
      this.showToast('Mobile number required', 'error');
      return;
    }

    // start cooldown immediately to avoid duplicate calls
    this.startCooldown(30);

    try {
      const payload = { mobileNumber: this.mobileNumber };
      const resp = await lastValueFrom(this.http.post<any>('/api/auth/send-otp', payload));

      if (resp?.success) {
        this.showToast('OTP sent successfully', 'success');
      } else {
        this.showToast(resp?.message || 'Failed to send OTP', 'error');
        this.clearCooldown();
      }
    } catch (err: any) {
      const message = err?.error?.message ?? err?.message ?? 'Failed to send OTP';
      this.showToast(message, 'error');
      this.clearCooldown();
    }
  }

  private startCooldown(seconds: number) {
    this.clearCooldown();
    this.countdown = seconds;
    this.isCooldown = true;
    this.cooldownTimer = setInterval(() => {
      this.countdown--;
      if (this.countdown <= 0) this.clearCooldown();
    }, 1000);
  }

  private clearCooldown() {
    if (this.cooldownTimer) {
      clearInterval(this.cooldownTimer);
      this.cooldownTimer = null;
    }
    this.countdown = 0;
    this.isCooldown = false;
  }

  ngOnDestroy(): void {
    this.clearCooldown();
  }

  // Replace with your app's toast/notification service
  private showToast(message: string, type: 'success' | 'error' = 'success') {
    // e.g., this.toastr[type === 'success' ? 'success' : 'error'](message);
    console.log(type.toUpperCase() + ': ' + message);
  }
}
