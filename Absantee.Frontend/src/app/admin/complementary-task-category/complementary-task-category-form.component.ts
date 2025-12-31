import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { ComplementaryTaskCategoryService } from '../../services/complementary-task-category.service';

@Component({
  selector: 'app-complementary-task-category-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './complementary-task-category-form.component.html',
  styleUrls: ['./complementary-task-category-form.component.css']
})
export class ComplementaryTaskCategoryFormComponent implements OnInit {
  form: FormGroup;
  isEditMode = false;
  id: number | null = null;

  constructor(
    private fb: FormBuilder,
    private service: ComplementaryTaskCategoryService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    this.form = this.fb.group({
      code: ['', Validators.required],
      name: ['', Validators.required],
      description: ['', Validators.required],
      defaultDuration: [null, [Validators.min(0)]]
    });
  }

  ngOnInit(): void {
    this.id = Number(this.route.snapshot.paramMap.get('id'));
    if (this.id) {
      this.isEditMode = true;
      this.loadCategory(this.id);
    }
  }

  loadCategory(id: number): void {
    this.service.getById(id).subscribe({
      next: (category) => {
        this.form.patchValue(category);
      },
      error: (err) => console.error('Error loading category', err)
    });
  }

  onSubmit(): void {
    if (this.form.valid) {
      const category = this.form.value;
      if (this.isEditMode && this.id) {
        this.service.update(this.id, category).subscribe({
          next: () => this.router.navigate(['/dashboard/complementary-task-categories']),
          error: (err) => console.error('Error updating category', err)
        });
      } else {
        this.service.create(category).subscribe({
          next: () => this.router.navigate(['/dashboard/complementary-task-categories']),
          error: (err) => console.error('Error creating category', err)
        });
      }
    }
  }
}
