// Form constants to avoid hard coding
export const FORM_CONSTANTS = {
  PLACEHOLDERS: {
    USER: {
      NAME: 'John Doe',
      EMAIL: 'john@example.com',
      PHONE: '0123456789',
      PASSWORD: 'Minimum 6 characters',
      PASSWORD_EDIT: 'Leave blank if not changing',
    },
    CUSTOMER: {
      FULL_NAME: 'Nguyễn Văn A',
      EMAIL: 'customer@example.com',
      PHONE: '0123456789',
      ADDRESS: '123 Đường ABC, Quận XYZ, TP.HCM',
      PASSWORD: 'Minimum 6 characters',
      PASSWORD_EDIT: 'Leave blank if not changing',
    },
    CONVERSATION: {
      SUMMARY: 'Enter conversation summary...',
      SELECT_CUSTOMER: 'Select customer',
      SELECT_STAFF: 'Unassigned',
      SELECT_ISSUE_TYPE: 'Select issue type',
      SELECT_STATUS: 'Select status',
    },
  },
  VALIDATION: {
    PASSWORD_MIN_LENGTH: 6,
    MESSAGES: {
      REQUIRED_FIELDS: 'Please fill in all required fields',
      PASSWORD_MIN_LENGTH: 'Password must be at least 6 characters',
      PASSWORD_REQUIRED: 'Password is required for new customers',
    },
  },
  LABELS: {
    REQUIRED: '*',
  },
} as const;

