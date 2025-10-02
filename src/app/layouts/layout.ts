import { Component } from "@angular/core";
import { RouterOutlet } from "@angular/router";
import { HeaderComponent } from "../components/header/header";

@Component({
    selector: 'app-layout',
    templateUrl: 'layout.html',
    standalone: true,
    imports: [
        RouterOutlet,
        HeaderComponent,
    ],
})
export class MainLayout {}