import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { UserService, User, UpdateRoleDto } from '../../services/user.service';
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
}
