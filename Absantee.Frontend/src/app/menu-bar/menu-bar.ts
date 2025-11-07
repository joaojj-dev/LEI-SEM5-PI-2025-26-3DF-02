import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-menu-bar',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './menu-bar.html',
  styleUrls: ['./menu-bar.css']
})
export class MenuBar {
  @Input() buttonNames: string[] = [];
  @Output() buttonClick = new EventEmitter<string>();
  handleClick(item: string) {
    this.buttonClick.emit(item);
  }
}
