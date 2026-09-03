import { Injectable } from '@angular/core';
import {
  HttpErrorResponse,
  HttpEvent,
  HttpHandler,
  HttpInterceptor,
  HttpRequest
} from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { BackendStatusService } from '../_service/backend-status.service';

@Injectable()
export class BackendOfflineInterceptor implements HttpInterceptor {

  constructor(private backendStatus: BackendStatusService) {}

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    return next.handle(req).pipe(
      catchError((err: HttpErrorResponse) => {
        // status 0  = network down / CORS / backend offline
        // 502/503/504 = backend unreachable
        const isOffline = err.status === 0 || [502, 503, 504].includes(err.status);
        this.backendStatus.setOffline(isOffline);
        return throwError(() => err);
      })
    );
  }
}
