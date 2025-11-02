import {Component} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {MenuBar} from './menu-bar/menu-bar';
import {TextDisplay} from './text-display/text-display';
import {ThreeEnvironment} from './three-environment/three-environment';

@Component({
  selector: 'app-root',
  imports: [FormsModule, TextDisplay, MenuBar, ThreeEnvironment],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  mainMenu: string[] = ['upper', 'lower'];
  mainText: string = 'hello World!\n';

  onButtonClick(name: string) {
    switch (name) {
      case 'upper':
        this.mainText = this.mainText.toUpperCase();
        break;
      case 'lower':
        this.mainText = this.mainText.toLowerCase();
        break;
    }
  }
}
