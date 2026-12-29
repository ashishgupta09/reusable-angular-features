import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { BehaviorSubject } from 'rxjs';
import { Model } from '../../shared/components/model/model';
import { ReusableButton } from '../../shared/components/reusable-button/reusable-button';
import { ReusableTable } from '../../shared/components/reusable-table/reusable-table';
import { TableCellDirective } from '../../shared/components/reusable-table/table-cell.directive';
import { ModalService } from '../../shared/services/modal.service';
import { ToastService } from '../../shared/services/toast.service';
import {
  TableActionEvent,
  TableColumn,
  TableDensity,
} from '../../utils/interfaces/table.interfaces';

export interface UserMember {
  id: number;
  name: string;
  email: string;
  role: 'Admin' | 'Editor' | 'Viewer';
  department: string;
  status: 'Active' | 'Pending' | 'Inactive';
  twoFactorEnabled: boolean;
  joinedAt: string;
}

const INITIAL_USERS: UserMember[] = [
  {
    id: 101,
    name: 'Aarav Mehta',
    email: 'aarav.mehta@practice.dev',
    role: 'Admin',
    department: 'Engineering',
    status: 'Active',
    twoFactorEnabled: true,
    joinedAt: '2025-09-12',
  },
  {
    id: 102,
    name: 'Diya Sharma',
    email: 'diya.sharma@practice.dev',
    role: 'Editor',
    department: 'Design Systems',
    status: 'Active',
    twoFactorEnabled: true,
    joinedAt: '2025-11-04',
  },
  {
    id: 103,
    name: 'Kabir Nair',
    email: 'kabir.nair@practice.dev',
    role: 'Editor',
    department: 'Release Ops',
    status: 'Pending',
    twoFactorEnabled: false,
    joinedAt: '2026-02-19',
  },
  {
    id: 104,
    name: 'Meera Iyer',
    email: 'meera.iyer@practice.dev',
    role: 'Viewer',
    department: 'Product QA',
    status: 'Active',
    twoFactorEnabled: true,
    joinedAt: '2026-04-08',
  },
  {
    id: 105,
    name: 'Rohan Kulkarni',
    email: 'rohan.k@practice.dev',
    role: 'Viewer',
    department: 'Support',
    status: 'Inactive',
    twoFactorEnabled: false,
    joinedAt: '2025-06-21',
  },
  {
    id: 106,
    name: 'Ananya Verma',
    email: 'ananya.verma@practice.dev',
    role: 'Admin',
    department: 'Platform',
    status: 'Active',
    twoFactorEnabled: true,
    joinedAt: '2026-01-30',
  },
];

@Component({
  imports: [FormsModule, ReusableTable, TableCellDirective, ReusableButton, Model],
  selector: 'app-users-table',
  styleUrl: './users-table.scss',
  templateUrl: './users-table.html',
})
export class UsersTable {
  private readonly modalService = inject(ModalService);
  private readonly toastService = inject(ToastService);

  private readonly usersSubject = new BehaviorSubject<UserMember[]>(INITIAL_USERS);
  readonly users$ = this.usersSubject.asObservable();

  readonly density = signal<TableDensity>('comfortable');
  readonly isAddModalOpen = signal(false);

  draftName = '';
  draftEmail = '';
  draftRole: UserMember['role'] = 'Editor';
  draftDepartment = 'Engineering';

  readonly columns: readonly TableColumn<UserMember>[] = [
    { key: 'name', header: 'Member', sortable: true, minWidth: '220px' },
    { key: 'role', header: 'Role', sortable: true },
    { key: 'department', header: 'Department', sortable: true },
    {
      key: 'status',
      header: 'Status',
      type: 'badge',
      sortable: true,
    },
    {
      key: 'twoFactorEnabled',
      header: '2FA',
      type: 'boolean',
      align: 'center',
      sortable: true,
    },
    {
      key: 'joinedAt',
      header: 'Joined',
      type: 'date',
      sortable: true,
    },
    {
      key: 'actions',
      header: 'Actions',
      type: 'actions',
      align: 'right',
      actions: [
        {
          id: 'toggle-status',
          label: 'Toggle Status',
          variant: 'secondary',
        },
        {
          id: 'remove',
          label: 'Remove',
          variant: 'danger',
          disabled: (row) => row.role === 'Admin',
        },
      ],
    },
  ];

  getInitials(name: string): string {
    return name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('');
  }

  toggleDensity(): void {
    this.density.update((current) => (current === 'comfortable' ? 'compact' : 'comfortable'));
  }

  openAddModal(): void {
    this.draftName = '';
    this.draftEmail = '';
    this.draftRole = 'Editor';
    this.draftDepartment = 'Engineering';
    this.isAddModalOpen.set(true);
  }

  closeAddModal(): void {
    this.isAddModalOpen.set(false);
  }

  addMember(): void {
    const name = this.draftName.trim();
    const email = this.draftEmail.trim();
    if (!name || !email) {
      this.toastService.error('Name and email are required.', 'Validation Error');
      return;
    }

    const current = this.usersSubject.value;
    const nextId = Math.max(100, ...current.map((u) => u.id)) + 1;
    const member: UserMember = {
      id: nextId,
      name,
      email,
      role: this.draftRole,
      department: this.draftDepartment.trim() || 'General',
      status: 'Active',
      twoFactorEnabled: true,
      joinedAt: new Date().toISOString().slice(0, 10),
    };

    this.usersSubject.next([member, ...current]);
    this.toastService.success(`Added ${name} to the team directory.`, 'Member Added');
    this.closeAddModal();
  }

  onActionClick(event: TableActionEvent<UserMember>): void {
    const member = event.row;

    if (event.actionId === 'toggle-status') {
      const nextStatus: UserMember['status'] = member.status === 'Active' ? 'Inactive' : 'Active';
      this.usersSubject.next(
        this.usersSubject.value.map((item) =>
          item.id === member.id ? { ...item, status: nextStatus } : item,
        ),
      );
      this.toastService.info(`${member.name} is now ${nextStatus}.`, 'Member Updated');
      return;
    }

    if (event.actionId === 'remove') {
      this.modalService.open<UserMember>(
        {
          title: `Remove ${member.name}?`,
          subtitle: member.email,
          message: 'This team member will lose workspace access immediately.',
          variant: 'danger',
          size: 'sm',
          data: member,
          actions: [
            { id: 'cancel', label: 'Cancel', type: 'secondary' },
            { id: 'confirm', label: 'Remove Member', type: 'danger' },
          ],
        },
        (result) => {
          if (result?.actionId === 'confirm') {
            this.usersSubject.next(this.usersSubject.value.filter((item) => item.id !== member.id));
            this.toastService.warning(`Removed ${member.name}.`, 'Member Removed');
          }
        },
      );
    }
  }
}
