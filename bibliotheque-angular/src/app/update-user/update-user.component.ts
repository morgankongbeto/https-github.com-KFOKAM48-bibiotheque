import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Users } from '../_model/users';
import { UsersService } from '../_service/users.service';

@Component({
  selector: 'app-update-user',
  templateUrl: './update-user.component.html',
  styleUrls: ['./update-user.component.css']
})
export class UpdateUserComponent implements OnInit {

  userId: number;
  user: Users = Object.assign(new Users(), { role: [{ roleName: '' }] });
  errorMessage = '';
  constructor(private usersService: UsersService,
    private route: ActivatedRoute,
    private router: Router) { }

  ngOnInit(): void {
    this.userId = this.route.snapshot.params['userId'];
    this.usersService.getUserById(this.userId).subscribe(data => {
      this.user = data;
      if (!this.user.role || this.user.role.length === 0) {
        this.user.role = [{ roleName: '' }];
      }
    })
  }

  onSubmit() {
    const userToUpdate: Partial<Users> = {
      name: this.user.name,
      username: this.user.username,
      role: this.user.role
    };

    if (this.user.password && this.user.password.trim() !== '') {
      userToUpdate.password = this.user.password;
    }

    this.errorMessage = '';

    this.usersService.updateUser(this.userId, userToUpdate).subscribe( data =>{
        this.goToUsersList();
    },
    error => {
      this.errorMessage = error && error.error && error.error.message
        ? error.error.message
        : 'La modification de l’utilisateur a échoué.';
    });
  }

  goToUsersList() {
    this.router.navigate(['/users']);
  }

}
