import { Component, inject } from '@angular/core';
import { RouterModule } from '@angular/router';
import { IonHeader, IonToolbar, IonTitle, IonContent, IonIcon, IonGrid, IonRow, IonCol, IonCard, IonCardContent, IonButton } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { cogOutline, documentTextOutline, exitOutline, peopleOutline} from 'ionicons/icons';
import { Data } from '../services/data';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  imports: [IonHeader,IonButton,IonToolbar, IonTitle, IonContent, IonIcon, IonGrid, IonRow, IonCol, IonCard, IonCardContent,RouterModule],
})
export class HomePage {
  dataService = inject(Data)
  constructor() {
    addIcons({peopleOutline,exitOutline,cogOutline,documentTextOutline})
  }

  readData() {
    const data =  [
          
        
      
    ]
    
    
  }
}
