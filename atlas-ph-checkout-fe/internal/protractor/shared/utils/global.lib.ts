import { browser } from "protractor";
export class GlobalUtil {
  logConsoleMessage(message: string) {
    console.log(message);
  }

  static igonoreAngularSynchronization() {
    browser.ignoreSynchronization = true;
  }

  getRandomNumber(min: number, max: number) {
    min = Math.ceil(min);
    max = Math.floor(max);
    return Math.floor(Math.random() * (max - min) + min);
  }

  getRandomString(length: number) {
    const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
    let result = "";
    for (let i = 0; i < length; i++) {
      result += letters.charAt(Math.floor(Math.random() * letters.length));
    }
    return result;
  }

  getRandomStringWithPrefix(prefix: string, length: number) {
    return prefix + this.getRandomString(length);
  }
}
