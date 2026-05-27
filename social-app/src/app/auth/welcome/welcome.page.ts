import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-welcome',
  templateUrl: './welcome.page.html',
  styleUrls: ['./welcome.page.scss'],
})
export class WelcomePage implements OnInit {

  constructor(private router: Router, private auth: AuthService) {}

  async ngOnInit() {
    // Skip welcome if already logged in
    const loggedIn = await this.auth.isAuthenticated();
    if (loggedIn) {
      this.router.navigateByUrl('/tabs/home', { replaceUrl: true });
    }
  }
}