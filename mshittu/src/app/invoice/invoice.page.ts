import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { addIcons } from 'ionicons';
import { addOutline, closeOutline, createOutline, documentTextOutline, printOutline, trashOutline, } from 'ionicons/icons';
import { Router, RouterModule } from '@angular/router';
import { Data } from '../services/data';
import { NgSelectModule } from '@ng-select/ng-select';
import { Alert } from '../services/alert';
import { IonBackButton, IonBadge, IonButton, IonButtons, IonCard, IonCardContent, IonCardHeader, IonCardSubtitle, IonCardTitle, IonCol, IonContent, IonGrid, IonHeader, IonIcon, IonInfiniteScroll, IonInfiniteScrollContent, IonLabel, IonModal, IonRow, IonSearchbar, IonTitle, IonToolbar } from '@ionic/angular/standalone';


@Component({
  selector: 'app-invoice',
  templateUrl: './invoice.page.html',
  styleUrls: ['./invoice.page.scss'],
  standalone: true,
  imports: [CommonModule,IonInfiniteScroll,IonInfiniteScrollContent, IonGrid, IonModal, IonRow, IonCol, IonBadge, IonHeader, IonCardHeader, IonCardTitle, IonCardSubtitle, IonSearchbar, IonCardContent, IonToolbar, IonTitle, IonLabel, IonCard, IonContent, IonButton, IonBackButton, IonButtons, IonIcon, FormsModule, RouterModule, NgSelectModule]
})
export class InvoicePage implements OnInit {
  customerSelected: any;
  alertService = inject(Alert);
  router = inject(Router);
  dataService = inject(Data);
  isLoading: boolean = false;
  constructor() {
    addIcons({ addOutline, closeOutline, documentTextOutline, trashOutline, createOutline, printOutline })
  }
  async ionViewWillEnter() {
   await this.dataService.getNewData();
    this.dataService.getCustomers();
    // console.log(this.dataService.invoiceData())
  }

  ngOnInit() { }

  invoiceToDate(date: any) {
    return date.toDate();
  }

  async openModal(modal: any) {
    await modal.present();

  }
  goToEdit(id: any) {
    this.router.navigate(['create-invoice', id]);
  }
  async closeModal(modal: any) {
    await modal.dismiss();
  }
  async goToCreate(modal: any) {
    await this.closeModal(modal);
    this.router.navigate(['create-invoice', this.customerSelected]);
  }
  confirmDelete(invoiceId: any) {
    this.alertService.presentAlert('Confirm delete', invoiceId)
  }
  getPaidInvoicesCount() {
    return this.dataService.invoiceData().filter((invoice: any) => !invoice.balance).length;
  }
  getPendingInvoicesCount() {
    return this.dataService.invoiceData().filter((invoice: any) => invoice.balance).length;
  }
//   async getNewData(){
//   this.dataService.invoiceData().length = 0;
//   this.dataService.lastDoc = null
//   await this.dataService.getInvoices();
// }
  // Method 1: ionInput - Fires on every keystroke (Recommended)
  async onSearchInput(event: any) {
    // this.dataService.invoiceData().length = 0;
    const query = event.target.value?.toLowerCase().trim();
    if (!query || query.length < 2) {
      return;
    }
    else {

    }
    // console.log(query);

    this.isLoading = true
    // this.dataService.searchByKeywords('invoices', query)
    // .then((res: any) => {
    //   console.log(res);
    // })
    // Clear previous timeout
    // if (this.searchTimeout) {
    //   clearTimeout(this.searchTimeout);
    // }

    // If search is empty, clear results
    // if (!query || query.length < 2) {
    //   this.searchResults = [];
    //   return;
    // }

    // Debounce search to avoid too many Firebase calls
    // setTimeout(async () => {
    //   await this.performSearch(query);
    // }, 300); // Wait 300ms after user stops typing
  }
  async onIonInfinite(event: any) {
  await this.dataService.getInvoices();
    if (event) {
      event.target.complete();
    }

    // Disable infinite scroll if no more items
    // if (newItems.length < this.batchSize) {
    //   this.infiniteScroll.disabled = true;
    // }
  }
}
