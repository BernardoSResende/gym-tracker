import { Component, computed, input, signal } from '@angular/core';

export interface Point { label: string; value: number; detail: string; }

/** Single-series line chart: 2px line, 8px markers, hover/tap tooltip. The page shows the same data as a table. */
@Component({
  selector: 'app-line-chart',
  template: `
    @if (points().length > 1) {
      <svg [attr.viewBox]="'0 0 ' + W + ' ' + H" role="img" [attr.aria-label]="ariaLabel()" (mouseleave)="active.set(null)">
        @for (t of ticks(); track t.v) {
          <line [attr.x1]="P" [attr.x2]="W - 8" [attr.y1]="t.y" [attr.y2]="t.y" class="grid" />
          <text [attr.x]="P - 6" [attr.y]="t.y + 4" text-anchor="end" class="axis">{{ t.v }}</text>
        }
        <polyline [attr.points]="path()" class="line" />
        @for (p of xy(); track $index) {
          <circle [attr.cx]="p.x" [attr.cy]="p.y" r="14" class="hit" (mouseenter)="active.set($index)" (click)="active.set($index)" />
          <circle [attr.cx]="p.x" [attr.cy]="p.y" [attr.r]="active() === $index ? 6 : 4" class="dot" />
        }
        <text [attr.x]="P" [attr.y]="H - 4" class="axis">{{ points()[0].label }}</text>
        <text [attr.x]="W - 8" [attr.y]="H - 4" text-anchor="end" class="axis">{{ points()[points().length - 1].label }}</text>
      </svg>
      <p class="tip">{{ active() != null ? points()[active()!].label + ': ' + points()[active()!].detail : 'Tap a point for details' }}</p>
    } @else {
      <p class="muted">Log this exercise at least twice to see a chart.</p>
    }
  `,
  styles: `
    svg { width: 100%; height: auto; display: block; }
    .grid { stroke: var(--line); stroke-width: 1; }
    .axis { fill: var(--muted); font-size: 11px; }
    .line { fill: none; stroke: var(--accent); stroke-width: 2; stroke-linejoin: round; }
    .dot { fill: var(--accent); stroke: var(--card); stroke-width: 2; }
    .hit { fill: transparent; cursor: pointer; }
    .tip { font-size: .85rem; color: var(--text); min-height: 1.2em; margin: .25rem 0 0; }
  `,
})
export class LineChart {
  points = input.required<Point[]>();
  ariaLabel = input('Progress chart');
  active = signal<number | null>(null);
  readonly W = 340; readonly H = 180; readonly P = 40;

  private range = computed(() => {
    const v = this.points().map(p => p.value);
    let lo = Math.min(...v), hi = Math.max(...v);
    if (hi - lo < 1) { lo -= 1; hi += 1; }
    const pad = (hi - lo) * 0.1;
    return { lo: lo - pad, hi: hi + pad };
  });
  xy = computed(() => {
    const pts = this.points(), { lo, hi } = this.range();
    const n = Math.max(1, pts.length - 1);
    return pts.map((p, i) => ({
      x: this.P + (i / n) * (this.W - this.P - 8),
      y: 10 + (1 - (p.value - lo) / (hi - lo)) * (this.H - 34),
    }));
  });
  path = computed(() => this.xy().map(p => `${p.x},${p.y}`).join(' '));
  ticks = computed(() => {
    const { lo, hi } = this.range();
    return [0, 0.5, 1].map(f => {
      const v = lo + f * (hi - lo);
      return { v: Math.round(v), y: 10 + (1 - f) * (this.H - 34) };
    });
  });
}
