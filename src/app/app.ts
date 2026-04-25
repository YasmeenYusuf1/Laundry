import { Component, inject, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NgxSpinnerModule, NgxSpinnerService } from "ngx-spinner";
import { GlobalLoaderComponent } from "./core/layouts/components/global-loader/global-loader.component";
import { LoaderService } from './core/services/loader.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, NgxSpinnerModule, GlobalLoaderComponent],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('laundry');
  loader = inject(LoaderService)

  ngOnInit(): void {
    
  }
}
