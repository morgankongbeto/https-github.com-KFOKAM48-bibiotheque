import { Pipe, PipeTransform, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { I18nService } from './i18n.service';
import { Subscription } from 'rxjs';

@Pipe({
  name: 't',
  pure: false
})
export class TranslatePipe implements PipeTransform, OnDestroy {

  private lastKey = '';
  private lastValue = '';
  private sub: Subscription;

  constructor(
    private i18n: I18nService,
    private cdr: ChangeDetectorRef
  ) {
    this.sub = this.i18n.lang$.subscribe(() => {
      this.lastValue = this.i18n.t(this.lastKey);
      this.cdr.markForCheck();
    });
  }

  transform(key: string): string {
    if (key !== this.lastKey) {
      this.lastKey = key;
      this.lastValue = this.i18n.t(key);
    }
    return this.lastValue;
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
  }
}
