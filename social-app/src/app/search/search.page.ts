import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { Subject, debounceTime, distinctUntilChanged, switchMap, of } from 'rxjs';
import { UserProfile } from '../core/models/user.model';
import { UserService } from '../core/services/user.service';

@Component({
  selector: 'app-search',
  templateUrl: './search.page.html',
  styleUrls: ['./search.page.scss'],
})
export class SearchPage {
  query       = '';
  results:  UserProfile[] = [];
  searching   = false;
  searched    = false;

  private search$ = new Subject<string>();

  constructor(private userService: UserService, private router: Router) {
    this.search$.pipe(
      debounceTime(400),
      distinctUntilChanged(),
      switchMap(q => {
        if (!q.trim()) { this.results = []; this.searching = false; return of(null); }
        this.searching = true;
        return this.userService.searchUsers(q);
      })
    ).subscribe({
      next: res => {
        this.searching = false;
        this.searched  = true;
        if (res) this.results = res.data ?? [];
      },
      error: () => { this.searching = false; },
    });
  }

  onInput() {
    this.search$.next(this.query);
  }

  goToProfile(user: UserProfile) {
    this.router.navigate(['/tabs/profile'], { queryParams: { userId: user.userId } });
  }

  getInitials(u: string) { return u.slice(0, 2).toUpperCase(); }
}