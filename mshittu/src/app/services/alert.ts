import { inject, Injectable } from '@angular/core';
import { AlertController, createAnimation, ToastController } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { checkmarkCircleOutline } from 'ionicons/icons';
import { Data } from './data';

@Injectable({
  providedIn: 'root',
})
export class Alert {
  dataService = inject(Data);
  alertController = inject(AlertController);
  toastController = inject(ToastController);
  isDeleting: boolean = false;

  constructor() {
    addIcons({ checkmarkCircleOutline })
  }

  async presentAlert(message: string, invoiceId: any) {
    const alert = await this.alertController.create({
      mode: 'ios',
      header: 'Delete Invoice',
      message: 'Are you sure you want to delete this invoice?',
      buttons: [
        {
          text: 'Cancel',
          role: 'cancel',
          cssClass: 'alert-button-cancel',
          handler: () => {
          }
        },
        {
          text: 'Delete',
          cssClass: 'alert-button-confirm',
          handler: async () => {
            // Find the button
            const deleteBtn = (await alert).querySelector('.alert-button-confirm') as HTMLButtonElement;
            if (deleteBtn) {
              // Replace text with spinner + text
              deleteBtn.innerHTML = `
            <ion-spinner name="crescent" color="primary"></ion-spinner> Deleting...
          `;
              deleteBtn.disabled = true; // prevent double click
            }
            await this.dataService.deleteInvoice(invoiceId);
            await this.dataService.getNewData();
            this.presentToast('Invoice deleted successfully');
          }
        }
      ],
      cssClass: 'delete-account-alert'
    });

    await alert.present();

    // setTimeout(
    //   () => {
    //     alert.dismiss();
    //   },
    //   3000
    // )
  }
  async presentToast(message: string) {
    const toast = await this.toastController.create({
      mode: 'ios',
      message,
      duration: 3000,
      positionAnchor: 'header',
      position: 'top',
      icon: 'checkmark-circle-outline',
      cssClass: 'success-toast', // apply custom styles
      enterAnimation: (baseEl) => this.slideInFromRight(baseEl),
      leaveAnimation: (baseEl) => this.slideOutToRight(baseEl),
    });
    await toast.present();

  }
  private slideInFromRight(baseEl: HTMLElement) {
    const root = baseEl.shadowRoot!;
    const wrapper = root.querySelector('.toast-wrapper') as HTMLElement;

    return createAnimation()
      .addElement(wrapper)
      .duration(400)
      .easing('cubic-bezier(0.36,0.66,0.04,1)')
      .fromTo('transform', 'translateX(100%)', 'translateX(0)');
  }

  private slideOutToRight(baseEl: HTMLElement) {
    const root = baseEl.shadowRoot!;
    const wrapper = root.querySelector('.toast-wrapper') as HTMLElement;

    return createAnimation()
      .addElement(wrapper)
      .duration(300)
      .easing('cubic-bezier(0.36,0.66,0.04,1)')
      .fromTo('transform', 'translateX(0)', 'translateX(100%)');
  }

}
