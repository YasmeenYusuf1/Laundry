import { Router, RouterLink, RouterModule } from '@angular/router';
import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { NavbarComponent } from "../../core/layouts/components/navbar/navbar.component";
import { DashboardService } from '../../core/services/dashboard.service';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [NavbarComponent, NgFor, NgIf, FormsModule, RouterLink, RouterModule],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css',
})
export class DashboardComponent implements OnInit {

  private service = inject(DashboardService);
  private cdr = inject(ChangeDetectorRef);
  router = inject(Router);
  saving = false;

  allData: any[] = [];
  pageData: any[] = [];
  totalItems = 0;
  pageSize = 5;
  currentPage = 1;
  selectedItem: any = null;
  showEditModal = false;
  searchTerm = '';
  loading = true;

  get totalPages() { return Math.ceil(this.totalItems / this.pageSize) || 1; }
  get rangeLabel() {
    if (this.totalItems === 0) return '0 من 0';
    const start = (this.currentPage - 1) * this.pageSize + 1;
    const end = Math.min(this.currentPage * this.pageSize, this.totalItems);
    return `${start} – ${end} من ${this.totalItems}`;
  }

  ngOnInit() { this.loadPage(1); }

  loadPage(page: number) {
    if (DashboardService.cachedLaundries) {
      this.allData = DashboardService.cachedLaundries;
      this.totalItems = this.allData.length;
      this.currentPage = page;
      const start = (page - 1) * this.pageSize;
      this.pageData = [...this.allData.slice(start, start + this.pageSize)];
      this.loading = false;
      this.cdr.detectChanges();
      return;
    }

    this.loading = true;
    this.service.getAllLaundries().subscribe({
      next: (res: any[]) => {
        DashboardService.cachedLaundries = res;
        this.allData = res;
        this.totalItems = this.allData.length;
        this.currentPage = page;
        const start = (page - 1) * this.pageSize;
        this.pageData = [...this.allData.slice(start, start + this.pageSize)];
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('API error:', err);
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  goToPage(page: number) {
    if (page < 1 || page > this.totalPages) return;
    const filtered = this.allData.filter(item =>
      item.Name?.toLowerCase().includes(this.searchTerm.toLowerCase())
    );
    const start = (page - 1) * this.pageSize;
    this.pageData = [...filtered.slice(start, start + this.pageSize)];
    this.currentPage = page;
    this.cdr.detectChanges();
  }

  onPageSizeChange(size: number) {
    this.pageSize = size;
    this.pageData = [...this.allData.slice(0, this.pageSize)];
    this.currentPage = 1;
    this.cdr.detectChanges();
  }

  openEdit(item: any) {
    const id = item.Id;
    if (!id) { console.error('Could not find ID on item:', item); return; }
    this.service.getLaundryById(id).subscribe({
      next: (res) => {
        this.selectedItem = { ...res };
        this.showEditModal = true;
        this.cdr.detectChanges();
      },
      error: (err) => console.error(err)
    });
  }

  closeEdit() { this.showEditModal = false; this.selectedItem = null; }

  saveEdit() {
    this.saving = true;
    const payload = {
      Id: this.selectedItem.Id,
      Name: this.selectedItem.Name,
      BankAccount: this.selectedItem.BankAccount,
      Email: this.selectedItem.Email,
      PhoneNumber: this.selectedItem.PhoneNumber,
      CommercialRegistrationImageUrl: this.selectedItem.CommercialRegistrationImageUrl,
      IncorporationContractImageUrl: this.selectedItem.IncorporationContractImageUrl,
      ProfessionalPracticelicenseImageUrl: this.selectedItem.ProfessionalPracticelicenseImageUrl,
      TaxNumberImageUrl: this.selectedItem.TaxNumberImageUrl,
      NationalAddressImageUrl: this.selectedItem.NationalAddressImageUrl,
      NationalIdImageUrl: this.selectedItem.NationalIdImageUrl,
      BankAccountImageUrl: this.selectedItem.BankAccountImageUrl,
      OfficalEmailImageUrl: this.selectedItem.OfficalEmailImageUrl,
      Branches: [], LaundryUsers: [], Coupons: []
    };
  
    this.service.updateLaundry(payload).subscribe({
      next: () => {
   
        const index = this.allData.findIndex(i => i.Id === payload.Id);
        if (index !== -1) {
          this.allData[index] = { ...this.allData[index], ...payload };
          DashboardService.cachedLaundries = [...this.allData];
          const start = (this.currentPage - 1) * this.pageSize;
          this.pageData = [...this.allData.slice(start, start + this.pageSize)];
        }
        this.saving = false;
        this.showEditModal = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Save failed:', err.error);
        this.saving = false;
        this.cdr.detectChanges();
      }
    });
  }

  deleteItem(item: any) {
    if (!confirm('هل أنت متأكد من حذف هذا العنصر؟')) return;


    this.allData = this.allData.filter(i => i.Id !== item.Id);
    DashboardService.cachedLaundries = [...this.allData];
    this.totalItems = this.allData.length;
    const start = (this.currentPage - 1) * this.pageSize;
    this.pageData = [...this.allData.slice(start, start + this.pageSize)];
    this.cdr.detectChanges();

  
    this.service.deleteLaundry(item.Id).subscribe({
      next: () => console.log('Deleted successfully'),
      error: (err) => {
        console.error('Delete failed:', err.error);
        DashboardService.cachedLaundries = null;
        this.loadPage(this.currentPage);
      }
    });
  }

  showAddModal = false;
  newItem: any = {
    Name: '', BankAccount: '', Email: '', PhoneNumber: '',
    CommercialRegistrationImageUrl: '', IncorporationContractImageUrl: '',
    ProfessionalPracticelicenseImageUrl: '', TaxNumberImageUrl: '',
    NationalAddressImageUrl: '', NationalIdImageUrl: '',
    BankAccountImageUrl: '', OfficalEmailImageUrl: '',
    Branches: [], LaundryUsers: [], Coupons: []
  };

  openAdd() {
    this.newItem = {
      Name: '', BankAccount: '', Email: '', PhoneNumber: '',
      CommercialRegistrationImageUrl: '', IncorporationContractImageUrl: '',
      ProfessionalPracticelicenseImageUrl: '', TaxNumberImageUrl: '',
      NationalAddressImageUrl: '', NationalIdImageUrl: '',
      BankAccountImageUrl: '', OfficalEmailImageUrl: '',
      Branches: [], LaundryUsers: [], Coupons: []
    };
    this.showAddModal = true;
  }

  closeAdd() { this.showAddModal = false; }

  saveAdd() {
    const itemToAdd = { ...this.newItem, Id: Date.now() };

    this.allData = [itemToAdd, ...this.allData];
    DashboardService.cachedLaundries = [...this.allData];
    this.totalItems = this.allData.length;
    const start = (this.currentPage - 1) * this.pageSize;
    this.pageData = [...this.allData.slice(start, start + this.pageSize)];
    this.showAddModal = false;
    this.cdr.detectChanges();

    this.service.insertLaundry(this.newItem).subscribe({
      next: () => {
        console.log('Inserted successfully');
        DashboardService.cachedLaundries = null;
        this.loadPage(this.currentPage);
      },
      error: (err) => {
        console.error('Insert failed:', err.error);
        DashboardService.cachedLaundries = null;
        this.loadPage(this.currentPage);
      }
    });
  }

  onSearch(term: string) {
    this.searchTerm = term;
    const filtered = this.allData.filter(item =>
      item.Name?.toLowerCase().includes(term.toLowerCase())
    );
    this.totalItems = filtered.length;
    this.currentPage = 1;
    this.pageData = [...filtered.slice(0, this.pageSize)];
    this.cdr.detectChanges();
  }

  goToDetails(item: any): void {
    this.router.navigate(['/laundry', item.Id], { state: { laundry: item } });
  }
}