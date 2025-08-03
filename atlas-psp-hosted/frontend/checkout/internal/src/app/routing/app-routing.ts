import { AchComponent } from 'internal/src/app/direct-debit/ach/ach.component';
import { BillingAddressComponent } from 'internal/src/app/direct-debit/billing-address/billing-address.component';
import { CardsComponent } from 'internal/src/app/cards/cards.component';
import { EftComponent } from 'internal/src/app/direct-debit/eft/eft.component';
import { InteracComponent } from 'internal/src/app/interac/interac.component';
import { PaymentResultComponent } from 'internal/src/app/payment-result/payment-result.component';
import { PaypalComponent } from 'internal/src/app/paypal/paypal.component';
import { PaysafecardComponent } from 'internal/src/app/paysafecard/paysafecard.component';
import { Routes } from '@angular/router';
import { SavedCardCvvComponent } from 'internal/src/app/cards/saved-card-cvv/saved-card-cvv.component';
import { SavedCardDeleteComponent } from 'internal/src/app/cards/saved-card-delete/saved-card-delete.component';
import { SavedCardEditComponent } from 'internal/src/app/cards/saved-card-edit/saved-card-edit.component';
import { SavedCardsComponent } from 'internal/src/app/cards/saved-cards/saved-cards.component';

export const ROUTES: Routes = [
  {
    path: 'saved-cards',
    data: {
      order: 1,
    },
    children: [
      {
        path: '',
        component: SavedCardsComponent,
        data: {
          order: 2,
        },
      },
      {
        path: 'saved-card-cvv',
        data: {
          order: 3,
        },
        children: [
          {
            path: '',
            component: SavedCardCvvComponent,
            data: {
              order: 4,
            },
          },
          {
            path: 'saved-card-edit',
            component: SavedCardEditComponent,
            data: {
              order: 5,
            },
          },
        ],
      },
      {
        path: 'saved-card-edit',
        component: SavedCardEditComponent,
        data: {
          order: 6,
        },
      },
      {
        path: 'saved-card-delete',
        component: SavedCardDeleteComponent,
        data: {
          order: 7,
        },
      },
      {
        path: 'cards',
        component: CardsComponent,
        data: {
          order: 8,
        },
      },
    ],
  },
  {
    path: 'cards',
    component: CardsComponent,
    data: {
      order: 9,
    },
  },
  {
    path: 'directdebit',
    data: {
      order: 10,
    },
    children: [
      {
        path: '',
        component: BillingAddressComponent,
        data: {
          order: 11,
        },
      },
      {
        path: 'directdebit-eft',
        component: EftComponent,
        data: {
          order: 12,
        },
      },
      {
        path: 'directdebit-ach',
        component: AchComponent,
        data: {
          order: 13,
        },
      },
    ],
  },
  {
    path: 'interac',
    component: InteracComponent,
    data: {
      order: 14,
    },
  },
  {
    path: 'paysafecard',
    component: PaysafecardComponent,
    data: {
      order: 15,
    },
  },
  {
    path: 'paypal',
    component: PaypalComponent,
    data: {
      order: 16,
    },
  },
  {
    path: 'payment-result',
    component: PaymentResultComponent,
    data: {
      order: 100,
    },
  },
];
