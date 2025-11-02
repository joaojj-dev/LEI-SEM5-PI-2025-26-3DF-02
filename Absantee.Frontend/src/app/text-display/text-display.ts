import {Component, Input} from '@angular/core';

@Component({
  selector: 'app-text-display',
  imports: [],
  templateUrl: './text-display.html',
  styleUrl: './text-display.css',
})
export class TextDisplay {
  @Input() text: string = '';
}
