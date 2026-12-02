import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Button } from '@openng/optimus-ui/button';

@Component({
  selector: 'app-root',
  imports: [Button, RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
}
