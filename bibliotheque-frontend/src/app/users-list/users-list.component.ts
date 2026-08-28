import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Users } from '../_model/users';
import { UsersService } from '../_service/users.service';

@Component({
  selector: 'app-users-list',
  templateUrl: './users-list.component.html',
  styleUrls: ['./users-list.component.css']
})
export class UsersListComponent implements OnInit {

  users: Users[] = [];
  loading = false;
  errorMessage = '';

  constructor(private usersService: UsersService,
    private router: Router) { }

  ngOnInit(): void {
    this.getUsers();
  }

  getUsers() {
    this.loading = true;
    this.errorMessage = '';

    this.usersService.getUsersList().subscribe({
      next: data => {
        this.users = data;
        this.loading = false;
      },
      error: error => {
        this.errorMessage = this.extractErrorMessage(error, 'Le serveur est injoignable. Vérifiez que le backend est démarré.');
        this.loading = false;
      }
    });
  }

  userDetails(userId: number) {
    this.router.navigate(['user-details', userId ]);
  }

  updateUser(userId: number) {
    this.router.navigate(['update-user', userId ]);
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
