import { AfterViewChecked, Component, inject, OnInit, } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ReorderEndCustomEvent } from '@ionic/angular';
import { addOutline, callOutline, locationOutline, mailOutline, pricetag, saveOutline, trashOutline } from 'ionicons/icons';
import { addIcons } from 'ionicons';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { Data } from '../services/data';
import { Alert } from '../services/alert';
import { IonBackButton, IonButton, IonButtons, IonCard, IonCardContent, IonCardHeader, IonCardTitle, IonCol, IonContent, IonDatetime, IonGrid, IonHeader, IonIcon, IonInput, IonItem, IonItemGroup, IonLabel, IonList, IonReorder, IonReorderGroup, IonRow, IonSpinner, IonText, IonTitle, IonToolbar } from '@ionic/angular/standalone';
import { ChangeDetectorRef } from '@angular/core';

@Component({ 
  selector: 'app-create-invoice',
  templateUrl: './create-invoice.page.html',
  styleUrls: ['./create-invoice.page.scss'],
  standalone: true,
  imports: [CommonModule, IonHeader, IonToolbar, IonBackButton, IonTitle, IonButton, IonSpinner, IonButtons, IonCardHeader, IonCardTitle, IonCardContent, IonReorder, IonReorderGroup, IonItemGroup, IonGrid, IonRow, IonCol, IonText, IonInput, IonList, IonItemGroup, IonItem, IonCard, IonDatetime, IonIcon, IonContent, FormsModule, IonLabel, RouterModule]
})
export class CreateInvoicePage implements OnInit, AfterViewChecked {
  cdr = inject(ChangeDetectorRef)
  route = inject(ActivatedRoute)
  dataService = inject(Data);
  alertService = inject(Alert)
  customerData: any = {}
  isSaving: boolean = false;
  amountPaid: number = 0;
  tax: number = 7.5;
  companyDet: any;

  constructor() {
    addIcons({ trashOutline, addOutline, saveOutline, pricetag, locationOutline, callOutline, mailOutline });
  }
  ngAfterViewChecked(): void {
    this.cdr.detectChanges();
  }


  async ngOnInit() {
    await this.getCustomerData();
    this.companyDet = await this.dataService.getCompany()
  }



  handleReorderEnd(event: ReorderEndCustomEvent) {
    event.detail.complete(this.invoice.items);
    this.updateSerialNumbers();
  }
  updateDate(date: any) {
    // console.log(new Date(date.detail.value));
    this.invoice.date = new Date(date.detail.value);
  }

  invoice = {
    date: new Date(),
    items: [
      { sn: 1, quantity: 1, price: 0, description: '', discount: 0, lineTotal: 0 }
    ]
  };

  addItem() {
    this.invoice.items.push({ sn: 1, quantity: 1, price: 0, description: '', discount: 0, lineTotal: 0, });
    this.updateSerialNumbers();
  }

  removeItem(index: number) {
    this.invoice.items.splice(index, 1);
    this.updateSerialNumbers();

  }
  updateSerialNumbers() {
    this.invoice.items.forEach((item: { sn: any; }, i: number) => {
      item.sn = i + 1; // serial numbers start at 1
    });
  }


  async saveInvoice() {
    this.isSaving = true;
    // create a copy of items with lineTotal calculated
    const itemsWithTotals = this.invoice.items.map((item: any) => ({
      ...item,
      // lineTotal: this.calculateLineTotal(item),
      // discount: this.calculateDiscount(item),
      // tax: this.calculateTax(item),
    }));
    const finalInvoice = {
      ...this.invoice,
      items: itemsWithTotals,  // ✅ include computed lineTotals
      customerName: this.customerData.name,
      subtotal: this.Total,
      tax:this.tax,
      totalTax: this.taxNumber(),
      totalPrice: this.TotalPrice,
      address: this.customerData.address,
      phone: this.customerData.phone,
      email: this.customerData.email,
      paid: this.amountPaid,
      balance: this.Balance,
      compImg: this.companyDet.Img,
      compName: this.companyDet.name,
      compAddress: this.companyDet.address,
      compEmail: this.companyDet.email,
      compPhone: this.companyDet.phone,
      compWebsite: this.companyDet.website,
      compBankName: this.companyDet.bankName,
      compAcctName: this.companyDet.acctName,
      compAcctNumber: this.companyDet.acctNumber,
    };
    // console.log('Invoice saved:', finalInvoice);
    await this.dataService.addInvoice(finalInvoice);
    this.isSaving = false;
    this.alertService.presentToast('Invoice saved successfully');
  }


  get Total(): number {
    return this.invoice?.items.reduce(
      (sum: number, item: any) => sum + Number(item.lineTotal || 0),
      0
    );
  }

  taxNumber(){
    return (this.tax / 100) * this.Total
  }


  get TotalPrice(): number {
    return this.Total + ((this.tax / 100) * this.Total);
  }
  get Balance(): number {
    return this.TotalPrice - this.amountPaid;
  }

  calculateLineTotal(item: any): number {
    const linePrice = item.quantity * item.price;
    const discounted = linePrice - ((item.discount / 100) * linePrice);
    item.lineTotal = discounted;
    return discounted
  }

  async getCustomerData() {
    const customerId = this.route.snapshot.paramMap.get('id');
    this.customerData = await this.dataService.getCustomerDataById(customerId)
  }



}
