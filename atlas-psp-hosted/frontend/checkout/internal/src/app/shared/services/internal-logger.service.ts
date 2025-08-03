import { constructLogDetails } from 'common/utilities';
import { Injectable } from '@angular/core';
import { SetupConfigProvider } from 'internal/src/app/shared/providers/setup-config.provider';
import { Logger, LogMessageEntity } from 'hosted-utils';

@Injectable()
export class InternalLoggerService {
  constructor(private setupConfigProvider: SetupConfigProvider) {}

  public log(logMessage: LogMessageEntity): void {
    Logger.log(
      logMessage,
      constructLogDetails(
        this.setupConfigProvider.instanceId,
        this.setupConfigProvider.environment,
        this.setupConfigProvider.apiKey,
        this.setupConfigProvider.version,
      ),
    );
  }
}
