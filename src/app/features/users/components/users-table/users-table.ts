import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { ModalService } from '../../../../core/services/modal.service';
import { ToastService } from '../../../../core/services/toast.service';
import { Modal } from '../../../../shared/components/modal/modal';
import { ReusableButton } from '../../../../shared/components/reusable-button/reusable-button';
import { ReusableForm } from '../../../../shared/components/reusable-form/reusable-form';
import { ReusableTable } from '../../../../shared/components/reusable-table/reusable-table';
import { TableCellDirective } from '../../../../shared/directives/table-cell.directive';
import { MemberRole } from '../../../../shared/enums/domain.enums';
import { FormConfig, FormSubmitEvent } from '../../../../shared/interfaces/form.interfaces';
import {
  TableActionEvent,
  TableColumn,
  TableDensity,
} from '../../../../shared/interfaces/table.interfaces';
import { trimmedRequiredValidator } from '../../../../shared/validators/form.validators';
import { CreateUserMemberPayload, UserMember } from '../../models/user.model';
import { UsersService } from '../../services/users.service';

export type { CreateUserMemberPayload, UserMember } from '../../models/user.model';

@Component({
  imports: [ReusableTable, TableCellDirective, ReusableButton, ReusableForm, Modal],
  selector: 'app-users-table',
  styleUrl: './users-table.scss',
  templateUrl: './users-table.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UsersTable {
  private readonly modalService = inject(ModalService);
  private readonly toastService = inject(ToastService);
  private readonly usersService = inject(UsersService);

  readonly users$ = this.usersService.users$;
  readonly density = signal<TableDensity>('comfortable');
  readonly isAddModalOpen = signal<boolean>(false);

  readonly addMemberFormConfig: FormConfig<CreateUserMemberPayload> = {
    id: 'add-team-member-form',
    layout: 'grid',
    columns: 2,
    variant: 'compact',
    submitLabel: 'Add Member',
    cancelLabel: 'Cancel',
    showCancel: true,
    resetOnSubmit: true,
    fields: [
      {
        name: 'name',
        label: 'Full Name',
        type: 'text',
        placeholder: 'e.g., Priya Nair',
        colSpan: 'full',
        validators: {
          required: true,
          minLength: 2,
          customValidators: [trimmedRequiredValidator],
        },
      },
      {
        name: 'email',
        label: 'Email',
        type: 'email',
        placeholder: 'priya.nair@practice.dev',
        colSpan: 'full',
        validators: {
          required: true,
          email: true,
        },
      },
      {
        name: 'role',
        label: 'Role',
        type: 'select',
        defaultValue: MemberRole.Editor,
        options: [
          { label: 'Admin', value: MemberRole.Admin },
          { label: 'Editor', value: MemberRole.Editor },
          { label: 'Viewer', value: MemberRole.Viewer },
        ],
        validators: {
          required: true,
        },
      },
      {
        name: 'department',
        label: 'Department',
        type: 'text',
        defaultValue: 'Engineering',
        validators: {
          required: true,
          customValidators: [trimmedRequiredValidator],
        },
      },
    ],
  };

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
          disabled: (row) => row.role === MemberRole.Admin,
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
    this.isAddModalOpen.set(true);
  }

  closeAddModal(): void {
    this.isAddModalOpen.set(false);
  }

  onAddMemberSubmit(event: FormSubmitEvent<CreateUserMemberPayload>): void {
    const member = this.usersService.addMember(event.rawValue);
    this.toastService.success(`Added ${member.name} to the team directory.`, 'Member Added');
    this.closeAddModal();
  }

  onActionClick(event: TableActionEvent<UserMember>): void {
    const member = event.row;

    if (event.actionId === 'toggle-status') {
      const updated = this.usersService.toggleStatus(member.id);
      if (updated) {
        this.toastService.info(`${updated.name} is now ${updated.status}.`, 'Member Updated');
      }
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
            this.usersService.removeMember(member.id);
            this.toastService.warning(`Removed ${member.name}.`, 'Member Removed');
          }
        },
      );
    }
  }
}
