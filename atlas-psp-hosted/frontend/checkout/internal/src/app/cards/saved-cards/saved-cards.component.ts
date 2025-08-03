import { NavigationService } from 'internal/src/app/routing/services/navigation.service';
import { Route } from 'internal/src/app/routing/routing';
import { SavedCard } from 'internal/src/app/shared/models/saved-card';
import { SavedCardsService } from 'internal/src/app/cards/saved-cards.service';
import { SetupConfigProvider } from 'internal/src/app/shared/providers/setup-config.provider';
import { Translation } from 'internal/src/app/shared/translations';
import {
  Component, ElementRef, HostListener, OnInit,
} from '@angular/core';
import { ModalState, ModalStateService } from 'internal/src/app/shared/services/modal-state.service';

@Component({
  selector: 'saved-cards',
  templateUrl: './saved-cards.component.html',
  styleUrls: ['../cards.component.scss'],
})
export class SavedCardsComponent implements OnInit {
  translation: Translation;

  constructor(
    private modalStateService: ModalStateService,
    private savedCardsService: SavedCardsService,
    private elementRef: ElementRef,
    private navigationService: NavigationService,
    public setupConfigProvider: SetupConfigProvider,
  ) {}

  @HostListener('keydown.arrowright')
  public onArrowRight(): void {
    const { activeElement } = this.elementRef.nativeElement.ownerDocument;
    const actions = this.getArrayOfActions(activeElement);
    const index = actions.indexOf(activeElement);
    const nextIndex = index === actions.length - 1 ? 0 : index + 1;
    actions[nextIndex].setAttribute('tabindex', actions[index].getAttribute('tabindex'));
    actions[index].setAttribute('tabindex', '-1');
    actions[nextIndex].focus();
  }

  @HostListener('keydown.arrowleft')
  public onArrowLeft(): void {
    const { activeElement } = this.elementRef.nativeElement.ownerDocument;
    const actions = this.getArrayOfActions(activeElement);
    const index = actions.indexOf(activeElement);
    const nextIndex = index === 0 ? actions.length - 1 : index - 1;
    actions[nextIndex].setAttribute('tabindex', actions[index].getAttribute('tabindex'));
    actions[index].setAttribute('tabindex', '-1');
    actions[nextIndex].focus();
  }

  ngOnInit(): void {
    this.createButtonContext();
    this.retrieveTranslations();
  }

  addNewCard(): void {
    this.navigationService.navigate(Route.SAVED_CARD_NEW_CARD);
  }

  editCard(index: number): void {
    this.savedCardsService.selectCard(index);
    this.navigationService.navigate(Route.SAVED_CARD_EDIT);
  }

  deleteCard(index: number): void {
    this.savedCardsService.selectCard(index);
    this.navigationService.navigate(Route.SAVED_CARD_DELETE);
  }

  selectCard(index: number): void {
    const card: SavedCard = this.savedCardsService.getCardByIndex(index);
    if (card.cardExpiry.expired) {
      return;
    }
    this.savedCardsService.selectCard(index);
    this.navigationService.navigate(Route.SAVED_CARD_CVV);
  }

  private createButtonContext(): void {
    this.savedCardsButtonContext();

    this.navigationService.subscribeForNavigationEnd((path: string): void => {
      if (path === Route.SAVED_CARDS) {
        this.savedCardsButtonContext();
      } else {
        this.modalStateService.setModalState(ModalState.DEFAULT);
      }
    });
  }

  private savedCardsButtonContext(): void {
    this.modalStateService.setModalState(ModalState.DISABLED);
  }

  private retrieveTranslations(): void {
    this.translation = this.setupConfigProvider.translation;
  }

  private findAncestor(element: HTMLElement): HTMLElement {
    element = element.parentElement;
    if (!element.classList.contains('form-input-container')) {
      return this.findAncestor(element);
    }
    return element;
  }

  private getArrayOfActions(activeElement: HTMLElement): HTMLElement[] {
    const savedCardContainer = this.findAncestor(activeElement);
    const savedCard = savedCardContainer.querySelector('.saved-card-details-grid') as HTMLElement;
    const updateCard = savedCardContainer.querySelector('.actions-edit') as HTMLElement;
    const deleteCard = savedCardContainer.querySelector('.actions-delete') as HTMLElement;
    return [savedCard, updateCard, deleteCard];
  }
}
