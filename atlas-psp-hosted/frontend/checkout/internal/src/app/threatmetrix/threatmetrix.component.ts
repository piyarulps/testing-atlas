import { Component } from '@angular/core';
import { DeviceFingerprintingResponse } from 'hosted-utils';
import { SetupConfigProvider } from 'internal/src/app/shared/providers/setup-config.provider';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';

@Component({
  selector: 'threatmetrix',
  templateUrl: './threatmetrix.component.html',
})
export class ThreatmetrixComponent {
  threatMetrixUrl: SafeResourceUrl;

  threatMetrixEnabled = false;

  constructor(private setupConfigProvider: SetupConfigProvider, private sanitizer: DomSanitizer) {
    this.setupConfigProvider.subscribeForDeviceFingerprintingReceived(
      (deviceFingerprintingResponse: DeviceFingerprintingResponse) => {
        this.threatMetrixEnabled = deviceFingerprintingResponse.threatMetrixEnabled;
        this.threatMetrixUrl = this.sanitizer.bypassSecurityTrustResourceUrl(
          `https://tms.paysafe.com/fp/tags?org_id=${deviceFingerprintingResponse.threatMetrixOrgId}&session_id=${this.setupConfigProvider.instanceId}`,
        );
      },
    );
  }
}
