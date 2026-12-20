// Author: Carlos Barreiro
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { LoginsService } from 'src/app/services/logins.service';
import { PlayersService } from 'src/app/services/players.service';

@Component({
  selector: 'app-createchar',
  templateUrl: './createchar.component.html',
  styleUrls: ['./createchar.component.css']
})
export class CreatecharComponent implements OnInit {

  constructor(
    router: Router,
    private loginService: LoginsService,
    private playerService: PlayersService
    ) {
      this.router = router;
   }

  ngOnInit(): void {
  }

  router: Router;

  loading = false;
  errorText = '';
  infoText = '';

  pointsCheck(atk: HTMLInputElement, lp: HTMLInputElement, int: HTMLInputElement, readyBtn: HTMLElement, checkBtn: HTMLElement) {
    this.errorText = '';
    this.infoText = '';

    const max: number = 30;
    const atkValue = parseInt(atk.value, 10);
    const lpValue = parseInt(lp.value, 10);
    const intValue = parseInt(int.value, 10);

    let error = '';
    if (isNaN(atkValue) || isNaN(lpValue) || isNaN(intValue)) {
      error = 'Please enter a number for ATK, DEF and EXP.';
    } else {
      const choice: number = atkValue + lpValue + intValue;
      if (choice > max) {
        error = 'The value is over 30! Remove ' + (choice - max) + ' point(s).';
      } else if (choice < max) {
        error = 'The value is under 30! You still have ' + (max - choice) + ' point(s) to spend.';
      }
    }

    if (error) {
      this.errorText = error;
      readyBtn.classList.add('buttonBlock');
      checkBtn.classList.remove('buttonBlock');
      return;
    }

    readyBtn.classList.remove('buttonBlock');
    checkBtn.classList.add('buttonBlock');
    this.infoText = 'Stats look good. You can create your character now!';
  }

  createChar(name, atk, int, lp) {
    if (this.loading) {
      return;
    }
    this.errorText = '';
    this.infoText = '';

    if (!name || !name.value || !name.value.trim()) {
      this.errorText = 'Please choose a name for your character.';
      return;
    }

    this.loading = true;
    this.loginService.createChar(name.value, parseInt(atk.value), parseInt(int.value), parseInt(lp.value)).subscribe((data: any) => {
      this.loading = false;
      this.playerService.setCharacter(data);
      this.router.navigate(['/evolution']);
    }, () => {
      this.loading = false;
      this.errorText = 'Invalid data! Please try again with the correct data!';
    });
  }
}
