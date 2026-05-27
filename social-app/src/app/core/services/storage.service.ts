import { Injectable } from '@angular/core';
import { Preferences } from '@capacitor/preferences';

const TOKEN_KEY    = 'sh_token';
const USER_ID_KEY  = 'sh_user_id';
const USERNAME_KEY = 'sh_username';

@Injectable({ providedIn: 'root' })
export class StorageService {

  async setToken(token: string): Promise<void> {
    await Preferences.set({ key: TOKEN_KEY, value: token });
  }

  async getToken(): Promise<string | null> {
    const { value } = await Preferences.get({ key: TOKEN_KEY });
    return value;
  }

  async setUser(userId: number, username: string): Promise<void> {
    await Preferences.set({ key: USER_ID_KEY,  value: String(userId) });
    await Preferences.set({ key: USERNAME_KEY, value: username });
  }

  async getUserId(): Promise<number | null> {
    const { value } = await Preferences.get({ key: USER_ID_KEY });
    return value ? Number(value) : null;
  }

  async getUsername(): Promise<string | null> {
    const { value } = await Preferences.get({ key: USERNAME_KEY });
    return value;
  }

  async clear(): Promise<void> {
    await Preferences.remove({ key: TOKEN_KEY });
    await Preferences.remove({ key: USER_ID_KEY });
    await Preferences.remove({ key: USERNAME_KEY });
  }
}