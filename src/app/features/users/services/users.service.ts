import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { RecordStatus } from '../../../shared/enums/domain.enums';
import { CreateUserMemberPayload, INITIAL_USERS, UserMember } from '../models/user.model';

@Injectable({
  providedIn: 'root',
})
export class UsersService {
  private readonly usersSubject = new BehaviorSubject<UserMember[]>(INITIAL_USERS);

  readonly users$: Observable<UserMember[]> = this.usersSubject.asObservable();

  getSnapshot(): readonly UserMember[] {
    return this.usersSubject.value;
  }

  addMember(payload: CreateUserMemberPayload): UserMember {
    const current = this.usersSubject.value;
    const nextId = Math.max(100, ...current.map((user) => user.id)) + 1;
    const member: UserMember = {
      id: nextId,
      name: payload.name.trim(),
      email: payload.email.trim(),
      role: payload.role,
      department: payload.department.trim() || 'General',
      status: RecordStatus.Active,
      twoFactorEnabled: true,
      joinedAt: new Date().toISOString().slice(0, 10),
    };

    this.usersSubject.next([member, ...current]);
    return member;
  }

  toggleStatus(memberId: number): UserMember | null {
    let updated: UserMember | null = null;
    this.usersSubject.next(
      this.usersSubject.value.map((item) => {
        if (item.id !== memberId) {
          return item;
        }
        const nextStatus =
          item.status === RecordStatus.Active ? RecordStatus.Inactive : RecordStatus.Active;
        updated = { ...item, status: nextStatus };
        return updated;
      }),
    );
    return updated;
  }

  removeMember(memberId: number): void {
    this.usersSubject.next(this.usersSubject.value.filter((item) => item.id !== memberId));
  }
}
