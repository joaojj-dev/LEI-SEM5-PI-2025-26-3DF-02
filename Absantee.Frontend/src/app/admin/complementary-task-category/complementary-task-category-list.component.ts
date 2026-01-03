import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ComplementaryTaskCategoryService } from '../../services/complementary-task-category.service';
import { ComplementaryTaskCategory } from '../../models/complementary-task-category.model';

@Component({
  selector: 'app-complementary-task-category-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './complementary-task-category-list.component.html',
  styleUrls: ['./complementary-task-category-list.component.css']
})
export class ComplementaryTaskCategoryListComponent implements OnInit {
  categories: ComplementaryTaskCategory[] = [];
  filteredCategories: ComplementaryTaskCategory[] = [];
  searchTerm: string = '';
  sortColumn: keyof ComplementaryTaskCategory | '' = '';
  sortDirection: 'asc' | 'desc' = 'asc';

  constructor(private service: ComplementaryTaskCategoryService) { }

  ngOnInit(): void {
    this.loadCategories();
  }

  loadCategories(): void {
    this.service.getAll().subscribe({
      next: (data) => {
        this.categories = data;
        this.filterCategories();
      },
      error: (err) => console.error('Error loading categories', err)
    });
  }

  deleteCategory(id: string): void {
    if (confirm('Are you sure you want to delete this category?')) {
      this.service.delete(id).subscribe({
        next: () => {
          this.categories = this.categories.filter(c => c.id !== id);
          this.filterCategories();
        },
        error: (err) => console.error('Error deleting category', err)
      });
    }
  }

  onSearch(): void {
    this.filterCategories();
  }

  filterCategories(): void {
    if (!this.searchTerm) {
      this.filteredCategories = [...this.categories];
    } else {
      const term = this.searchTerm.toLowerCase();
      this.filteredCategories = this.categories.filter(c =>
        c.code.toLowerCase().includes(term) ||
        c.name.toLowerCase().includes(term) ||
        c.description.toLowerCase().includes(term)
      );
    }

    if (this.sortColumn) {
      this.sortData();
    }
  }

  onSort(column: keyof ComplementaryTaskCategory): void {
    if (this.sortColumn === column) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = column;
      this.sortDirection = 'asc';
    }
    this.sortData();
  }

  sortData(): void {
    if (!this.sortColumn) return;

    this.filteredCategories.sort((a, b) => {
      const valA = a[this.sortColumn as keyof ComplementaryTaskCategory];
      const valB = b[this.sortColumn as keyof ComplementaryTaskCategory];

      if (valA == null && valB == null) return 0;
      if (valA == null) return 1;
      if (valB == null) return -1;

      if (valA < valB) {
        return this.sortDirection === 'asc' ? -1 : 1;
      } else if (valA > valB) {
        return this.sortDirection === 'asc' ? 1 : -1;
      } else {
        return 0;
      }
    });
  }
}
