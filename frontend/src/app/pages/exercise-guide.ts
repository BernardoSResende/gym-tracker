import { Component, OnDestroy, OnInit, computed, input, signal } from '@angular/core';
import { imageUrls, tutorialFor, videoSearchUrl } from '../core/tutorials';

/** Start/end illustration that alternates like a GIF, plus setup / execution / mistakes cues. */
@Component({
  selector: 'app-exercise-guide',
  template: `
    @if (t(); as t) {
      @if (images().length) {
        <figure class="anim" (click)="paused.set(!paused())">
          <img [src]="images()[frame()]" [alt]="name() + (frame() ? ' end position' : ' start position')" width="420" height="620" loading="lazy" />
          <figcaption>{{ frame() ? 'End' : 'Start' }}{{ paused() ? ' · paused, tap to play' : ' · tap to pause' }}</figcaption>
        </figure>
        @if (t.imageNote) { <p class="note">{{ t.imageNote }}</p> }
      }
      <p><b>Machine:</b> {{ t.machine }}</p>
      <p><b>Works:</b> {{ t.muscles }}</p>
      <h4>Setup</h4><ul>@for (s of t.setup; track $index) { <li>{{ s }}</li> }</ul>
      <h4>Execution</h4><ol>@for (s of t.execution; track $index) { <li>{{ s }}</li> }</ol>
      <h4>Avoid</h4><ul class="avoid">@for (s of t.mistakes; track $index) { <li>{{ s }}</li> }</ul>
      @if (t.breathing) { <p><b>Breathing:</b> {{ t.breathing }}</p> }
    }
    <a class="video" [href]="video()" target="_blank" rel="noopener">▶ Watch form videos on YouTube</a>
    @if (images().length) { <p class="credit">Illustration: Everkinetic (everkinetic.com), CC BY-SA 4.0</p> }
  `,
  styles: `
    .anim { margin: .5rem 0; background: #fff; border-radius: 10px; padding: .5rem; text-align: center; }
    .anim img { max-width: 100%; height: auto; max-height: 300px; width: auto; display: block; margin: 0 auto; }
    figcaption { color: #444; font-size: .75rem; }
    .note, .credit { color: var(--muted); font-size: .75rem; margin: .25rem 0; }
    h4 { margin: .75rem 0 .25rem; font-size: .9rem; }
    ul, ol { padding-left: 1.2rem; margin: 0; } li { margin: .2rem 0; font-size: .9rem; }
    .avoid li::marker { content: '✕  '; color: var(--danger); }
    .video { display: inline-block; margin-top: .75rem; color: var(--accent); }
  `,
})
export class ExerciseGuide implements OnInit, OnDestroy {
  name = input.required<string>();
  t = computed(() => tutorialFor(this.name()));
  images = computed(() => { const t = this.t(); return t ? imageUrls(t) : []; });
  video = computed(() => videoSearchUrl(this.name()));
  frame = signal(0);
  paused = signal(false);
  private timer?: ReturnType<typeof setInterval>;

  ngOnInit() { this.timer = setInterval(() => { if (!this.paused()) this.frame.update(f => 1 - f); }, 1100); }
  ngOnDestroy() { clearInterval(this.timer); }
}
