import { ErrorHandler, Injectable } from '@angular/core';
import { Logger, LogMessage } from '../../../../utils';
import { ConfigService } from './config.service';

@Injectable()
export class CheckoutErrorHandler implements ErrorHandler {
  constructor(private configService: ConfigService) {}

  handleError(error: any) {
    const data = {
      message: error.message,
      stack: error.stack
    };
    Logger.log(
      LogMessage.createUnhandledErrorMessage('Caught Browser Error', data),
      this.configService.constructLogDetails()
    );
  }
}
