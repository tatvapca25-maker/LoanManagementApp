import { UserRole } from "../enums/user-role.enum";
import { LanguageCode } from "../enums/language-code.enum";

export interface AuthResponse {
    accessToken: string;
    emailId: string;
    firstName: string;
    lastName?: string;
    role: UserRole;
    userId: string;
    languageCode: LanguageCode;
}