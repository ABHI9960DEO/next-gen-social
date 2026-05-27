import { Component } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, ValidatorFn, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { LoadingController, ToastController } from '@ionic/angular';
import { AuthService } from '../../core/services/auth.service';

const passwordMatch: ValidatorFn = (group: AbstractControl) => {
  const pw  = group.get('password')?.value;
  const cpw = group.get('confirmPassword')?.value;
  return pw === cpw ? null : { mismatch: true };
};

@Component({
  selector: 'app-register',
  templateUrl: './register.page.html',
  styleUrls: ['./register.page.scss'],
})
export class RegisterPage {
  form: FormGroup;
  showPassword     = false;
  showConfirmPassword = false;
  step = 1;

  constructor(
    private fb: FormBuilder,
    private auth: AuthService,
    private router: Router,
    private loadingCtrl: LoadingController,
    private toastCtrl: ToastController
  ) {
    this.form = this.fb.group({
      username:        ['', [Validators.required, Validators.minLength(3), Validators.maxLength(50)]],
      email:           ['', [Validators.required, Validators.email]],
      phoneNumber:     [''],
      password:        ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', Validators.required],
    }, { validators: passwordMatch });
  }

  nextStep() {
    const step1Fields = ['username', 'email'];
    step1Fields.forEach(f => this.form.get(f)?.markAsTouched());
    const valid = step1Fields.every(f => this.form.get(f)?.valid);
    if (valid) this.step = 2;
  }

  async submit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }

    const loading = await this.loadingCtrl.create({ message: 'Creating account…', spinner: 'crescent' });
    await loading.present();

    const { username, email, password, phoneNumber } = this.form.value;
    this.auth.register(username, email, password, phoneNumber || undefined).subscribe({
      next: async () => {
        await loading.dismiss();
        this.router.navigateByUrl('/tabs/home', { replaceUrl: true });
      },
      error: async (err) => {
        await loading.dismiss();
        const msg = err?.error?.message ?? 'Registration failed. Try again.';
        const toast = await this.toastCtrl.create({ message: msg, duration: 3000, color: 'danger', position: 'top' });
        toast.present();
      },
    });
  }
}