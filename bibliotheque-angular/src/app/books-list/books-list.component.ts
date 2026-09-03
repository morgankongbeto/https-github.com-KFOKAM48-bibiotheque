import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Books } from '../_model/books'
import { BooksService } from '../_service/books.service';

@Component({
  selector: 'app-books-list',
  templateUrl: './books-list.component.html',
  styleUrls: ['./books-list.component.css']
})
export class BooksListComponent implements OnInit {

  books: Books[] = [];
  loading = false;
  errorMessage = '';

  constructor(private booksService: BooksService,
    private router: Router) { }

  ngOnInit(): void {
    this.getBooks();
  }

  public getBooks() {
    this.loading = true;
    this.errorMessage = '';

    this.booksService.getBooksList().subscribe({
      next: data => {
        this.books = data;
        this.loading = false;
      },
      error: error => {
        this.errorMessage = this.extractErrorMessage(error, 'Le serveur est injoignable. Vérifiez que le backend est démarré.');
        this.loading = false;
      }
    });
  }

  updateBook(bookId: number) {
    this.router.navigate(['update-book', bookId ]);
  }

  deleteBook(bookId: number) {
    this.booksService.deleteBook(bookId).subscribe({
      next: data => {
        this.getBooks();
      },
      error: error => {
        this.errorMessage = this.extractErrorMessage(error, 'La suppression du livre a échoué.');
      }
    });
  }

  bookDetails(bookId: number) {
    this.router.navigate(['book-details', bookId ]);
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
