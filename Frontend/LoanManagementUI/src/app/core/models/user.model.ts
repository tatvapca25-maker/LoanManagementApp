import { UserRole } from '../enums/user-role.enum';
import { LanguageCode } from '../enums/language-code.enum';
import { BaseFilterRequest } from './common.model';
export { UserRole, LanguageCode };

export interface User {
    userId: string;
    emailId: string;
    firstName: string;
    lastName?: string;
    role: UserRole;
    languageCode: LanguageCode;
}

export interface UserResponseModel {
  userId: string;
  emailId: string;
  firstName: string;
  lastName?: string;
  role: UserRole;
  languageCode: LanguageCode;
  isActive: boolean;
}

export interface UserGetAllRequestModel extends BaseFilterRequest {
  emailId?: string;
  firstName?: string;
  lastName?: string;
  role?: UserRole;
  isActive?: boolean;
}

export interface UserUpsertModel {
  userId?: string; // null/undefined for Add
  emailId: string;
  firstName: string;
  lastName?: string;
  password?: string;
  role: UserRole;
  languageCode: LanguageCode;
}