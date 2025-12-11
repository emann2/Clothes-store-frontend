import { Component, OnInit } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from "@angular/router";
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-side-bar',
  imports: [RouterLinkActive,RouterLink],
  templateUrl: './side-bar.html',
  styleUrl: './side-bar.css',
})
export class SideBar implements OnInit {
  username = '';
  role = '';
  constructor( private _authService: AuthService, private _router: Router) {}
  ngOnInit(): void {
    this._authService.checkToken();
    this._authService.getUserData().subscribe({
      next: (data: any) => {
        console.log('sidebar user data =', data);

        if (data) {
          this.username = data.username;
          this.role = data.role;
        } else {
          this.username = '';
          this.role = '';
        }
      },
      error: (err) => {
        console.error('getUserData error', err);
        this.username = '';
        this.role = '';
      },
    });
  }

  logout() {
    this._router.navigate(['/login']);
    this._authService.logout();
  }

}
