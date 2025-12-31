import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ComplementaryTaskCategoryService } from '../../services/complementary-task-category.service';
import { ComplementaryTaskCategory } from '../../models/complementary-task-category.model';

@Component({
  selector: 'app-complementary-task-category-list',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './complementary-task-category-list.component.html',
  styleUrls: ['./complementary-task-category-list.component.css']
})
export class ComplementaryTaskCategoryListComponent implements OnInit {
  categories: ComplementaryTaskCategory[] = [];

  constructor(private service: ComplementaryTaskCategoryService) { }

  ngOnInit(): void {
    this.loadCategories();
  }

  loadCategories(): void {
    this.service.getAll().subscribe({
      next: (data) => this.categories = data,
      error: (err) => console.error('Error loading categories', err)
    });
  }

  deleteCategory(id: number): void {
    if (confirm('Are you sure you want to delete this category?')) {
      this.service.delete(id).subscribe({
        next: () => {
          this.categories = this.categories.filter(c => c.id !== id);
        },
        error: (err) => console.error('Error deleting category', err)
      });
    }
  }
}

