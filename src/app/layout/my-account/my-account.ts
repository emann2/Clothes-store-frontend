// src/app/features/user/my-account/my-account.component.ts

import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { UserServices } from '../../core/services/users.services';
import { IUser } from '../../core/models/user.model';

@Component({
  selector: 'app-my-account',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './my-account.html',
  styleUrls: ['./my-account.css']
})
export class MyAccount implements OnInit {
  private userService = inject(UserServices);
  private fb = inject(FormBuilder);
  private router = inject(Router);

  // Signals
  user = signal<IUser | null>(null);
  loading = signal(false);
  error = signal<string | null>(null);
  success = signal<string | null>(null);
  isEditMode = signal(false);

  // Form
  accountForm!: FormGroup;

  ngOnInit(): void {
    this.initializeForm();
    this.loadUserData();
  }

  // Initialize form
  initializeForm(): void {
    this.accountForm = this.fb.group({
      username: ['', [Validators.required, Validators.minLength(3)]],
      email: [{ value: '', disabled: true }], // Email read-only
      phoneNumber: ['', [Validators.required, Validators.pattern(/^01[0-9]{9}$/)]],
      address: ['', [Validators.required, Validators.minLength(10)]]
    });

    // Disable form initially (view mode)
    this.accountForm.disable();
  }

  // Load user data
  loadUserData(): void {
    this.loading.set(true);
    this.error.set(null);

    this.userService.getCurrentUser().subscribe({
      next: (response) => {
        if (response.status === 'success' && response.data?.user) {
          this.user.set(response.data.user);
          this.populateForm(response.data.user);
        }
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(err.error?.message || 'Failed to load user data');
        this.loading.set(false);
      }
    });
  }

  // Populate form with user data
  populateForm(user: IUser): void {
    this.accountForm.patchValue({
      username: user.username,
      email: user.email,
      phoneNumber: user.phoneNumber,
      address: user.address
    });
  }

  // Toggle edit mode
  toggleEditMode(): void {
    if (this.isEditMode()) {
      // Cancel edit - reset form and disable
      this.accountForm.disable();
      if (this.user()) {
        this.populateForm(this.user()!);
      }
      this.error.set(null);
      this.success.set(null);
    } else {
      // Enable edit (except email)
      this.accountForm.enable();
      this.accountForm.get('email')?.disable();
    }
    this.isEditMode.update(val => !val);
  }

  // Update user data
  updateUserData(): void {
    if (this.accountForm.invalid) {
      this.error.set('Please fill all required fields correctly');
      return;
    }

    this.loading.set(true);
    this.error.set(null);
    this.success.set(null);

    const updateData = {
      username: this.accountForm.get('username')?.value,
      phoneNumber: this.accountForm.get('phoneNumber')?.value,
      address: this.accountForm.get('address')?.value
    };

    this.userService.updateCurrentUser(updateData).subscribe({
      next: (response) => {
        if (response.status === 'success' && response.data?.user) {
          this.user.set(response.data.user);
          this.success.set('Profile updated successfully!');

          // Update localStorage username
          localStorage.setItem('username', response.data.user.username);

          // Disable form and exit edit mode
          this.accountForm.disable();
          this.isEditMode.set(false);

          // Clear success message after 3 seconds
          setTimeout(() => this.success.set(null), 3000);
        }
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(err.error?.message || 'Failed to update profile');
        this.loading.set(false);
      }
    });
  }

  // Navigate back
  goBack(): void {
    this.router.navigate(['/']);
  }

  // Get form control error
  getErrorMessage(controlName: string): string {
    const control = this.accountForm.get(controlName);
    if (!control || !control.errors || !control.touched) return '';

    if (control.errors['required']) return 'This field is required';
    if (control.errors['email']) return 'Invalid email format';
    if (control.errors['minlength']) {
      const minLength = control.errors['minlength'].requiredLength;
      return `Minimum ${minLength} characters required`;
    }
    if (control.errors['pattern']) return 'Invalid phone number (must be 01XXXXXXXXX)';

    return '';
  }
}
