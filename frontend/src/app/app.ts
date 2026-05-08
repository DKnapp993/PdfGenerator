import { Component } from '@angular/core';
import { PdfGenerator } from './pdf-generator/pdf-generator';

@Component({
  selector: 'app-root',
  imports: [PdfGenerator],
  template: `<app-pdf-generator />`,
})
export class App {}
