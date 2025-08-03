import { SavedPaymentHandle } from '../services/customer-saved-details.service';

const visaImage = 'assets/images/card-types/visa.svg';
const supportedVisa = 'assets/images/supported-cards/visa.svg';

const CARD_IMAGES: { [key: string]: { [key: string]: string } } = {
  VI: {
    image: visaImage,
    cardBrand: 'Visa'
  },
  MC: {
    image: 'assets/images/card-types/master-card.svg',
    cardBrand: 'MasterCard'
  },
  AM: {
    image: 'assets/images/card-types/american-express.svg',
    cardBrand: 'American Express'
  },
  FP: {
    image: '',
    cardBrand: ''
  },
  DI: {
    image: 'assets/images/card-types/discover.svg',
    cardBrand: 'Discover'
  },
  DC: {
    image: 'assets/images/card-types/diners-club.svg',
    cardBrand: 'Diners Club'
  },
  SF: {
    image: '',
    cardBrand: ''
  },
  SW: {
    image: '',
    cardBrand: ''
  },
  SO: {
    image: '',
    cardBrand: ''
  },
  JC: {
    image: 'assets/images/card-types/jcb.svg',
    cardBrand: 'JCB'
  },
  MD: {
    image: 'assets/images/card-types/maestro.svg',
    cardBrand: 'Maestro'
  },
  VD: {
    image: visaImage,
    cardBrand: 'Visa Debit'
  },
  VE: {
    image: 'assets/images/card-types/visaelectron.svg',
    cardBrand: 'Visa Electron'
  },
  N: {
    image: '',
    cardBrand: ''
  },
  CB: {
    image: '',
    cardBrand: ''
  }
};

export const SUPPORTED_CARD_IMAGES: { [key: string]: { [key: string]: any } } =
  {
    VI: {
      image: supportedVisa,
      cardBrand: 'Visa',
      showicon: false
    },
    MC: {
      image: 'assets/images/supported-cards/master.svg',
      cardBrand: 'master card',
      showicon: false
    },
    AM: {
      image: 'assets/images/supported-cards/amex.svg',
      cardBrand: 'American Express',
      showicon: false
    },
    DI: {
      image: 'assets/images/supported-cards/discover.svg',
      cardBrand: 'Discover',
      showicon: false
    },
    DC: {
      image: 'assets/images/supported-cards/diners-club.svg',
      cardBrand: 'Diners Club',
      showicon: false
    },
    JC: {
      image: 'assets/images/supported-cards/jcb.svg',
      cardBrand: 'JCB',
      showicon: false
    },
    MD: {
      image: 'assets/images/supported-cards/maestro.svg',
      cardBrand: 'Maestro',
      showicon: false
    },
    VD: {
      image: supportedVisa,
      cardBrand: 'Visa Debit',
      showicon: false
    },
    VE: {
      image: 'assets/images/card-types/visaelectron.svg',
      cardBrand: 'Visa Electron',
      showicon: false
    }
  };

export function processSavedCards(
  paymentHandles: SavedPaymentHandle[]
): SavedPaymentHandle[] {
  let result = [];
  for (let paymentHandle of paymentHandles) {
    if (paymentHandle.paymentType === 'CARD') {
      const card = CARD_IMAGES[paymentHandle.card.cardType];
      paymentHandle.card.cardImage = card && card.image;
      paymentHandle.card.cardType = card && card.cardBrand;
      result.push(paymentHandle);
    }
  }
  return result;
}
