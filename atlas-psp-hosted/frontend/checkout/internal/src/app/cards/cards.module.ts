import { AuthenticationService } from 'internal/src/app/cards/authentication.service';
import { CardsComponent } from 'internal/src/app/cards/cards.component';
import { CommonComponentsModule } from 'internal/src/app/shared/components/common.components.module';
import { CommonDirectivesModule } from 'internal/src/app/shared/directives/common.directives.module';
import { CommonModule } from '@angular/common';
import { DirectivesModule } from 'internal/src/app/directives/directives.module';
import { ErrorHandlerService } from 'internal/src/app/cards/error-handler.service';
import { InternalLoggerService } from 'internal/src/app/shared/services/internal-logger.service';
import { NgModule } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { SavedCardCvvComponent } from 'internal/src/app/cards/saved-card-cvv/saved-card-cvv.component';
import { SavedCardDeleteComponent } from 'internal/src/app/cards/saved-card-delete/saved-card-delete.component';
import { SavedCardDeleteService } from 'internal/src/app/cards/saved-card-delete/saved-card-delete.service';
import { SavedCardEditComponent } from 'internal/src/app/cards/saved-card-edit/saved-card-edit.component';
import { SavedCardEditService } from 'internal/src/app/cards/saved-card-edit/saved-card-edit.service';
import { SavedCardsComponent } from 'internal/src/app/cards/saved-cards/saved-cards.component';
import { SavedCardsService } from 'internal/src/app/cards/saved-cards.service';
import { TextMaskModule } from 'angular2-text-mask';
import { ThreeDSecureService } from 'internal/src/app/shared/services/threedsecure.service';
import { TokenizationService } from 'internal/src/app/cards/tokenization.service';

@NgModule({
  imports: [
    CommonModule,
    ReactiveFormsModule,
    TextMaskModule,
    CommonComponentsModule,
    CommonDirectivesModule,
    DirectivesModule,
  ],
  exports: [
    CardsComponent,
    SavedCardsComponent,
    SavedCardCvvComponent,
    SavedCardEditComponent,
    SavedCardDeleteComponent,
  ],
  declarations: [
    CardsComponent,
    SavedCardsComponent,
    SavedCardCvvComponent,
    SavedCardEditComponent,
    SavedCardDeleteComponent,
  ],
  providers: [
    AuthenticationService,
    TokenizationService,
    ErrorHandlerService,
    InternalLoggerService,
    SavedCardsService,
    SavedCardEditService,
    SavedCardDeleteService,
    ThreeDSecureService,
  ],
})
export class CardsModule {}
