import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { addIcons } from 'ionicons';
import { caretBack } from 'ionicons/icons';
import { Data } from '../services/data';
import { Alert } from '../services/alert';
import { IonBackButton, IonInput, IonButton, IonButtons, IonHeader, IonSpinner, IonTitle, IonToolbar, IonTextarea } from '@ionic/angular/standalone';

@Component({
  selector: 'app-settings',
  templateUrl: './settings.page.html',
  styleUrls: ['./settings.page.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule, IonInput, IonTextarea, IonHeader, IonToolbar, IonButtons, IonBackButton, IonTitle, IonButton, IonSpinner]
})
export class SettingsPage implements OnInit {
  alertService = inject(Alert)
  selectedImage: string = '../../assets/png-transparent-add-image-icon (1).png';
  companyData: any = {
    name: '',
    email: '',
    phone: '',
    address: '',
    Img: ''
  };
  dataService = inject(Data);
  imgFile: any;
  isSaving: boolean = false;

  constructor() {
    addIcons({ caretBack });
  }

  async ngOnInit() {
    this.companyData = await this.dataService.getCompany();
    // console.log(this.companyData);
    
  }
  triggerFileInput() {
    const fileInput = document.getElementById('hiddenFileInput') as HTMLInputElement;
    fileInput.click();
  }

  async handleImageUpload(event: any) {
    const file = event.target.files?.[0];
    this.imgFile = file;
    if (file) {
      this.selectedImage = await this.dataService.convertToBase64(file);
      // const images = document.getElementsByTagName("img");
      const firstImage = document.querySelector('img');
      if (firstImage) {
        firstImage.src = this.selectedImage;
      }
    }
  }


  async saveCompanyDetails(companyData: any) {

    this.isSaving = true;
    const imgUrl = this.imgFile ? await this.dataService.uploadImage(this.imgFile, this.companyData.name) : this.companyData.Img;
    this.companyData.Img = imgUrl
    // console.log(this.companyData.Img);
    await this.dataService.addCompany(companyData);
    this.isSaving = false;
    this.alertService.presentToast('Company details saved successfully.');
  }
}
