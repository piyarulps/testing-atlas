export class CardBrandUtil {
  static isMasterCard(cardNo: string) {
    const firstTwoDigits = parseInt(cardNo.substring(0, 2), 10);
    const firstSixDigits = parseInt(cardNo.substring(0, 6), 10);
    if (firstTwoDigits >= 51 && firstTwoDigits <= 55) {
      return true;
    }
    if (firstSixDigits >= 222100 && firstSixDigits <= 272099) {
      return true;
    }
    return false;
  }

  static isVisa(cardNo: string) {
    const firstDigit = parseInt(cardNo.substring(0, 1), 10);
    if (firstDigit === 4) {
      return true;
    }
    return false;
  }

  static isDinersClub(cardNo: string) {
    const firstTwoDigits = parseInt(cardNo.substring(0, 2), 10);
    const firstThreeDigits = parseInt(cardNo.substring(0, 3), 10);
    const firstFourDigits = parseInt(cardNo.substring(0, 4), 10);
    if (
      firstTwoDigits === 36 ||
      firstTwoDigits === 38 ||
      firstTwoDigits === 39
    ) {
      return true;
    }
    if (firstThreeDigits >= 300 && firstThreeDigits <= 305) {
      return true;
    }
    if (firstFourDigits === 3095) {
      return true;
    }
    return false;
  }

  static isJcb(cardNo: string) {
    const firstFourDigits = parseInt(cardNo.substring(0, 4), 10);
    if (firstFourDigits >= 3528 && firstFourDigits <= 3589) {
      return true;
    }
    return false;
  }

  static isMaestro(cardNo: string) {
    const firstTwoDigits = parseInt(cardNo.substring(0, 2), 10);
    const firstFourDigits = parseInt(cardNo.substring(0, 4), 10);
    const firstSixDigits = parseInt(cardNo.substring(0, 6), 10);
    if (
      (firstTwoDigits === 50 ||
        (firstTwoDigits >= 56 && firstTwoDigits <= 69)) &&
      firstFourDigits !== 6011
    ) {
      return true;
    }
    if (firstFourDigits === 6759) {
      return true;
    }
    if (firstSixDigits === 676770 || firstSixDigits === 676774) {
      return true;
    }
    return false;
  }

  static isDiscover(cardNo: string) {
    const firstTwoDigits = parseInt(cardNo.substring(0, 2), 10);
    const firstThreeDigits = parseInt(cardNo.substring(0, 3), 10);
    const firstFourDigits = parseInt(cardNo.substring(0, 4), 10);
    const firstSixDigits = parseInt(cardNo.substring(0, 6), 10);
    if (firstTwoDigits === 65) {
      return true;
    }
    if (
      (firstThreeDigits >= 624 && firstThreeDigits <= 626) ||
      (firstThreeDigits >= 644 && firstThreeDigits <= 649)
    ) {
      return true;
    }
    if (
      firstFourDigits === 6011 ||
      (firstFourDigits >= 6282 && firstFourDigits <= 6288)
    ) {
      return true;
    }
    if (firstSixDigits >= 622126 && firstSixDigits <= 622925) {
      return true;
    }
    return false;
  }

  static isAmex(cardNo: string) {
    const firstTwoDigits = parseInt(cardNo.substring(0, 2), 10);
    if (firstTwoDigits === 34 || firstTwoDigits === 37) {
      return true;
    }
    return false;
  }
}
