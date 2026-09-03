import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http'
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { BooksListComponent } from './books-list/books-list.component';
import { CreateBookComponent } from './create-book/create-book.component';
import { FormsModule } from '@angular/forms';
import { UpdateBookComponent } from './update-book/update-book.component';
import { BookDetailsComponent } from './book-details/book-details.component';
import { RegistrationComponent } from './registration/registration.component';
import { UsersListComponent } from './users-list/users-list.component';
import { UserDetailsComponent } from './user-details/user-details.component';
import { UpdateUserComponent } from './update-user/update-user.component';
import { LoginComponent } from './login/login.component';
import { LogoutComponent } from './logout/logout.component';
import { HeaderComponent } from './header/header.component';
import { HomeComponent } from './home/home.component';
import { BooksService } from './_service/books.service';
import { UsersService } from './_service/users.service';
import { RouterModule } from '@angular/router';
import { AuthGuard } from './_auth/auth.guard';
import { AuthInterceptor } from './_auth/auth.interceptor';
import { BackendOfflineInterceptor } from './_auth/backend-offline.interceptor';
import { ForbiddenComponent } from './forbidden/forbidden.component';
import { BorrowBookComponent } from './borrow-book/borrow-book.component';
import { ReturnBookComponent } from './return-book/return-book.component';
import { ReservationsComponent } from './reservations/reservations.component';
import { ReservationFormComponent } from './reservation-form/reservation-form.component';
import { ReservationsListComponent } from './reservations-list/reservations-list.component';
import { FooterComponent } from './footer/footer.component';
import { TranslatePipe } from './_service/i18n.pipe';
import { LucideAngularModule, Home, Book, Users, Calendar, ArrowLeftRight, LogIn, LogOut, Moon, Sun, Globe, Plus, Eye, Edit, Trash2, X, Check, AlertCircle, Loader, ChevronDown, Menu, BookOpen, Bookmark, User, Lock, ArrowRight, Heart, Shield, Clock, Settings, HelpCircle, Info, FileText, Search, ChevronRight, RotateCcw, WifiOff, MapPin } from 'lucide-angular';

@NgModule({
  declarations: [
    AppComponent,
    BooksListComponent,
    CreateBookComponent,
    UpdateBookComponent,
    BookDetailsComponent,
    RegistrationComponent,
    UsersListComponent,
    UserDetailsComponent,
    UpdateUserComponent,
    LoginComponent,
    LogoutComponent,
    HeaderComponent,
    HomeComponent,
    ForbiddenComponent,
    BorrowBookComponent,
    ReturnBookComponent,
    ReservationsComponent,
    ReservationFormComponent,
    ReservationsListComponent,
    FooterComponent,
    TranslatePipe,
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    HttpClientModule,
    FormsModule,
    RouterModule,
    LucideAngularModule.pick({ Home, Book, Users, Calendar, ArrowLeftRight, LogIn, LogOut, Moon, Sun, Globe, Plus, Eye, Edit, Trash2, X, Check, AlertCircle, Loader, ChevronDown, Menu, BookOpen, Bookmark, User, Lock, ArrowRight, Heart, Shield, Clock, Settings, HelpCircle, Info, FileText, Search, ChevronRight, RotateCcw, WifiOff, MapPin })
  ],
  providers: [
    AuthGuard,
    {
      provide: HTTP_INTERCEPTORS,
      useClass: AuthInterceptor,
      multi: true
    },
    {
      provide: HTTP_INTERCEPTORS,
      useClass: BackendOfflineInterceptor,
      multi: true
    },
    UsersService,
    BooksService
   ],
  bootstrap: [AppComponent]
})
export class AppModule { }
