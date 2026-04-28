import { UserRole } from "@core/enums/user-role.enum";
import { LanguageCode } from "@core/enums/language-code.enum";

export const UI_ICON_CONSTANTS =
{
    DASHBOARD: 'fas fa-fw fa-tachometer-alt',
    LOANS: 'fas fa-fw fa-file-invoice-dollar',
    CUSTOMERS: 'fas fa-fw fa-users',
    PAYMENTS: 'fas fa-fw fa-money-bill-wave',
    REPORTS: 'fas fa-fw fa-chart-bar',
    USER_MANAGEMENT: 'fas fa-fw fa-user-shield',
    LOAN_TYPES: 'fas fa-fw fa-tags',
    PROFILE: 'fas fa-fw fa-user',
    CHANGE_PASSWORD: 'fas fa-fw fa-key',
    LOGOUT: 'fas fa-fw fa-sign-out-alt',
    SETTINGS: 'fas fa-fw fa-cog'
}

export const UI_CONSTANTS = {
    SIDEBAR_NAVIGATION: [
        { label: 'NAV.DASHBOARD', icon: UI_ICON_CONSTANTS.DASHBOARD, route: '/dashboard', roles: [UserRole.Admin, UserRole.Operator, UserRole.Customer] },
        { label: 'NAV.USERS', icon: UI_ICON_CONSTANTS.USER_MANAGEMENT, route: '/users', roles: [UserRole.Admin] },
        { label: 'NAV.CUSTOMERS', icon: UI_ICON_CONSTANTS.CUSTOMERS, route: '/customers', roles: [UserRole.Admin, UserRole.Operator] },
        { label: 'NAV.LOANS', icon: UI_ICON_CONSTANTS.LOANS, route: '/loans', roles: [UserRole.Admin, UserRole.Operator] },
        { label: 'NAV.LOAN_TYPES', icon: UI_ICON_CONSTANTS.LOAN_TYPES, route: '/loan-types', roles: [UserRole.Admin, UserRole.Operator] },
        {
            label: 'NAV.REPORTS',
            icon: UI_ICON_CONSTANTS.REPORTS,
            roles: [UserRole.Admin],
            children: [
                { label: 'NAV.LOAN_STATUS', icon: 'fas fa-file-invoice-dollar', route: '/reports/loan-status' },
                { label: 'NAV.CUSTOMER_LIST', icon: 'fas fa-users-cog', route: '/reports/customer-list' },
                { label: 'NAV.DAILY_COLLECTION', icon: 'fas fa-calendar-alt', route: '/reports/daily-collection' },
                { label: 'NAV.OUTSTANDING_LOANS', icon: 'fas fa-hand-holding-usd', route: '/reports/outstanding-loans' }
            ]
        },
        {
            label: 'NAV.SETTINGS',
            icon: UI_ICON_CONSTANTS.SETTINGS,
            children: [
                { label: 'NAV.PROFILE', icon: UI_ICON_CONSTANTS.PROFILE, route: '/profile' },
                { label: 'NAV.CHANGE_PASSWORD', icon: UI_ICON_CONSTANTS.CHANGE_PASSWORD, action: 'changePassword' },
                { label: 'NAV.LOGOUT', icon: UI_ICON_CONSTANTS.LOGOUT, action: 'logout' }
            ]
        }
    ],
    USER_ROLES: [
        { value: UserRole.Admin, label: 'ROLE_ADMIN' },
        { value: UserRole.Operator, label: 'ROLE_OPERATOR' },
        { value: UserRole.Customer, label: 'ROLE_CUSTOMER' }
    ],
    LANGUAGES: [
        { value: LanguageCode.en, label: 'LANG.ENGLISH' },
        { value: LanguageCode.hi, label: 'LANG.HINDI' }
    ]
}
