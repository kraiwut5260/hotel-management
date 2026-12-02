import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-popup',
  standalone: true,
  template: `
    @if (open()) {
      <div class="backdrop" (click)="onBackdrop()" role="presentation">
        <div
          class="dialog"
          [class.wide]="wide()"
          [style.--accent]="accent()"
          (click)="$event.stopPropagation()"
          role="dialog"
          aria-modal="true"
        >
          <header class="dialog-head">
            <div class="titles">
              <p class="eyebrow">{{ eyebrow() }}</p>
              <h2>{{ title() }}</h2>
              @if (subtitle()) {
                <p class="sub">{{ subtitle() }}</p>
              }
            </div>
            <button type="button" class="close" (click)="closed.emit()" aria-label="Close">×</button>
          </header>
          <div class="dialog-body">
            <ng-content />
          </div>
        </div>
      </div>
    }
  `,
  styles: `
    .backdrop {
      position: fixed;
      inset: 0;
      z-index: 1000;
      background: rgba(10, 22, 30, 0.55);
      backdrop-filter: blur(6px);
      display: grid;
      place-items: center;
      padding: 1.25rem;
      animation: fadeIn 0.2s ease;
    }
    .dialog {
      width: min(920px, 100%);
      max-height: min(88vh, 900px);
      background: linear-gradient(165deg, #ffffff 0%, #f3f7f8 100%);
      border-radius: 20px;
      box-shadow: 0 30px 80px rgba(8, 30, 40, 0.35);
      border: 1px solid rgba(255, 255, 255, 0.7);
      display: flex;
      flex-direction: column;
      overflow: hidden;
      animation: rise 0.28s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .dialog.wide {
      width: min(1100px, 100%);
    }
    .dialog-head {
      display: flex;
      justify-content: space-between;
      gap: 1rem;
      padding: 1.25rem 1.5rem 1rem;
      border-bottom: 1px solid rgba(15, 60, 70, 0.08);
      background:
        linear-gradient(90deg, color-mix(in srgb, var(--accent, #0d9488) 14%, transparent), transparent 55%),
        #fff;
    }
    .eyebrow {
      margin: 0;
      font-size: 0.72rem;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      color: var(--accent, #0d9488);
      font-weight: 700;
    }
    h2 {
      margin: 0.2rem 0 0;
      font-family: 'Fraunces', Georgia, serif;
      font-size: 1.55rem;
      color: #12303a;
      font-weight: 600;
    }
    .sub {
      margin: 0.35rem 0 0;
      color: #5b717a;
      font-size: 0.92rem;
    }
    .close {
      width: 40px;
      height: 40px;
      border-radius: 12px;
      border: none;
      background: #eef3f5;
      color: #234;
      font-size: 1.5rem;
      line-height: 1;
      cursor: pointer;
      transition: background 0.15s, transform 0.15s;
    }
    .close:hover {
      background: #e2eaed;
      transform: scale(1.04);
    }
    .dialog-body {
      padding: 1.1rem 1.5rem 1.4rem;
      overflow: auto;
    }
    @keyframes fadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }
    @keyframes rise {
      from { opacity: 0; transform: translateY(18px) scale(0.98); }
      to { opacity: 1; transform: none; }
    }
  `,
})
export class PopupComponent {
  open = input(false);
  title = input('');
  subtitle = input('');
  eyebrow = input('Module');
  accent = input('#0d9488');
  wide = input(false);
  closeOnBackdrop = input(true);
  closed = output<void>();

  onBackdrop(): void {
    if (this.closeOnBackdrop()) this.closed.emit();
  }
}
