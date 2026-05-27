import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { LoadingController, ToastController } from '@ionic/angular';
import { PrivacyType } from '../core/models/post.model';
import { PostService } from '../core/services/post.service';
import { StorageService } from '../core/services/storage.service';

@Component({
  selector: 'app-create-post',
  templateUrl: './create-post.page.html',
  styleUrls: ['./create-post.page.scss'],
})
export class CreatePostPage implements OnInit {
  form!: FormGroup;
  username = '';
  selectedPrivacy: PrivacyType = 'PUBLIC';

  privacyOptions: { value: PrivacyType; label: string; icon: string }[] = [
    { value: 'PUBLIC',  label: 'Everyone',    icon: 'globe-outline' },
    { value: 'PRIVATE', label: 'Only Me',     icon: 'lock-closed-outline' },
    { value: 'PREMIUM', label: 'Premium',     icon: 'star-outline' },
  ];

  constructor(
    private fb: FormBuilder,
    private postService: PostService,
    private storage: StorageService,
    private router: Router,
    private loadingCtrl: LoadingController,
    private toastCtrl: ToastController,
  ) {}

  async ngOnInit() {
    this.username = (await this.storage.getUsername()) ?? '';
    this.form = this.fb.group({
      content:  ['', [Validators.required, Validators.maxLength(2000)]],
      imageUrl: [''],
    });
  }

  get charCount(): number { return this.form.get('content')?.value?.length ?? 0; }

  async submit() {
    if (this.form.invalid) return;

    const loading = await this.loadingCtrl.create({ message: 'Posting…', spinner: 'crescent' });
    await loading.present();

    const { content, imageUrl } = this.form.value;
    this.postService.createPost(content, imageUrl || undefined, this.selectedPrivacy).subscribe({
      next: async () => {
        await loading.dismiss();
        this.form.reset();
        const t = await this.toastCtrl.create({ message: '🎉 Post published!', duration: 2500, color: 'success', position: 'top' });
        t.present();
        this.router.navigate(['/tabs/home']);
      },
      error: async () => {
        await loading.dismiss();
        const t = await this.toastCtrl.create({ message: 'Failed to post. Try again.', duration: 3000, color: 'danger', position: 'top' });
        t.present();
      },
    });
  }
}