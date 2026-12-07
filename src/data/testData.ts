export interface CustomerDetails {
  firstName: string;
  lastName: string;
  postalCode: string;
}

export const PRODUCTS = {
  BACKPACK: 'Sauce Labs Backpack',
  BIKE_LIGHT: 'Sauce Labs Bike Light',
  BOLT_TSHIRT: 'Sauce Labs Bolt T-Shirt',
} as const;

export const VALID_CUSTOMER: CustomerDetails = {
  firstName: 'Omer',
  lastName: 'Ates',
  postalCode: '06800',
};

export const INVALID_AUTH = {
  WRONG_PASSWORD: 'invalid_password_123!',
  NON_EXISTENT_USER: 'non_existent_user',
} as const;

export const ERROR_MESSAGES = {
  INVALID_CREDENTIALS: 'Username and password do not match any user in this service',
  LOCKED_OUT_USER: 'Sorry, this user has been locked out.',
  FIRST_NAME_REQUIRED: 'Error: First Name is required',
  POSTAL_CODE_REQUIRED: 'Error: Postal Code is required',
} as const;
