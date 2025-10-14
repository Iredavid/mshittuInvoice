import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { IonButton, IonContent, IonHeader, IonLabel, IonModal, IonSegment, IonSegmentButton, IonSegmentContent, IonSegmentView, IonSelectOption, IonTitle, IonToolbar } from '@ionic/angular/standalone';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: true,
  imports: [IonContent, IonHeader, IonButton, IonLabel, IonSegmentView, IonSelectOption, IonSegmentContent, IonSegmentButton, IonModal, IonSegment, IonTitle, IonToolbar, CommonModule, FormsModule,ReactiveFormsModule]
})
export class LoginPage implements OnInit {
fb = inject(FormBuilder)
myForm!: FormGroup;
login!: FormGroup;

  constructor() { }

  ngOnInit() {
    this.myForm = this.fb.group({
      firstname: [''],
      lastname: [''],
      email: [''],
      sex: [''],
      phonenumber: [''],
      bloodgroup: [''],
      genotype: [''],
      nin: [''],
      password: ['']
  });



}

onSubmit() {
  console.log(this.myForm.value);
}

onSignup() {
  console.log(this.login.value);
}

}
