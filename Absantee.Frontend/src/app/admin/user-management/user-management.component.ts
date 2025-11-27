import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { UserService, User, UpdateRoleDto, CreateUserDto } from '../../services/user.service';
import { sortList, toggleSort, SortState } from '../shared/sort-helpers';

@Component({
  selector: 'app-user-management',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslateModule],
  templateUrl: './user-management.component.html',
  styleUrls: ['./user-management.component.css']
})
export class UserManagementComponent implements OnInit {
  users: User[] = [];
  filteredUsers: User[] = [];
  search = '';
  sortState: SortState<User> = { field: 'userId', direction: 'asc' };

  loading = false;
  errorMessage = '';
  successMessage = '';

  // Edit role form
  editingUser: User | null = null;
  editRole: UpdateRoleDto = { role: '' };

  // Create form
  showCreatePanel = false;
  createSubmitted = false;
  createLoading = false;
  createError = '';
  createModel: CreateUserDto = {
    externalId: '',
    email: '',
    name: '',
    role: '',
    isActive: false
  };
  nextExternalId = 1;

  availableRoles = [
    'PortAuthorityOfficer',
    'ShippingAgentRepresentative',
    'LogisticsOperator',
    'Admin',
    'Viewer'
  ];

  constructor(private userService: UserService) {}

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    this.loading = true;
    this.errorMessage = '';
    this.userService.getAllUsers().subscribe({
      next: (users) => {
        this.users = sortList(users, this.sortState);
        this.updateNextExternalId(users);
        this.loading = false;
        this.applyFilter();
      },
      error: (error) => {
        this.errorMessage = 'Failed to load users';
        this.loading = false;
        console.error(error);
      }
    });
  }

  // Pesquisa local (role, name, email)
  applyFilter(): void {
    const q = (this.search || '').trim().toLowerCase();
    if (!q) {
      this.filteredUsers = sortList(this.users, this.sortState);
      return;
    }
    const filtered = this.users.filter(u => {
      const role = (u.role || '').toLowerCase();
      const name = (u.name || '').toLowerCase();
      const email = (u.email || '').toLowerCase();
      return role.includes(q) || name.includes(q) || email.includes(q);
    });
    this.filteredUsers = sortList(filtered, this.sortState);
  }

  // Edit role
  startEditRole(user: User): void {
    this.editingUser = user;
    this.editRole.role = user.role;
  }

  cancelEditRole(): void {
    this.editingUser = null;
  }

  toggleCreatePanel(): void {
    this.showCreatePanel = !this.showCreatePanel;
    this.createError = '';
    this.createSubmitted = false;
    if (this.showCreatePanel) {
      this.resetCreateForm();
    }
  }

  createUser(): void {
    if (!this.createModel.externalId?.trim()) {
      this.createModel.externalId = `${this.nextExternalId}`;
    }

    this.createSubmitted = true;
    this.createError = '';
    this.errorMessage = '';
    this.successMessage = '';

    if (!this.createModel.externalId?.trim()) {
      this.createError = 'External ID is required';
      return;
    }
    if (!this.createModel.email?.trim()) {
      this.createError = 'Email is required';
      return;
    }
    if (!this.createModel.role) {
      this.createError = 'Role is required';
      return;
    }

    const dto: CreateUserDto = {
      externalId: (this.createModel.externalId || `${this.nextExternalId}`).trim(),
      email: this.createModel.email.trim(),
      name: this.createModel.name?.trim() || undefined,
      role: this.createModel.role,
      isActive: false
    };

    this.createLoading = true;
    this.userService.createUser(dto).subscribe({
      next: () => {
        this.createLoading = false;
        this.successMessage = 'User created successfully';
        this.showCreatePanel = false;
        this.resetCreateForm();
        this.loadUsers();
      },
      error: (error) => {
        this.createLoading = false;
        this.createError = error.error?.message || 'Failed to create user';
      }
    });
  }

  deleteUser(user: User): void {
    if (!confirm(`Delete user "${user.email}"?`)) return;

    this.loading = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.userService.deleteUser(user.externalId).subscribe({
      next: () => {
        this.successMessage = 'User deleted successfully';
        this.loadUsers();
      },
      error: (error) => {
        this.errorMessage = error.error?.message || 'Failed to delete user';
        this.loading = false;
      }
    });
  }

  updateRole(): void {
    if (!this.editingUser) return;

    this.loading = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.userService.updateUserRole(this.editingUser.externalId, this.editRole).subscribe({
      next: () => {
        this.successMessage = 'Role updated successfully';
        this.editingUser = null;
        this.loadUsers(); // recarrega e re-aplica filtro
      },
      error: (error) => {
        this.errorMessage = error.error?.message || 'Failed to update role';
        this.loading = false;
      }
    });
  }

  // Deactivate/Activate
  toggleUserStatus(user: User): void {
    this.loading = true;
    this.errorMessage = '';
    this.successMessage = '';

    const action = user.isActive
      ? this.userService.deactivateUser(user.externalId)
      : this.userService.activateUser(user.externalId);

    action.subscribe({
      next: () => {
        this.successMessage = user.isActive ? 'User deactivated' : 'User activated';
        this.loadUsers();
      },
      error: (error) => {
        this.errorMessage = error.error?.message || 'Failed to update user status';
        this.loading = false;
      }
    });
  }

  closeSuccess(): void {
    this.successMessage = '';
  }

  closeError(): void {
    this.errorMessage = '';
  }

  setSort(field: keyof User): void {
    this.sortState = toggleSort(this.sortState, field);
    this.filteredUsers = sortList(this.filteredUsers.length ? this.filteredUsers : this.users, this.sortState);
  }

  resetCreateForm(): void {
    this.createModel = {
      externalId: `${this.nextExternalId}`,
      email: '',
      name: '',
      role: this.availableRoles[0],
      isActive: false
    };
    this.createSubmitted = false;
    this.createLoading = false;
  }

  private updateNextExternalId(users: User[]): void {
    const numericIds = users
      .map(u => Number(u.externalId))
      .filter(id => !isNaN(id));

    if (numericIds.length) {
      this.nextExternalId = Math.max(...numericIds) + 1;
    } else {
      this.nextExternalId = users.length ? users.length + 1 : 1;
    }

    if (!this.createModel.externalId) {
      this.createModel.externalId = `${this.nextExternalId}`;
    }
  }
}
