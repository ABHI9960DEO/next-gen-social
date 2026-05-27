import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { IonicModule } from '@ionic/angular';
import { ProfilePage } from './profile.page';
import { SharedModule } from '../shared/shared.module';

const routes: Routes = [{ path: '', component: ProfilePage }];

@NgModule({
  declarations: [ProfilePage],
  imports: [CommonModule, IonicModule, RouterModule.forChild(routes), SharedModule],
})
export class ProfilePageModule {}