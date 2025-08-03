export var CommunicationEvent;
(function (CommunicationEvent) {
    CommunicationEvent.LOADED = "Loaded";
    CommunicationEvent.CLOSE = "Close";
    CommunicationEvent.TOKENIZE_RESULT = "TokenizationResult";
    CommunicationEvent.THREEDS_FINISHED = "ThreeDSFinished";
    CommunicationEvent.CONFIGURATION = "Configuration";
    CommunicationEvent.FLOW_CONTROL_CLOSE = "FlowControlClose";
    CommunicationEvent.FLOW_CONTROL_SUCCESS = "FlowControlSuccess";
    CommunicationEvent.FLOW_CONTROL_FAILURE = "FlowControlFailure";
    CommunicationEvent.CHECKOUT_EXPIRED = "CheckoutExpired";
    CommunicationEvent.PAYMENT_HANDLE_CREATED = "PAYMENT_HANDLE_CREATED";
    CommunicationEvent.PAYMENT_HANDLE_REDIRECT = "PAYMENT_HANDLE_REDIRECT";
})(CommunicationEvent || (CommunicationEvent = {}));
export var PaymentTokenMetaInfo;
(function (PaymentTokenMetaInfo) {
    PaymentTokenMetaInfo.DIRECT_DEBIT = "DirectDebit";
    PaymentTokenMetaInfo.CARDS = "Cards";
    PaymentTokenMetaInfo.INTERAC = "Interac";
    PaymentTokenMetaInfo.PAYSAFECARD = "Paysafecard";
    PaymentTokenMetaInfo.PAYPAL = "PayPal";
})(PaymentTokenMetaInfo || (PaymentTokenMetaInfo = {}));
export const PAYMENT_METHOD_VALID_VALUES = [
    "cards",
    "directdebit",
    "paysafecard",
    "interac",
    "paypal",
];
//# sourceMappingURL=communication-contract.js.map