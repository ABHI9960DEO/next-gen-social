import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AlertController, ToastController } from '@ionic/angular';
import { Post } from '../core/models/post.model';
import { PostService } from '../core/services/post.service';
import { StorageService } from '../core/services/storage.service';
import { UserService } from '../core/services/user.service';

@Component({
  selector: 'app-home',
  templateUrl: './home.page.html',
  styleUrls: ['./home.page.scss'],
})
export class HomePage implements OnInit {
  posts:         Post[]   = [];
  loading        = true;
  currentUserId: number | null = null;
  followingIds:  number[] = [];

  constructor(
    private postService:  PostService,
    private userService:  UserService,
    private storage:      StorageService,
    private router:       Router,
    private toastCtrl:    ToastController,
    private alertCtrl:    AlertController,
  ) {}

  async ngOnInit() {
    this.currentUserId = await this.storage.getUserId();
    await this.loadFeed();
  }

  async loadFeed(event?: any) {
    this.loading = !event;

    // Fetch following list to build feed
    if (this.currentUserId) {
      this.userService.getFollowing(this.currentUserId).subscribe({
        next: res => {
          this.followingIds = res.data?.map(u => u.userId) ?? [];
          this.fetchPosts(event);
        },
        error: () => this.fetchPosts(event),
      });
    } else {
      this.fetchPosts(event);
    }
  }

  private fetchPosts(event?: any) {
    if (this.followingIds.length === 0) {
      this.posts = [];
      this.loading = false;
      if (event) event.target.complete();
      return;
    }

    this.postService.getFeed(this.followingIds).subscribe({
      next: res => {
        this.posts = res.data?.content ?? [];
        this.loading = false;
        if (event) event.target.complete();
      },
      error: () => {
        this.loading = false;
        if (event) event.target.complete();
      },
    });
  }

  onLikeToggled(post: Post) {
    this.postService.toggleLike(post.id).subscribe({
      next: () => {
        post.likedByMe   = !post.likedByMe;
        post.likesCount += post.likedByMe ? 1 : -1;
      },
    });
  }

  trackById(_: number, item: Post) { return item.id; }

  goToPost(post: Post) {
    this.router.navigate(['/post', post.id]);
  }

  goToProfile(post: Post) {
    this.router.navigate(['/tabs/profile'], { queryParams: { userId: post.userId } });
  }

  async confirmDelete(post: Post) {
    const alert = await this.alertCtrl.create({
      header: 'Delete Post',
      message: 'Are you sure you want to delete this post?',
      cssClass: 'sh-alert',
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Delete', role: 'destructive',
          handler: () => {
            this.postService.deletePost(post.id).subscribe({
              next: async () => {
                this.posts = this.posts.filter(p => p.id !== post.id);
                const t = await this.toastCtrl.create({ message: 'Post deleted', duration: 2000, color: 'success' });
                t.present();
              },
            });
          },
        },
      ],
    });
    await alert.present();
  }
}