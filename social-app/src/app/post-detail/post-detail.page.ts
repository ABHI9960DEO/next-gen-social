import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Location } from '@angular/common';
import { IonContent, ToastController } from '@ionic/angular';
import { Comment, Post } from '../core/models/post.model';
import { PostService } from '../core/services/post.service';
import { StorageService } from '../core/services/storage.service';

@Component({
  selector: 'app-post-detail',
  templateUrl: './post-detail.page.html',
  styleUrls: ['./post-detail.page.scss'],
})
export class PostDetailPage implements OnInit {
  @ViewChild(IonContent) content!: IonContent;

  post:          Post | null = null;
  comments:      Comment[]   = [];
  newComment     = '';
  currentUserId: number | null = null;
  submitting     = false;

  constructor(
    private route:       ActivatedRoute,
    private location:    Location,
    private postService: PostService,
    private storage:     StorageService,
    private toastCtrl:   ToastController,
  ) {}

  goBack() { this.location.back(); }

  async ngOnInit() {
    this.currentUserId = await this.storage.getUserId();
    const postId = Number(this.route.snapshot.paramMap.get('id'));
    this.loadPost(postId);
    this.loadComments(postId);
  }

  loadPost(id: number) {
    this.postService.getPost(id).subscribe({ next: r => this.post = r.data });
  }

  loadComments(id: number) {
    this.postService.getComments(id).subscribe({ next: r => this.comments = r.data ?? [] });
  }

  onLikeToggled(post: Post) {
    this.postService.toggleLike(post.id).subscribe({
      next: () => {
        post.likedByMe    = !post.likedByMe;
        post.likesCount  += post.likedByMe ? 1 : -1;
      },
    });
  }

  async sendComment() {
    if (!this.newComment.trim() || !this.post) return;
    this.submitting = true;
    this.postService.addComment(this.post.id, this.newComment).subscribe({
      next: res => {
        this.comments.push(res.data);
        this.post!.commentsCount++;
        this.newComment  = '';
        this.submitting  = false;
        setTimeout(() => this.content.scrollToBottom(300), 100);
      },
      error: async () => {
        this.submitting = false;
        const t = await this.toastCtrl.create({ message: 'Failed to send comment', duration: 2000, color: 'danger' });
        t.present();
      },
    });
  }

  async deleteComment(comment: Comment) {
    if (!this.post) return;
    this.postService.deleteComment(this.post.id, comment.id).subscribe({
      next: () => {
        this.comments = this.comments.filter(c => c.id !== comment.id);
        this.post!.commentsCount = Math.max(0, this.post!.commentsCount - 1);
      },
    });
  }

  getInitials(u: string) { return u.slice(0, 2).toUpperCase(); }

  timeAgo(d: string): string {
    const diff = Date.now() - new Date(d).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1)  return 'just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24)  return `${hrs}h ago`;
    return `${Math.floor(hrs / 24)}d ago`;
  }
}