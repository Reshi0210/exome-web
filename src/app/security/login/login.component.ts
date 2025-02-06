import { Component, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute, Router, ParamMap } from '@angular/router';
import { faEyeSlash, faEye, faExclamationTriangle } from '@fortawesome/free-solid-svg-icons';
import { Subscription } from 'rxjs';
import { LoginService } from 'src/app/services/login.service';
import { UserPreferencesService } from 'src/app/services/user-preferences.service';
import { MessageService } from 'src/app/services/message.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent implements OnInit, OnDestroy {
  faEyeSlashIcon = faEyeSlash;
  faEyeIcon = faEye;
  faWarningIcon = faExclamationTriangle;
  username: string;
  password: string;
  message: string;
  waitingResponse: boolean;
  connection_error: string;
  showPassword: boolean;
  registerUrl: string;
  forgotYourPassUrl:string

  redirectUrl: string;
  queryParamsSubscription: Subscription;

  loadDataSubscription: Subscription;

  constructor(private router: Router,
    private route: ActivatedRoute,
    private loginService: LoginService,
    private messageService: MessageService) {

      const contextPath = window.location.pathname.split('/')[1]; // Obtiene el contexto de la URL (primer segmento después de localhost:8080)

      this.registerUrl = window.location.origin + '/' + contextPath + '/register';
      this.forgotYourPassUrl = window.location.origin + '/' + contextPath + '/pass-request';
  }

  ngOnInit() {
    this.showPassword = false;
    this.hookQueryParams();
  }

  ngOnDestroy() {
    if (this.queryParamsSubscription) {
      this.queryParamsSubscription.unsubscribe();
    }

    if (this.loadDataSubscription) {
      this.loadDataSubscription.unsubscribe();
    }
  }

  submit() {

    if (this.loadDataSubscription) {
      this.loadDataSubscription.unsubscribe();
    }

    this.waitingResponse = true;
    this.message = null;
    this.connection_error = null;
    this.loadDataSubscription = this.loginService.login(this.username, this.password).subscribe((response: any) => 
    {
      if (!this.loginService.isAuthenticated())
      {
        var message: string = "The user does not have the necessary permission.";
        this.messageService.generalMessage(false, message);
        this.waitingResponse = false;
      }
      else
      {        
        this.waitingResponse = false;
        if (!this.redirectUrl) 
        {
            this.router.navigate(['app', 'dashboard']);
        } 
        else 
        {
            this.router.navigateByUrl(this.redirectUrl);
        }
      }
    },
      (error) => {
        this.waitingResponse = false;
        console.log("error: ", error)
        if (error.error) {
          this.message = error.error;
        } else {
          this.connection_error = 'Could not establish connection to the server';
        }
      });
  }


  private hookQueryParams(): void {
    this.redirectUrl = this.route.snapshot.queryParamMap.get('redirect');
    this.queryParamsSubscription = this.route.queryParamMap.subscribe(
      (data: ParamMap) => {
        this.redirectUrl = this.route.snapshot.queryParamMap.get('redirect');
      }
    );
  }
}

