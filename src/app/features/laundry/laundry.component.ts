import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { NavbarComponent } from "../../core/layouts/components/navbar/navbar.component";
import { DashboardService } from '../../core/services/dashboard.service';

interface UploadedFile {
  name: string;
  preview: string;
  uploaded: boolean;
}

@Component({
  selector: 'app-laundry',
  standalone: true,
  imports: [CommonModule, FormsModule, NavbarComponent],
  templateUrl: './laundry.component.html',
  styleUrl: './laundry.component.css',
})
export class LaundryComponent {

  constructor(
    private dashboardService: DashboardService,
    private router: Router
  ) {}

  currentStep = 0;
  validationError = '';

  steps = [
    { label: 'البيانات الاساسية' },
    { label: 'الملفات 1' },
    { label: 'الملفات 2' },
    { label: 'الملفات 3' },
    { label: 'الملفات 4' },
    { label: 'المستخدمون' },
    { label: 'معاينة' },
  ];

  form = {
    name: '',
    accountNumber: '',
    email: '',
    phone: '',
  };

  user = {
    name: '',
    familyName: '',
    phone: '',
    email: '',
    gender: '',
    password: '',
    photoPreview: '',
  };

  showPassword = false;
  isSaving = false;
  saveError = '';

  files: { [key: string]: UploadedFile } = {
    commercialRecord:   { name: '', preview: '', uploaded: false },
    foundingContract:   { name: '', preview: '', uploaded: false },
    practiceLicense:    { name: '', preview: '', uploaded: false },
    taxNumber:          { name: '', preview: '', uploaded: false },
    nationalAddress:    { name: '', preview: '', uploaded: false },
    ownerID:            { name: '', preview: '', uploaded: false },
    bankAccount:        { name: '', preview: '', uploaded: false },
    officialEmail:      { name: '', preview: '', uploaded: false },
  };

  goTo(step: number) {
    if (step >= 0 && step < this.steps.length) {
      this.currentStep = step;
    }
  }

  next() {
    if (this.canProceed()) {
      this.validationError = '';
      this.goTo(this.currentStep + 1);
    }
  }

  prev() {
    this.validationError = '';
    this.goTo(this.currentStep - 1);
  }

  canProceed(): boolean {
    this.validationError = '';
    switch (this.currentStep) {
      case 0:
        if (!this.form.name || !this.form.accountNumber || !this.form.email || !this.form.phone) {
          this.validationError = 'يرجى تعبئة جميع الحقول المطلوبة.';
          return false;
        }
        break;
      case 1:
        if (!this.files['commercialRecord'].uploaded || !this.files['foundingContract'].uploaded) {
          this.validationError = 'يرجى رفع جميع الملفات المطلوبة.';
          return false;
        }
        break;
      case 2:
        if (!this.files['practiceLicense'].uploaded || !this.files['taxNumber'].uploaded) {
          this.validationError = 'يرجى رفع جميع الملفات المطلوبة.';
          return false;
        }
        break;
      case 3:
        if (!this.files['nationalAddress'].uploaded || !this.files['ownerID'].uploaded) {
          this.validationError = 'يرجى رفع جميع الملفات المطلوبة.';
          return false;
        }
        break;
      case 4:
        if (!this.files['bankAccount'].uploaded || !this.files['officialEmail'].uploaded) {
          this.validationError = 'يرجى رفع جميع الملفات المطلوبة.';
          return false;
        }
        break;
      case 5:
        if (!this.user.name || !this.user.familyName || !this.user.phone ||
            !this.user.email || !this.user.gender || !this.user.password) {
          this.validationError = 'يرجى تعبئة جميع بيانات المستخدم.';
          return false;
        }
        break;
    }
    return true;
  }

  isCompleted(index: number): boolean { return index < this.currentStep; }
  isActive(index: number): boolean { return index === this.currentStep; }

  onFileChange(event: Event, key: string) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      const file = input.files[0];
      const reader = new FileReader();
      reader.onload = (e) => {
        this.files[key] = {
          name: file.name,
          preview: e.target?.result as string,
          uploaded: true,
        };
      };
      reader.readAsDataURL(file);
    }
  }

  onUserPhotoChange(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      const reader = new FileReader();
      reader.onload = (e) => {
        this.user.photoPreview = e.target?.result as string;
      };
      reader.readAsDataURL(input.files[0]);
    }
  }

  isImage(preview: string): boolean { return preview.startsWith('data:image'); }

  filesGroup1Uploaded(): boolean { return this.files['commercialRecord'].uploaded && this.files['foundingContract'].uploaded; }
  filesGroup2Uploaded(): boolean { return this.files['practiceLicense'].uploaded && this.files['taxNumber'].uploaded; }
  filesGroup3Uploaded(): boolean { return this.files['nationalAddress'].uploaded && this.files['ownerID'].uploaded; }
  filesGroup4Uploaded(): boolean { return this.files['bankAccount'].uploaded && this.files['officialEmail'].uploaded; }

  save() {
    this.isSaving = true;
    this.saveError = '';
  
    const payload = {
      Name: this.form.name,
      BankAccount: this.form.accountNumber,
      Email: this.form.email,
      PhoneNumber: this.form.phone,
      CommercialRegistrationImageUrl: this.files['commercialRecord'].preview || '',
      IncorporationContractImageUrl:  this.files['foundingContract'].preview || '',
      ProfessionalPracticelicenseImageUrl: this.files['practiceLicense'].preview || '',
      TaxNumberImageUrl:          this.files['taxNumber'].preview || '',
      NationalAddressImageUrl:    this.files['nationalAddress'].preview || '',
      NationalIdImageUrl:         this.files['ownerID'].preview || '',
      BankAccountImageUrl:        this.files['bankAccount'].preview || '',
      OfficalEmailImageUrl:       this.files['officialEmail'].preview || '',
      Branches: [],
      LaundryUsers: [
        {
          Name:       this.user.name,
          FamilyName: this.user.familyName,
          Email:      this.user.email,
          Phone:      this.user.phone,
          Gender:     Number(this.user.gender),
          Password:   this.user.password,
        }
      ],
      Coupons: []
    };
  
    
    this.isSaving = false;
    this.router.navigate(['/dashboard']);
 
    this.dashboardService.insertLaundry(payload).subscribe({
      next: () => {
        console.log('Inserted successfully');
      },
      error: (err) => {
        console.error('Insert error:', err.error);
      }
    });
  }


  
}