export abstract class PaymentMessage {
  public holderName: string;

  public country: string;

  public zip: string;

  public state: string;

  public city: string;

  public street: string;

  public street2: string;

  constructor(public invocationId: string) {}
}
