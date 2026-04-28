import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute } from '@angular/router';
import { UserService } from '@services/user.service';
import { UserResponseModel } from '@models/user.model';
import { APP_CONSTANTS } from '@constants/app.constants';
import { UI_CONSTANTS } from '@constants/ui.constants';
import { TranslocoModule } from '@ngneat/transloco';

@Component({
  selector: 'app-user-view',
  standalone: true,
  imports: [CommonModule, RouterModule, TranslocoModule],
  templateUrl: './user-view.html',
  styleUrl: './user-view.css'
})
export class UserViewComponent implements OnInit {
  user?: UserResponseModel;
  loading = false;

  constructor(
    private userService: UserService,
    private route: ActivatedRoute,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    const userId = this.route.snapshot.params['id'];
    if (userId) {
      this.loadUser(userId);
    }
  }

  loadUser(id: string): void {
    this.loading = true;
    this.userService.getById(id).subscribe({
      next: (res) => {
        this.loading = false;
        if (res.success && res.data) {
          this.user = res.data;
        }
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error(APP_CONSTANTS.MESSAGES.USER_LOAD_ERROR, err);
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  getRoleLabel(roleValue: number): string {
    return UI_CONSTANTS.USER_ROLES.find(r => r.value === roleValue)?.label || 'Unknown';
  }
}

