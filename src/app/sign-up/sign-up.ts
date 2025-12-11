import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { AuthService } from '../core/services/auth.service';
import { ISignUpData } from '../core/models/auth.model';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [ReactiveFormsModule,RouterLink],
  templateUrl: './sign-up.html',
  styleUrl: './sign-up.css'
})
export class SignUp {
  signupForm: FormGroup;

  constructor(
    private fb: FormBuilder,
    private auth: AuthService,
    private router: Router
  ) {
    this.signupForm = this.fb.group({
      username: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required],
      rePassword: ['', Validators.required],
      address: ['', Validators.required],
      phoneNumber: ['', Validators.required]
    });
  }

  submit() {
    if (this.signupForm.invalid) return;

    const data: ISignUpData = this.signupForm.value;
    if (data.password !== data.rePassword) {
      // هنا حطي message في التمبلت
      return;
    }

    this.auth.signup(data).subscribe({
      next: () => {
        // بعد sign up ممكن تودّيه على login
        this.router.navigate(['/login']);
      },
      error: err => console.log(err)
    });
  }
}
