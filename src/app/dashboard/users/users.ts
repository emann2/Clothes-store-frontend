import { Component, OnInit } from '@angular/core';
import { UserServices } from '../../core/services/users.services';
import { IUser } from '../../core/models/user.model';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-users',
  imports: [CommonModule],
  templateUrl: './users.html',
  styleUrl: './users.css',
})
export class Users implements OnInit {
  users: IUser[] = [];
  isLoading = false;

  constructor(private _userService: UserServices) {}

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers() {
    this.isLoading = true;
    this._userService.getAllUsers().subscribe({
      next: (res) => {
        this.users = res.data?.users || [];
        this.isLoading = false;
      },
      error: (err) => {
        console.error(err);
        this.isLoading = false;
      },
    });
  }

  avatarLetters(name: string) {
    if (!name) return '';
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
  }
}
