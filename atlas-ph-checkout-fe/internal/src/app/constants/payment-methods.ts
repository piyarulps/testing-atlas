const vipPreferredStyle = {
  'margin-top': '-3px'
};

const cardStyle = {
  'margin-top': '-2px'
};

export const PAYMENT_METHODS = [
  {
    id: 'card',
    name: 'Card',
    showImage: true,
    image: 'assets/images/pay-with/default-theme/credit-debit-card-logo.svg',
    imageDark: 'assets/images/pay-with/dark-theme/credit-debit-card-logo.svg',
    imageSrcSet: '',
    imageAlt: 'Credit/Debit Card',
    height: '19px',
    styles: cardStyle,
    offer: ''
  },
  {
    id: 'ach',
    name: 'ACH',
    showImage: true,
    image: 'assets/images/pay-with/default-theme/ach.svg',
    imageDark: 'assets/images/pay-with/dark-theme/ach.svg',
    imageSrcSet: '',
    imageAlt: 'direct-debit',
    height: '18px',
    styles: '',
    offer: ''
  },
  {
    id: 'eft',
    name: 'EFT',
    showImage: true,
    image: 'assets/images/pay-with/default-theme/eft.svg',
    imageDark: 'assets/images/pay-with/dark-theme/eft.svg',
    imageSrcSet: '',
    imageAlt: 'direct-debit',
    height: '18px',
    styles: '',
    offer: ''
  },
  {
    id: 'vippreferred',
    name: 'VIPPreferred',
    showImage: true,
    image: 'assets/images/pay-with/default-theme/vippreferred.svg',
    imageDark: 'assets/images/pay-with/dark-theme/vippreferred.svg',
    imageSrcSet: '',
    imageAlt: 'VIP Preffered',
    height: '24px',
    styles: vipPreferredStyle,
    offer: ''
  },
  {
    id: 'sightline',
    name: 'Play+',
    showImage: true,
    image: 'assets/images/pay-with/default-theme/play-plus.svg',
    imageDark: 'assets/images/pay-with/dark-theme/play-plus.svg',
    imageSrcSet: '',
    imageAlt: 'Play+',
    height: '24px',
    styles: cardStyle,
    offer: ''
  },
  {
    id: 'skrill',
    name: 'Skrill',
    showImage: true,
    image: 'assets/images/pay-with/default-theme/skrill.svg',
    imageDark: 'assets/images/pay-with/dark-theme/skrill.svg',
    imageSrcSet: '',
    imageAlt: 'Skrill',
    height: '16px',
    styles: '',
    offer: ''
  },
  {
    id: 'instantach',
    name: 'Instant ACH',
    showImage: true,
    image: 'assets/images/pay-with/default-theme/iach.svg',
    imageDark: 'assets/images/pay-with/dark-theme/iach.svg',
    imageSrcSet: '',
    imageAlt: 'Instant ACH',
    height: '24px',
    styles: '',
    offer: ''
  },
  {
    id: 'neteller',
    name: 'Neteller',
    showImage: true,
    image: 'assets/images/pay-with/default-theme/neteller.svg',
    imageDark: 'assets/images/pay-with/dark-theme/neteller.svg',
    imageSrcSet: '',
    imageAlt: 'Neteller',
    height: '14px',
    styles: '',
    offer: ''
  },
  {
    id: 'paysafecard',
    name: 'Paysafecard',
    showImage: true,
    image: 'assets/images/pay-with/default-theme/paysafecard.svg',
    imageDark: 'assets/images/pay-with/dark-theme/paysafecard.svg',
    imageSrcSet: '',
    imageAlt: 'Paysafe Card',
    height: '20px',
    styles: '',
    offer: ''
  },
  {
    id: 'paysafecash',
    name: 'Paysafecash',
    showImage: true,
    image: 'assets/images/pay-with/default-theme/paysafecash.svg',
    imageDark: 'assets/images/pay-with/dark-theme/paysafecash.svg',
    imageSrcSet: '',
    imageAlt: 'Paysafe Cash',
    height: '18px',
    styles: '',
    offer: ''
  },
  {
    id: 'paypal',
    name: 'paypal',
    showImage: true,
    image: 'assets/images/pay-with/default-theme/paypal.svg',
    imageDark: 'assets/images/pay-with/dark-theme/paypal.svg',
    imageSrcSet: '',
    imageAlt: 'Paypal',
    height: '18px',
    styles: '',
    offer: ''
  },
  {
    id: 'interac',
    name: 'interac',
    showImage: true,
    image: 'assets/images/pay-with/default-theme/Interac-wh.svg',
    imageDark: 'assets/images/pay-with/dark-theme/Interac-bw.svg',
    imageSrcSet: '',
    imageAlt: 'interac',
    height: '35px',
    styles: '',
    offer: ''
  }
];
