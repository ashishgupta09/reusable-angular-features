import { MemberRole, RecordStatus } from '../../../shared/enums/domain.enums';

export type UserMemberRole = MemberRole | 'Admin' | 'Editor' | 'Viewer';
export type UserMemberStatus = RecordStatus | 'Active' | 'Pending' | 'Inactive';

export interface UserMember {
  id: number;
  name: string;
  email: string;
  role: UserMemberRole;
  department: string;
  status: UserMemberStatus;
  twoFactorEnabled: boolean;
  joinedAt: string;
}

export interface CreateUserMemberPayload extends Record<string, unknown> {
  name: string;
  email: string;
  role: UserMemberRole;
  department: string;
}

export const INITIAL_USERS: UserMember[] = [
  {
    id: 101,
    name: 'Aarav Mehta',
    email: 'aarav.mehta@practice.dev',
    role: MemberRole.Admin,
    department: 'Engineering',
    status: RecordStatus.Active,
    twoFactorEnabled: true,
    joinedAt: '2025-09-12',
  },
  {
    id: 102,
    name: 'Diya Sharma',
    email: 'diya.sharma@practice.dev',
    role: MemberRole.Editor,
    department: 'Design Systems',
    status: RecordStatus.Active,
    twoFactorEnabled: true,
    joinedAt: '2025-11-04',
  },
  {
    id: 103,
    name: 'Kabir Nair',
    email: 'kabir.nair@practice.dev',
    role: MemberRole.Editor,
    department: 'Release Ops',
    status: RecordStatus.Pending,
    twoFactorEnabled: false,
    joinedAt: '2026-02-19',
  },
  {
    id: 104,
    name: 'Meera Iyer',
    email: 'meera.iyer@practice.dev',
    role: MemberRole.Viewer,
    department: 'Product QA',
    status: RecordStatus.Active,
    twoFactorEnabled: true,
    joinedAt: '2026-04-08',
  },
  {
    id: 105,
    name: 'Rohan Kulkarni',
    email: 'rohan.k@practice.dev',
    role: MemberRole.Viewer,
    department: 'Support',
    status: RecordStatus.Inactive,
    twoFactorEnabled: false,
    joinedAt: '2025-06-21',
  },
  {
    id: 106,
    name: 'Ananya Verma',
    email: 'ananya.verma@practice.dev',
    role: MemberRole.Admin,
    department: 'Platform',
    status: RecordStatus.Active,
    twoFactorEnabled: true,
    joinedAt: '2026-01-30',
  },
];
