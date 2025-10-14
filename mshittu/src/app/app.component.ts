import { Component, ViewEncapsulation } from '@angular/core';
import { IonApp, IonRouterOutlet } from '@ionic/angular/standalone';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  encapsulation: ViewEncapsulation.None,
  imports: [IonApp, IonRouterOutlet, ],
})
export class AppComponent {
  constructor() {}
}
