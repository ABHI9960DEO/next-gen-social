import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, Routes } from '@angular/router';
import { IonicModule } from '@ionic/angular';
import { PostDetailPage } from './post-detail.page';
import { SharedModule } from '../shared/shared.module';

const routes: Routes = [{ path: '', component: PostDetailPage }];

@NgModule({
  declarations: [PostDetailPage],
  imports: [CommonModule, FormsModule, IonicModule, RouterModule.forChild(routes), SharedModule],
})
export class PostDetailPageModule {}