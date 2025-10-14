import { Component, inject, OnInit,} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { addIcons } from 'ionicons';
import { addOutline, closeOutline, lockClosed, personOutline } from 'ionicons/icons';
import { Data } from '../services/data';
import { IonBackButton, IonButton, IonButtons, IonContent, IonHeader, IonIcon, IonInput, IonItem, IonLabel, IonList, IonModal, IonSearchbar, IonSpinner, IonTitle, IonToolbar } from '@ionic/angular/standalone';
import { Alert } from '../services/alert';

@Component({
  selector: 'app-customers',
  templateUrl: './customers.page.html',
  styleUrls: ['./customers.page.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule,IonSpinner,IonHeader,IonToolbar,IonTitle,IonContent,IonList,IonItem,IonLabel,IonInput,IonButton,IonBackButton,IonIcon,IonSearchbar,IonButtons,IonModal,ReactiveFormsModule]
})
export class CustomersPage implements OnInit {
alertService = inject(Alert)
dataService = inject(Data)
fb = inject(FormBuilder)
customerForm!: FormGroup;
isSaving: boolean = false;

  constructor() {
    addIcons({ addOutline, personOutline,lockClosed,closeOutline });    
  }

  async ngOnInit() {
    await this.dataService.getCustomers();
    this.customerForm = this.fb.group({
      name: ['', Validators.required],
      address: ['', Validators.required],
      phone: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
    })
  }
  async openModal(modal: any) {
    await modal.present()
  }

  async closeModal(modal:any) {
    await modal.dismiss()
  }

  async addCustomer(modal:any) {
    this.isSaving = true;
    await this.dataService.addCustomer(this.customerForm.value);
    await this.dataService.getCustomers()
    await this.closeModal(modal);
    await this.alertService.presentToast('Customer added successfully')
    this.customerForm.reset();    
  }
}
