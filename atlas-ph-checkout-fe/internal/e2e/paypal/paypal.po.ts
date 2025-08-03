import { by, element, ElementFinder } from "protractor";

export class PaypalPage {

  paypalPlaceholder: ElementFinder = element(by.id("paypal-button"));

  paypalDiv: ElementFinder = element(by.css("iframe[name^=xcomponent__ppbutton]"));

}
