import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { LoadingController, ToastController } from '@ionic/angular';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
})
export class LoginPage {
  form: FormGroup;
  showPassword = false;

  constructor(
    private fb: FormBuilder,
    private auth: AuthService,
    private router: Router,
    private loadingCtrl: LoadingController,
    private toastCtrl: ToastController
  ) {
    this.form = this.fb.group({
      usernameOrEmail: ['', [Validators.required]],
      password:        ['', [Validators.required, Validators.minLength(8)]],
    });
  }

  async submit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }

    const loading = await this.loadingCtrl.create({ message: 'Signing in…', spinner: 'crescent' });
    await loading.present();

    const { usernameOrEmail, password } = this.form.value;
    this.auth.login(usernameOrEmail, password).subscribe({
      next: async () => {
        await loading.dismiss();
        this.router.navigateByUrl('/tabs/home', { replaceUrl: true });
      },
      error: async (err) => {
        await loading.dismiss();
        const msg = err?.error?.message ?? 'Login failed. Try again.';
        const toast = await this.toastCtrl.create({ message: msg, duration: 3000, color: 'danger', position: 'top' });
        toast.present();
      },
    });
  }
}