import { CommonModule } from '@angular/common';
import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ConfirmationService, MessageService } from 'primeng/api';

export interface ConfirmDialogOptions {
  message: string;
  header?: string;
  accept: () => void;
}

export function confirmDialog(confirmationService: ConfirmationService, options: ConfirmDialogOptions): void {
  confirmationService.confirm({
    message: options.message,
    header: options.header ?? 'Confirm',
    icon: 'pi pi-exclamation-triangle',
    acceptLabel: 'Yes',
    rejectLabel: 'No',
    acceptButtonStyleClass: 'p-button-danger',
    accept: options.accept
  });
}

export function toggleAppSidebar(event?: Event): void {
  event?.preventDefault();
  document.querySelector('.sidebar .sidebar-toggler')?.classList.toggle('active');

  if (window.matchMedia('(min-width: 992px)').matches) {
    document.body.classList.toggle('sidebar-folded');
  } else if (window.matchMedia('(max-width: 991px)').matches) {
    document.body.classList.toggle('sidebar-open');
  }
}

@Component({
  selector: 'app-root',
  imports: [CommonModule, RouterOutlet, ToastModule, ConfirmDialogModule],
  providers: [MessageService],
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('AdminApp');
}
