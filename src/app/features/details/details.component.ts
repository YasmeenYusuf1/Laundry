import { Component, OnInit, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { DashboardService } from '../../core/services/dashboard.service';
import { NavbarComponent } from "../../core/layouts/components/navbar/navbar.component";

@Component({
  selector: 'app-details',
  imports: [CommonModule, NavbarComponent],
  templateUrl: './details.component.html',
  styleUrl: './details.component.css',
})
export class DetailsComponent implements OnInit {
  laundry: any = null;
  loading = true;
  error = false;
  documents: { label: string, url: string }[] = [];

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private dashboardService: DashboardService,
    @Inject(PLATFORM_ID) private platformId: Object // 👈 add this
  ) {}

  ngOnInit(): void {
    const navigation = this.router.getCurrentNavigation();
    const stateData = navigation?.extras?.state?.['laundry'] 
      ?? (isPlatformBrowser(this.platformId) ? history.state?.laundry : null); // 👈 safe check

    if (stateData) {
      this.laundry = stateData;
      this.buildDocuments(stateData);
      this.loading = false;
    } else {
      const id = Number(this.route.snapshot.paramMap.get('id'));
      this.dashboardService.getLaundryById(id).subscribe({
        next: (res: any) => {
          this.laundry = res;
          this.buildDocuments(res);
          this.loading = false;
        },
        error: (err) => {
          console.error('Error:', err);
          this.error = true;
          this.loading = false;
        }
      });
    }
  }

  buildDocuments(res: any): void {
    this.documents = [
      { label: 'السجل التجاري', url: res.CommercialRegistrationImageUrl || '' },
      { label: 'عقد التأسيس', url: res.IncorporationContractImageUrl || '' },
      { label: 'رخصة المهنة', url: res.ProfessionalPracticelicenseImageUrl || '' },
      { label: 'صورة الضريبة', url: res.TaxNumberImageUrl || '' },
      { label: 'العنوان الوطني', url: res.NationalAddressImageUrl || '' },
      { label: 'صورة الهوية', url: res.NationalIdImageUrl || '' },
      { label: 'صورة الحساب البنكي', url: res.BankAccountImageUrl || '' },
      { label: 'البريد الرسمي', url: res.OfficalEmailImageUrl || '' },
    ];
  }

  goBack(): void {
    DashboardService.cachedLaundries = null; // 👈 forces fresh fetch
    this.router.navigate(['/laundry']);
  }
}