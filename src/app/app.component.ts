import { Component, OnInit, inject } from '@angular/core';
import { ShellComponent } from './layout/shell.component';
import { DataService } from './core/services/data.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [ShellComponent],
  template: `
    @if (data.ready()) {
      <app-shell />
    } @else {
      <div class="boot">Loading Aurora Hotel OS…</div>
    }
  `,
  styles: `
    .boot {
      min-height: 100vh;
      display: grid;
      place-items: center;
      font-family: 'Manrope', system-ui, sans-serif;
      color: #12303a;
      background: #eef4f6;
    }
  `,
})
export class AppComponent implements OnInit {
  data = inject(DataService);

  ngOnInit(): void {
    void this.data.init();
  }
}
