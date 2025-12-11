// src/app/features/testimonials/testimonials-page/testimonials-page.component.ts

import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { TestimonialService } from '../../core/services/testimonel';
import { ITestimonial } from '../../core/models/testimonel';

@Component({
  selector: 'app-feedback',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './feedback.html',
  styleUrls: ['./feedback.css']
})
export class FeedBack implements OnInit {
  private testimonialService = inject(TestimonialService);
  private fb = inject(FormBuilder);

  testimonials: ITestimonial[] = [];
  loading = false;
  error: string | null = null;

  testimonialForm!: FormGroup;
  submitting = false;
  submitSuccess = false;
  submitError: string | null = null;

  ngOnInit(): void {
    this.initForm();
    this.loadTestimonials();
  }

  initForm(): void {
    this.testimonialForm = this.fb.group({
      fullName: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
      email: ['', [Validators.required, Validators.email]],
      position: ['', [Validators.maxLength(100)]],
      customerSince: ['', [Validators.maxLength(50)]],
      rating: ['', [Validators.required, Validators.min(1), Validators.max(5)]],
      review: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(1000)]]
    });
  }

  loadTestimonials(): void {
    this.loading = true;
    this.error = null;

    this.testimonialService.getAllTestimonials({
      limit: 10,
      sort: '-createdAt'
    }).subscribe({
      next: (response) => {
        if (response.success && Array.isArray(response.data)) {
          this.testimonials = response.data;
        }
        this.loading = false;
      },
      error: (err) => {
        console.error('Error loading testimonials:', err);
        this.error = 'Failed to load testimonials. Please try again.';
        this.loading = false;
      }
    });
  }

  onSubmit(): void {
    if (this.testimonialForm.invalid) {
      this.testimonialForm.markAllAsTouched();
      return;
    }

    this.submitting = true;
    this.submitSuccess = false;
    this.submitError = null;

    const formData = {
      ...this.testimonialForm.value,
      rating: parseInt(this.testimonialForm.value.rating)
    };

    this.testimonialService.createTestimonial(formData).subscribe({
      next: (response) => {
        console.log('Testimonial submitted:', response);
        this.submitSuccess = true;
        this.submitting = false;
        this.testimonialForm.reset();

        // Hide success message after 5 seconds
        setTimeout(() => {
          this.submitSuccess = false;
        }, 5000);
      },
      error: (err) => {
        console.error('Error submitting testimonial:', err);
        this.submitError = err.error?.message || 'Failed to submit testimonial. Please try again.';
        this.submitting = false;

        // Hide error message after 5 seconds
        setTimeout(() => {
          this.submitError = null;
        }, 5000);
      }
    });
  }

  // Get stars array for rating display
  getStars(rating: number): { filled: boolean }[] {
    return Array(5).fill(0).map((_, index) => ({
      filled: index < rating
    }));
  }

  // Format date
  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long'
    });
  }

  // Get initials from name
  getInitials(name: string): string {
    return name
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .substring(0, 2);
  }

  // Form field helpers
  hasError(fieldName: string, errorType: string): boolean {
    const field = this.testimonialForm.get(fieldName);
    return !!(field?.hasError(errorType) && (field?.dirty || field?.touched));
  }

  getErrorMessage(fieldName: string): string {
    const field = this.testimonialForm.get(fieldName);

    if (field?.hasError('required')) {
      return `${this.getFieldLabel(fieldName)} is required`;
    }
    if (field?.hasError('email')) {
      return 'Please enter a valid email address';
    }
    if (field?.hasError('minlength')) {
      const minLength = field.errors?.['minlength']?.requiredLength;
      return `Minimum ${minLength} characters required`;
    }
    if (field?.hasError('maxlength')) {
      const maxLength = field.errors?.['maxlength']?.requiredLength;
      return `Maximum ${maxLength} characters allowed`;
    }
    if (field?.hasError('min')) {
      return 'Please select a rating';
    }

    return '';
  }

  getFieldLabel(fieldName: string): string {
    const labels: { [key: string]: string } = {
      fullName: 'Full Name',
      email: 'Email Address',
      position: 'Position',
      customerSince: 'Customer Since',
      rating: 'Rating',
      review: 'Review'
    };
    return labels[fieldName] || fieldName;
  }
}
