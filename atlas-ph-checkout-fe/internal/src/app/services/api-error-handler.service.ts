import { Injectable } from '@angular/core';
import { throwError } from 'rxjs';
import { Logger, LogMessage } from '../../../../utils';
import { ConfigService } from './config.service';
import { NetworkCheckerService } from './network-checker.service';

@Injectable()
export class ApiErrorHandlerService {
  constructor(
    private configService: ConfigService,
    private networkCheckService: NetworkCheckerService
  ) {}

  handleAPIError(error: any) {
    if (error.status === 0) {
      this.networkCheckService.isNetworkConnectionLost(true);
    }
    Logger.log(
      LogMessage.createUnhandledErrorMessage('API Error', error),
      this.configService.constructLogDetails()
    );
    return throwError(error);
  }
}
