import {Component, EventEmitter, Input, Output} from '@angular/core';

@Component({
  selector: 'app-menu-bar',
  exportAs: 'app-menu-bar',
  imports: [],
  templateUrl: './menu-bar.html',
  styleUrl: './menu-bar.css',
})

export class MenuBar {
  @Input() buttonNames: string[] = [];
  @Input() buttonStyles: string[] = [];

  @Output() buttonClick = new EventEmitter<string>();
  handleClick(item: string) {
    this.buttonClick.emit(item);
  }
}
