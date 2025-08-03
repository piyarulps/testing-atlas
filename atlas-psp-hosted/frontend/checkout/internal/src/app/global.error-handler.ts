import { InternalLoggerService } from 'internal/src/app/shared/services/internal-logger.service';
import { SetupConfigProvider } from 'internal/src/app/shared/providers/setup-config.provider';
import { ErrorHandler, Injectable } from '@angular/core';
import { LogMessage, UnhandledError } from 'hosted-utils';

@Injectable()
export class GlobalErrorHandler implements ErrorHandler {
  constructor(private logger: InternalLoggerService, private setupConfigProvider: SetupConfigProvider) {}

  handleError(error: any): any {
    if (!this.setupConfigProvider.version) {
      this.setupConfigProvider.subscribeForConfigurationReceived(() => {
        this.logError(error);
      });
    } else {
      this.logError(error);
    }
  }

  private logError(error: any): void {
    const prettyError: UnhandledError = {
      message: error.message || error,
      errorType: error.promise ? 'PROMISE_REJECTION' : 'ERROR',
      stack: error.stack || error,
    };

    this.logger.log(LogMessage.createUnhandledJsError(prettyError));
    // eslint-disable-next-line
    console.error(error);
  }
}
