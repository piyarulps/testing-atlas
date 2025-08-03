import { by, element } from "protractor";
import { ActionLibrary } from "../utils/action-lib";

export class Loader extends ActionLibrary {
pageName = "Payment Progress";
waitingLoader = element(by.xpath("//*[text()='Waiting for Response...']"));

async loaderSpinnerDissappear() {
   await  this.waitForElementToBeDisappear(this.waitingLoader, this.pageName, "Checkout payment page in progress");
}
}
