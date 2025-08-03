const template: Function = (strings: string[], ...keys: string[]): any =>
  (...values: string[]): string => {
    const result: string[] = [strings[0]];
    keys.forEach((key: any, i: number) => {
      const value: string = values[key];
      result.push(value, strings[i + 1]);
    });
    return result.join('');
  };

export type Translation = {
  cardNumberPlaceHolder: string;
  cardHolderPlaceHolder: string;
  paymentButtonLabel: string;
  expiryDatePlaceHolder: string;
  cvvPlaceHolder: string;
  saveThisCardLabel: string;
  setAsDefaultCardLabel: string;
  defaultCardInformation: string;
  successTitle: string;
  failureTitle: string;
  sessionExpiredFailureTitle: string;
  buttonClose: string;
  buttonCancel: string;
  buttonUpdate: string;
  buttonDelete: string;
  buttonTryAgain: string;
  buttonNext: string;
  cardResultCharged: any;
  invalidField: string;
  connectionError: string;
  threedsFailError: string;
  poweredBy: string;
  cardDigits: string;
  cardDigitsAmex: string;
  cardInfoTitle: string;
  cardSelectPaymentCard: string;
  cardEndsWith: any;
  cardExpires: any;
  cardExpired: string;
  cardPayWithCard: string;
  cardInformation: string;
  cardSecurityInformation: string;
  cardBillingAddress: string;
  cardEdit: string;
  deleteCardTitle: string;
  deleteCardSubtitle: string;
  billingAddressCountryPlaceHolder: string;
  billingAddressStreetPlaceHolder: string;
  billingAddressCityPlaceHolder: string;
  billingAddressZipPlaceHolder: string;
  directDebitTransitNumber: string;
  directDebitInstitutionId: string;
  directDebitAccountNumberPlaceHolder: string;
  directDebitAccountHolderNamePlaceHolder: string;
  directDebitResultCharged: any;
  directDebitRoutingNumber: string;
  directDebitAccountType: string;
  directDebitAccountTypeChecking: string;
  directDebitAccountTypeLoan: string;
  directDebitAccountTypeSavings: string;
  directDebitBillingAddress: string;
  directDebitAccountDetails: string;
  apmButtonPay: string;
  apmPaysafecardText: string;
  apmInteracText: string;
  apmPayPalText: string;
  apmGeneralError: string;
  sessionExpiredError: string;
  orderTotal: string;
};

export const TRANSLATIONS: { [locale: string]: Translation } = {
  // eslint-disable-next-line
  en_US: {
    cardNumberPlaceHolder: 'Card Number',
    cardHolderPlaceHolder: 'Cardholder Name',
    paymentButtonLabel: 'Pay',
    expiryDatePlaceHolder: 'Expiry',
    cvvPlaceHolder: 'CVV',
    saveThisCardLabel: 'Save this card',
    setAsDefaultCardLabel: 'Set as default card',
    defaultCardInformation: 'This is your default card',
    successTitle: 'Payment Successful',
    failureTitle: 'Something Went Wrong',
    sessionExpiredFailureTitle: 'Payment session expired',
    buttonClose: 'CLOSE',
    buttonCancel: 'Cancel',
    buttonUpdate: 'Update',
    buttonDelete: 'Delete',
    buttonTryAgain: 'TRY AGAIN',
    buttonNext: 'NEXT: Account Details',
    cardResultCharged: template`
        <span class="detail-info">${0} ${1}</span> was charged to
        <div class="result-card-icon-container">
            <div class="instrument result-card-icon-item">${2}</div>
            <div class="cards-brand-logo result-card-icon-item ${3}"></div>
        </div>
    `,
    invalidField: 'Invalid',
    connectionError: 'Connection problem detected. Please check your network connection and try again.',
    threedsFailError:
      '3D Secure authentication failed. Please try again with the same card or another payment instrument.'
      + ' Reference Number: ',
    poweredBy: 'Powered by',
    cardDigits: '3 digits on the back of your card',
    cardDigitsAmex: '4 digits on the front of your card',
    cardInfoTitle: 'Card Information',
    cardSelectPaymentCard: 'Select Payment Card',
    cardEndsWith: template`Ends with - <strong>${0}</strong>`,
    cardExpires: template`Expires ${0}/${1}`,
    cardExpired: template`Expired ${0}/${1}`,
    cardPayWithCard: 'Pay with new card',
    cardInformation: 'Card Information',
    cardSecurityInformation: 'Enter Card Verification Value for the Selected Card',
    cardBillingAddress: 'Billing Address',
    cardEdit: 'Edit Card Information',
    deleteCardTitle: 'Are you sure',
    deleteCardSubtitle: 'that you want to remove this card?',
    billingAddressCountryPlaceHolder: 'Country',
    billingAddressStreetPlaceHolder: 'Address',
    billingAddressCityPlaceHolder: 'City',
    billingAddressZipPlaceHolder: 'ZIP Code',
    directDebitAccountHolderNamePlaceHolder: 'Account Holder Name',
    directDebitTransitNumber: 'Transit Number',
    directDebitInstitutionId: 'Institution Id',
    directDebitAccountNumberPlaceHolder: 'Account Number',
    directDebitResultCharged: template`You've successfully authorized Direct Debit transactions for \
        <span class="detail-info">${0} ${1}</span>\
        from your account ending <span class="instrument">${2}</span>`,
    directDebitRoutingNumber: 'Routing Number',
    directDebitAccountType: 'Account Type',
    directDebitAccountTypeChecking: 'Checking',
    directDebitAccountTypeLoan: 'Loan',
    directDebitAccountTypeSavings: 'Savings',
    directDebitBillingAddress: 'Billing Address',
    directDebitAccountDetails: 'Account Details',
    apmButtonPay: 'Next: Complete payment',
    apmPaysafecardText: "The next step will take you to Paysafecard where you'll be able to authorize the payment.",
    apmInteracText: "The next step will take you to Interac Online where you'll be able to authorize the payment.",
    apmPayPalText: "The next step will take you to PayPal where you'll be able to authorize the payment.",
    apmGeneralError: 'Please try again or select a different payment method.',
    sessionExpiredError: 'Please reopen the payment form and try again.',
    orderTotal: 'Order Total',
  },
  // eslint-disable-next-line
  fr_CA: {
    cardNumberPlaceHolder: 'Numéro de carte',
    cardHolderPlaceHolder: 'Nom sur la carte',
    paymentButtonLabel: 'Payer',
    expiryDatePlaceHolder: "Date d'expiration",
    cvvPlaceHolder: 'CVV',
    saveThisCardLabel: 'Sauvegarder cette carte',
    setAsDefaultCardLabel: 'Définir comme carte par défaut',
    defaultCardInformation: 'Ceci est votre carte par défaut',
    successTitle: 'Paiement complété',
    failureTitle: 'Une erreur est survenue',
    sessionExpiredFailureTitle: 'La session de paiement a expiré',
    buttonClose: 'Fermer',
    buttonCancel: 'Annuler',
    buttonUpdate: 'Mettre à jour',
    buttonDelete: 'Supprimer',
    buttonTryAgain: 'Réessayer',
    buttonNext: 'Suivant: Details de compte',
    cardResultCharged: template`
        <span class="detail-info">${0} ${1}</span> a été chargé à
        <div class="result-card-icon-container">
            <div class="instrument result-card-icon-item">${2}</div>
            <div class="cards-brand-logo result-card-icon-item ${3}"></div>
        </div>
    `,
    invalidField: 'Champ invalide',
    connectionError: 'Un problème de connexion a été detecté. Vérifiez votre connexion réseau et réssayez.',
    threedsFailError:
      "L'authentification 3D Secure a échoué. Veulliez réssayer avec la même carte ou un type de paiement différent."
      + ' Numéro de référence: ',
    poweredBy: 'Réalisé par',
    cardDigits: 'Les 3 chiffres à l’arrière de votre carte',
    cardDigitsAmex: 'Les 4 chiffres à l’avant de votre carte',
    cardInfoTitle: 'Renseignements de la carte',
    cardSelectPaymentCard: 'Sélectionner une carte de paiement',
    cardEndsWith: template`Se termine par - <strong>${0}</strong>`,
    cardExpires: template`Expire ${0}/${1}`,
    cardExpired: template`Expiré ${0}/${1}`,
    cardPayWithCard: 'Payer avec une nouvelle carte',
    cardInformation: 'Renseignements de la carte',
    cardSecurityInformation: 'Saisir une valeur de certification de carte pour la carte sélectionnée',
    cardBillingAddress: 'Adresse de facturation',
    cardEdit: 'Modifier les renseignements de la carte',
    deleteCardTitle: 'Êtes-vous certain',
    deleteCardSubtitle: 'de vouloir retirer cette carte?',
    billingAddressCountryPlaceHolder: 'Pays',
    billingAddressStreetPlaceHolder: 'Adresse',
    billingAddressCityPlaceHolder: 'Ville',
    billingAddressZipPlaceHolder: 'Code Postal',
    directDebitAccountHolderNamePlaceHolder: 'Nom du titulaire du compte',
    directDebitTransitNumber: 'Numéro de transit',
    directDebitInstitutionId: "Numéro de l'institution",
    directDebitAccountNumberPlaceHolder: 'Numéro de compte',
    directDebitResultCharged: template`Vous avez autorisé les transactions débit direct pour \
        <span class="detail-info">${0} ${1}</span>\
        à partir de votre compte se terminant  <span class="instrument">${2}</span>`,
    directDebitRoutingNumber: 'Numéro de routage',
    directDebitAccountType: 'Type de compte',
    directDebitAccountTypeChecking: 'Compte chèque',
    directDebitAccountTypeLoan: 'Compte prêt',
    directDebitAccountTypeSavings: 'Compte épargne',
    directDebitBillingAddress: 'Adresse de facturation',
    directDebitAccountDetails: 'Détails du compte',
    apmButtonPay: 'Suivant : Compléter le paiement pour',
    apmPaysafecardText: 'La prochaine étape vous dirigera à Paysafecard où vous pourrez autoriser le paiement.',
    apmInteracText: 'La prochaine étape vous dirigera à Interac en ligne où vous pourrez autoriser le paiement.',
    apmPayPalText: 'La prochaine étape vous mènera au site PayPal où vous serez en mesure d’autoriser le paiement.',
    apmGeneralError: 'Veuillez réessayer ou sélectionnez une autre méthode de paiement.',
    sessionExpiredError: 'Veuillez rouvrir le formulaire de paiement et réessayer.',
    orderTotal: 'Total de votre commande',
  },
};
