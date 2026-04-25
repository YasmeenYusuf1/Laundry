import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { NavbarComponent } from "../../core/layouts/components/navbar/navbar.component";

@Component({
  selector: 'app-home',
  imports: [RouterLink, RouterLinkActive, NavbarComponent],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
})
export class HomeComponent {}
