import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = async () => {
  const auth   = inject(AuthService);
  const router = inject(Router);

  const ok = await auth.isAuthenticated();
  if (ok) return true;

  router.navigateByUrl('/welcome', { replaceUrl: true });
  return false;
};