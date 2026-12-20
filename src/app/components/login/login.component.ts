// Author: Carlos Barreiro
import { Component, OnInit } from '@angular/core';
import { LoginsService } from 'src/app/services/logins.service';
import { Router } from '@angular/router';
import { PlayersService } from 'src/app/services/players.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent implements OnInit {

  constructor(
    private loginService: LoginsService,
    router: Router,
    private playerService: PlayersService
    ) {
      this.router = router;
    }

  ngOnInit(): void {
  }

  router: Router;

  mode: 'login' | 'register' = 'login';
  loading = false;
  errorText = '';

  switchMode(mode: 'login' | 'register') {
    if (this.loading) {
      return;
    }
    this.mode = mode;
    this.errorText = '';
  }

  clearError() {
    this.errorText = '';
  }

  login(user: any, pass: any) {
    if (this.loading) {
      return;
    }
    this.errorText = '';

    if (!user || !pass) {
      this.errorText = 'Please enter your username and password.';
      return;
    }

    this.loading = true;
    this.loginService.login(user, pass).subscribe(
      (data: any) => {
        this.playerService.token = data.token;
        this.playerService.username = user;
        this.playerService.playerID = data.id;
        this.playerService.saveSession();
        this.loginService.myCharacters().subscribe(
          (characters: any) => {
            this.loading = false;
            if (characters.length > 0) {
              this.playerService.setCharacter(characters[0]);
              this.router.navigate(['/home']);
            } else {
              this.router.navigate(['/creation']);
            }
          },
          (err: any) => {
            this.loading = false;
            this.playerService.clearSession();
            this.errorText = this.errorMessage(err);
          }
        );
      },
      (err: any) => {
        this.loading = false;
        this.errorText = this.errorMessage(err);
      }
    );
  }

  checkSession() {
    if (this.playerService.isTokenExpired()) {
      this.playerService.clearSession();
      this.router.navigate(['/login']);
    }
  }

  errorMessage(err: any): string {
    if (err && err.status === 0) {
      return "Cannot reach the server. Please try again.";
    }
    if (err && err.error && typeof err.error.error === 'string') {
      return err.error.error;
    }
    return "Invalid data! Please try again with the correct data!";
  }

  register(user: any, pass: any, passC: HTMLInputElement) {
    if (this.loading) {
      return;
    }
    this.errorText = '';

    if (!user || !pass) {
      this.errorText = 'Please enter a username and password.';
      return;
    }

    if (pass !== passC.value) {
      this.errorText = "Passwords do not match. Please try again.";
      return;
    }

    this.loading = true;
    this.loginService.register(user, pass).subscribe((data: any) => {
      this.playerService.token = data.token;
      this.playerService.username = user;
      this.playerService.playerID = data.id;
      this.playerService.saveSession();
      this.loading = false;
      this.router.navigate(['/creation']);
    }, (err: any) => {
      this.loading = false;
      this.errorText = this.errorMessage(err);
    });
  }

}
