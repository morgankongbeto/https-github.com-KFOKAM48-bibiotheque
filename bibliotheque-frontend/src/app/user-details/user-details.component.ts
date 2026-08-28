import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Books } from '../_model/books';
import { Borrow } from '../_model/borrow';
import { Users } from '../_model/users';
import { BooksService } from '../_service/books.service';
import { BorrowService } from '../_service/borrow.service';
import { UsersService } from '../_service/users.service';

@Component({
  selector: 'app-user-details',
  templateUrl: './user-details.component.html',
  styleUrls: ['./user-details.component.css']
})
export class UserDetailsComponent implements OnInit {

  id: number;
  book: Books;
  borrow: Borrow[] = [];
  user: Users;
  loading = false;
  errorMessage = '';

  constructor(private route: ActivatedRoute,
    private bookService: BooksService,
    private borrowService: BorrowService,
    public userService: UsersService
  ) { }

  ngOnInit(): void {
    this.id = this.route.snapshot.params['userId'];
    this.user = new Users();
    this.loadData();
  }

  public loadData() {
    this.loading = true;
    this.errorMessage = '';

    this.userService.getUserById(this.id).subscribe({
      next: data => {
        this.user = data;
        this.getBorrowedByUser(this.id);
      },
      error: error => {
        this.errorMessage = this.extractErrorMessage(error, 'Le serveur est injoignable. Vérifiez que le backend est démarré.');
        this.loading = false;
      }
    });
  }

  private getBorrowedByUser(userId: number) {
    this.borrowService.getBooksBorrowedByUser(userId).subscribe({
      next: data => {
        this.borrow = data;
        this.loading = false;
      },
      error: error => {
        this.errorMessage = this.extractErrorMessage(error, "L'historique des emprunts est indisponible.");
        this.loading = false;
      }
    });
  }

  private extractErrorMessage(error: any, fallback: string): string {
    if (error && error.error && error.error.message) {
      return this.toReadableMessage(error.error.message, fallback);
    }

    if (error && error.status === 0) {
      return 'Le serveur est injoignable. Vérifiez que le backend est démarré.';
    }

    return fallback;
  }

  private toReadableMessage(message: string, fallback: string): string {
    const technicalWords = [
      'could not execute statement',
      'ConstraintViolationException',
      'DataIntegrityViolationException',
      'nested exception',
      'SQL [',
      'detached entity'
    ];

    if (technicalWords.some(word => message.includes(word))) {
      return fallback;
    }

    return message;
  }
}
