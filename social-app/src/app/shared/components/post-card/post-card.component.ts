import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Post } from '../../../core/models/post.model';

@Component({
  selector: 'app-post-card',
  templateUrl: './post-card.component.html',
  styleUrls: ['./post-card.component.scss'],
})
export class PostCardComponent {
  @Input()  post!: Post;
  @Input()  currentUserId?: number;
  @Output() likeToggled  = new EventEmitter<Post>();
  @Output() commentClick = new EventEmitter<Post>();
  @Output() deleteClick  = new EventEmitter<Post>();
  @Output() userClick    = new EventEmitter<Post>();

  likeAnimating = false;

  onLike() {
    this.likeAnimating = true;
    setTimeout(() => this.likeAnimating = false, 350);
    this.likeToggled.emit(this.post);
  }

  get isOwnPost(): boolean {
    return this.post.userId === this.currentUserId;
  }

  getInitials(username: string): string {
    return username.slice(0, 2).toUpperCase();
  }

  timeAgo(dateStr: string): string {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins  = Math.floor(diff / 60000);
    if (mins < 1)  return 'just now';
    if (mins < 60) return `${mins}m`;
    const hrs = Math.floor(mins / 60);
    if (hrs  < 24) return `${hrs}h`;
    return `${Math.floor(hrs / 24)}d`;
  }
}