import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { IonicModule } from '@ionic/angular';
import { WelcomePage } from './welcome.page';

const routes: Routes = [{ path: '', component: WelcomePage }];

@NgModule({
  declarations: [WelcomePage],
  imports: [CommonModule, IonicModule, RouterModule.forChild(routes)],
})
export class WelcomePageModule {}