export const APP_CONSTANTS = {
    API_PREFIX: '/api',
    TOKEN_KEY: 'access_token',
    USER_KEY: 'user_data',
    POPUP_DURATION: 1000,
    SORTS: {
        ASC: 'ASC',
        DESC: 'DESC'
    },
    SORT_EXPRESSIONS: {
        CUSTOMER_ID: 'CustomerId',
        CREATED_AT: 'CreatedAt'
    },
    MESSAGES: {
        USER_ADDED: 'User added successfully!',
        USER_UPDATED: 'User updated successfully!',
        USER_DELETE_CONFIRM: 'Are you sure you want to deactivate this user?',
        USER_FETCH_ERROR: 'Could not fetch user details',
        USER_FETCH_GENERAL_ERROR: 'Error fetching user details',
        USER_STATUS_UPDATE_ERROR: 'Error in updating user status',
        USER_LOAD_ERROR: 'Error loading user',
        USER_SAVE_ERROR: 'An error occurred while saving the user.',

        CUSTOMER_ADDED: 'Customer created successfully.',
        CUSTOMER_UPDATED: 'Customer updated successfully.',
        CUSTOMER_LOAD_ERROR: 'Could not load customer data.',
        CUSTOMER_FETCH_ERROR: 'Could not fetch customer details',
        CUSTOMER_FETCH_GENERAL_ERROR: 'Error fetching customer details',
        CUSTOMER_STATUS_UPDATE_ERROR: 'Error in updating customer status',
        CUSTOMER_LOANS_ERROR: 'Error loading loans',

        LOAN_ADDED: 'Loan created successfully.',
        LOAN_UPDATED: 'Loan updated successfully.',
        LOAN_LOAD_ERROR: 'Could not load loan data.',
        LOAN_FETCH_ERROR: 'Could not fetch loan details',
        LOAN_GENERAL_ERROR: 'An error occurred with the loan record.',

        PAYMENT_ADDED: 'Payment recorded successfully.',
        PAYMENT_FETCH_ERROR: 'Could not fetch payment summary',
        PAYMENT_SAVE_ERROR: 'An error occurred while saving payment.',

        SAVE_ERROR: 'An error occurred while saving.',
        NETWORK_ERROR: 'A network error occurred. Please try again.',

        INVALID_CREDENTIALS: 'Invalid email or password. Please try again.',
        LOGIN_FAILED: 'Login failed. Please check your connection.'
    },
    PAYMENT_MODES: ['Cash', 'Bank Transfer', 'Cheque', 'Online'],
    FILE_UPLOAD: {
        MAX_FILES: 5,
        MAX_SIZE_BYTES: 5242880,
        STORAGE_PATH: 'documentuploads/',
        IMAGE_EXTENSIONS: ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp']
    },
    LOAN_COLUMNS: {
        LOAN_ID: 'LoanId',
        ACCOUNT_NO: 'AccountNumber',
        CUSTOMER_NAME_SORT: 'FullName',
        AMOUNT: 'PrincipalAmount',
        INTEREST_PAID: 'TotalInterestPaid',
        STATUS: 'Status',
        CREATED_DATE: 'CreatedAt'
    },
    PAGE_SIZES: [5, 10, 25, 50]
}