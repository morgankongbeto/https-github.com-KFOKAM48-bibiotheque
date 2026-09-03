import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class BackendStatusService {

  private _offline = new BehaviorSubject<boolean>(false);
  offline$ = this._offline.asObservable();

  get isOffline(): boolean {
    return this._offline.value;
  }

  setOffline(value: boolean): void {
    if (this._offline.value !== value) {
      this._offline.next(value);
    }
  }
}
