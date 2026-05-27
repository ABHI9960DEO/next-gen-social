import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterModule, Routes } from '@angular/router';
import { IonicModule } from '@ionic/angular';
import { CreatePostPage } from './create-post.page';

const routes: Routes = [{ path: '', component: CreatePostPage }];

@NgModule({
  declarations: [CreatePostPage],
  imports: [CommonModule, ReactiveFormsModule, IonicModule, RouterModule.forChild(routes)],
})
export class CreatePostPageModule {}