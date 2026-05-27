import { Location } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AlertController, ToastController } from '@ionic/angular';
import { Post } from '../core/models/post.model';
import { UserProfile } from '../core/models/user.model';
import { AuthService } from '../core/services/auth.service';
import { PostService } from '../core/services/post.service';
import { StorageService } from '../core/services/storage.service';
import { UserService } from '../core/services/user.service';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.page.html',
  styleUrls: ['./profile.page.scss'],
})
export class ProfilePage implements OnInit {
  profile:       UserProfile | null = null;
  posts:         Post[] = [];
  currentUserId: number | null = null;
  loading        = true;
  followLoading  = false;

  constructor(
    private route:       ActivatedRoute,
    private router:      Router,
    private location:    Location,
    private userService: UserService,
    private postService: PostService,
    private authService: AuthService,
    private storage:     StorageService,
    private toastCtrl:   ToastController,
    private alertCtrl:   AlertController,
  ) {}

  goBack() { this.location.back(); }

  async ngOnInit() {
    this.currentUserId = await this.storage.getUserId();
    const targetId = Number(this.route.snapshot.queryParamMap.get('userId')) || this.currentUserId;
    this.loadProfile(targetId!);
  }

  private loadProfile(userId: number) {
    this.loading = true;
    this.userService.getProfile(userId).subscribe({
      next: res => {
        this.profile = res.data;
        this.loading = false;
        this.postService.getUserPosts(userId).subscribe({
          next: pr => this.posts = pr.data ?? [],
        });
      },
      error: () => { this.loading = false; },
    });
  }

  get isOwnProfile(): boolean {
    return this.profile?.userId === this.currentUserId;
  }

  async toggleFollow() {
    if (!this.profile) return;
    this.followLoading = true;
    const action = this.profile.following
      ? this.userService.unfollowUser(this.profile.userId)
      : this.userService.followUser(this.profile.userId);

    action.subscribe({
      next: () => {
        if (this.profile!.following) {
          this.profile!.following = false;
          this.profile!.followersCount--;
        } else {
          this.profile!.following = true;
          this.profile!.followersCount++;
        }
        this.followLoading = false;
      },
      error: async () => {
        this.followLoading = false;
        const t = await this.toastCtrl.create({ message: 'Action failed', duration: 2000, color: 'danger' });
        t.present();
      },
    });
  }

  async logout() {
    const alert = await this.alertCtrl.create({
      header: 'Sign Out',
      message: 'Are you sure you want to sign out?',
      cssClass: 'sh-alert',
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Sign Out', role: 'destructive',
          handler: () => {
            this.authService.logout().subscribe(() => {
              this.router.navigateByUrl('/welcome', { replaceUrl: true });
            });
          },
        },
      ],
    });
    await alert.present();
  }

  goToPost(post: Post) {
    this.router.navigate(['/post', post.id]);
  }

  getInitials(u: string) { return u.slice(0, 2).toUpperCase(); }
}