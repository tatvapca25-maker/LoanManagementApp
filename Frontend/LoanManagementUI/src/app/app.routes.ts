import { Routes } from '@angular/router';
import { MainLayoutComponent } from '@layout/main-layout/main-layout';
import { ROUTE_CONSTANTS } from '@constants/route.constants';
import { authGuard } from '@guards/auth.guard';
import { roleGuard } from '@guards/role.guard';
import { UserRole } from '@core/enums/user-role.enum';

export const routes: Routes = [
  // Redirect root to admin login
  { path: '', redirectTo: ROUTE_CONSTANTS.ADMIN_LOGIN, pathMatch: 'full' },

  // Admin login route
  { path: ROUTE_CONSTANTS.ADMIN_LOGIN, loadComponent: () => import('./features/auth/login/login').then(m => m.Login) },

  // Customer login route
  { path: ROUTE_CONSTANTS.CUSTOMER_LOGIN, loadComponent: () => import('./features/auth/customer-login/customer-login').then(m => m.CustomerLoginComponent) },

  // Customer portal routes (separate from admin layout)
  {
    path: 'customer',
    canActivate: [authGuard],
    children: [
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/customer/components/customer-dashboard/customer-dashboard').then(m => m.CustomerDashboardComponent),
      },
      {
        path: 'profile',
        loadComponent: () =>
          import('./features/customer/components/customer-profile/customer-profile').then(m => m.CustomerProfileComponent),
      },
    ]
  },

  // Main application layout (with sidebar + topbar)
  {
    path: '',
    component: MainLayoutComponent,
    canActivate: [authGuard],
    children: [
      {
        path: ROUTE_CONSTANTS.DASHBOARD,
        loadComponent: () =>
          import('./features/dashboard/dashboard').then((m) => m.Dashboard),
      },
      {
        path: ROUTE_CONSTANTS.PROFILE,
        loadComponent: () =>
          import('./features/profile/profile').then((m) => m.ProfileComponent),
      },
      {
        path: ROUTE_CONSTANTS.USERS,
        canActivate: [roleGuard],
        data: { roles: [UserRole.Admin] },
        children: [
          {
            path: '',
            loadComponent: () =>
              import('./features/user/components/user-list/user-list').then((m) => m.UserListComponent),
          },
          {
            path: 'add',
            loadComponent: () =>
              import('./features/user/components/user-form/user-form').then((m) => m.UserFormComponent),
          },
          {
            path: 'edit/:id',
            loadComponent: () =>
              import('./features/user/components/user-form/user-form').then((m) => m.UserFormComponent),
          },
          {
            path: 'view/:id',
            loadComponent: () =>
              import('./features/user/components/user-view/user-view').then((m) => m.UserViewComponent),
          },
        ]
      },
      {
        path: ROUTE_CONSTANTS.CUSTOMERS,
        canActivate: [roleGuard],
        data: { roles: [UserRole.Admin, UserRole.Operator] },
        children: [
          {
            path: '',
            loadComponent: () =>
              import('./features/customer/components/customer-list/customer-list').then((m) => m.CustomerListComponent),
          },
          {
            path: 'add',
            loadComponent: () =>
              import('./features/customer/components/customer-form/customer-form').then((m) => m.CustomerFormComponent),
          },
          {
            path: 'edit/:id',
            loadComponent: () =>
              import('./features/customer/components/customer-form/customer-form').then((m) => m.CustomerFormComponent),
          },
          {
            path: 'view/:id',
            loadComponent: () =>
              import('./features/customer/components/customer-view/customer-view').then((m) => m.CustomerViewComponent),
          },
        ]
      },
      {
        path: ROUTE_CONSTANTS.LOAN_TYPES,
        canActivate: [roleGuard],
        data: { roles: [UserRole.Admin, UserRole.Operator] },
        loadComponent: () =>
          import('./features/loan/components/loan-type/loan-type').then((m) => m.LoanTypeComponent),
      },
      {
        path: ROUTE_CONSTANTS.LOANS,
        canActivate: [roleGuard],
        data: { roles: [UserRole.Admin, UserRole.Operator] },
        children: [
          {
            path: '',
            loadComponent: () =>
              import('./features/loan/components/loan-list/loan-list').then((m) => m.LoanListComponent),
          },
          {
            path: 'add',
            loadComponent: () =>
              import('./features/loan/components/loan-form/loan-form').then((m) => m.LoanFormComponent),
          },
          {
            path: 'edit/:id',
            loadComponent: () =>
              import('./features/loan/components/loan-form/loan-form').then((m) => m.LoanFormComponent),
          },
          {
            path: 'view/:id',
            loadComponent: () =>
              import('./features/loan/components/loan-view/loan-view').then((m) => m.LoanViewComponent),
          }
        ]
      },
      {
        path: ROUTE_CONSTANTS.REPORTS,
        canActivate: [roleGuard],
        data: { roles: [UserRole.Admin] },
        children: [
          { path: '', redirectTo: 'loan-status', pathMatch: 'full' },
          {
            path: 'loan-status',
            loadComponent: () => import('./features/reports/reports').then((m) => m.ReportsComponent),
          },
          {
            path: 'customer-list',
            loadComponent: () => import('./features/reports/reports').then((m) => m.ReportsComponent),
          },
          {
            path: 'daily-collection',
            loadComponent: () => import('./features/reports/reports').then((m) => m.ReportsComponent),
          },
          {
            path: 'outstanding-loans',
            loadComponent: () => import('./features/reports/reports').then((m) => m.ReportsComponent),
          }
        ]
      },
      {
        path: ROUTE_CONSTANTS.REPORTS,
        redirectTo: ROUTE_CONSTANTS.DASHBOARD,
        pathMatch: 'full'
      },
    ],

  },

  // Wildcard - redirect unknown routes to admin login
  { path: '**', redirectTo: ROUTE_CONSTANTS.ADMIN_LOGIN },
];
