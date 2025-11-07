import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { UserService, User, CreateUserDto, UpdateRoleDto } from '../../services/user.service';

@Component({
  selector: 'app-user-management',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './user-management.component.html',
  styleUrls: ['./user-management.component.css']
})
export class UserManagementComponent implements OnInit {
  users: User[] = [];
  loading = false;
  errorMessage = '';
  successMessage = '';

  // Create user form
  showCreateForm = false;
  newUser: CreateUserDto = {
    externalId: '',
    email: '',
    name: '',
    role: 'Viewer',
    isActive: true
  };

  // Edit role form
  editingUser: User | null = null;
  editRole: UpdateRoleDto = { role: '' };

  availableRoles = ['Admin', 'Manager', 'HR', 'Employee', 'Viewer'];

  constructor(private userService: UserService) {}

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    this.loading = true;
    this.errorMessage = '';
    this.userService.getAllUsers().subscribe({
      next: (users) => {
        this.users = users;
        this.loading = false;
      },
      error: (error) => {
        this.errorMessage = 'Failed to load users';
        this.loading = false;
        console.error(error);
      }
    });
  }

  // Create user
  toggleCreateForm(): void {
    this.showCreateForm = !this.showCreateForm;
    this.resetCreateForm();
  }

  createUser(): void {
    this.loading = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.userService.createUser(this.newUser).subscribe({
      next: () => {
        this.successMessage = 'User created successfully';
        this.showCreateForm = false;
        this.resetCreateForm();
        this.loadUsers();
      },
      error: (error) => {
        this.errorMessage = error.error?.message || 'Failed to create user';
        this.loading = false;
      }
    });
  }

  resetCreateForm(): void {
    this.newUser = {
      externalId: '',
      email: '',
      name: '',
      role: 'Viewer',
      isActive: true
    };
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
        this.loadUsers();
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
}
