import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '@services/auth.service';
import { ROUTE_CONSTANTS } from '@constants/route.constants';
import { UserRole } from '../enums/user-role.enum';

export const roleGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  const allowedRoles = route.data?.['roles'] as UserRole[];
  const userRole = authService.getUserRole();

  if (!allowedRoles || (userRole !== null && allowedRoles.includes(userRole))) {
    return true;
  } else {
    // If not authorized, redirect to dashboard or access-denied
    router.navigate([ROUTE_CONSTANTS.DASHBOARD]);
    return false;
  }
};
