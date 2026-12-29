import { EmploymentType } from '../../../shared/enums/domain.enums';

export type OnboardingEmploymentType = EmploymentType | 'full-time' | 'contractor';

export interface MemberOnboardingPayload extends Record<string, unknown> {
  fullName: string;
  email: string;
  phone: string;
  department: string;
  role: 'admin' | 'editor' | 'viewer';
  employmentType: OnboardingEmploymentType;
  startDate: string;
  contractEndDate?: string;
  experienceYears: number;
  weeklyCapacity: number;
  skills: string[];
  twoFactorEnabled: boolean;
  securityKeyId?: string;
  password: string;
  confirmPassword: string;
  bio: string;
  acceptTerms: boolean;
}
