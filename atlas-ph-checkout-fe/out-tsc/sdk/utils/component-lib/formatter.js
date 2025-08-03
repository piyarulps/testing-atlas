export var FormatterFactory;
(function (FormatterFactory) {
    function newCardNumber(separator) {
        return new CardNumberFormatter(separator);
    }
    FormatterFactory.newCardNumber = newCardNumber;
    function newExpiryDate() {
        return new ExpiryDateFormatter();
    }
    FormatterFactory.newExpiryDate = newExpiryDate;
    function newExpiryMonth() {
        return new ExpiryMonthFormatter();
    }
    FormatterFactory.newExpiryMonth = newExpiryMonth;
    function newGeneral() {
        return new GeneralFormatter();
    }
    FormatterFactory.newGeneral = newGeneral;
})(FormatterFactory || (FormatterFactory = {}));
class CardNumberFormatter {
    separator;
    constructor(separator) {
        this.separator = separator;
    }
    add(value, addition, begin, end, maxLength) {
        return this.separator.length === 0 ? formatToSize(value, addition, begin, end, maxLength)
            : this.processAddition(value, addition, begin, end, maxLength);
    }
    del(value, begin, end) {
        let result = processDeleteKey(value, begin, end);
        result.value = this.formatAfterDelete(result.value);
        return result;
    }
    backspace(value, begin, end) {
        let result = processBackspaceKey(value, begin, end);
        result.value = this.formatAfterDelete(result.value);
        return result;
    }
    format(value, maxLength) {
        let matcher = new RegExp(this.separator, "g");
        let strippedValue = value.replace(matcher, "");
        let trimmedValue = cutToSize(strippedValue, maxLength);
        let formattedValue = this.formatValue(trimmedValue);
        return { value: formattedValue, offset: undefined };
    }
    formatAfterDelete(value) {
        if (this.separator.length !== 0) {
            let strippedValue = value.replace(new RegExp(this.separator, "g"), "");
            return this.formatValue(strippedValue);
        }
        return value;
    }
    processAddition(value, addition, begin, end, maxLength) {
        let matcher = new RegExp(this.separator, "g");
        addition = addition.replace(matcher, "");
        let adjustedValue = adjustValue(value, addition, begin, end);
        let strippedValue = adjustedValue.replace(matcher, "");
        let trimmedValue = cutToSize(strippedValue, maxLength);
        let formattedValue = this.formatValue(trimmedValue);
        let separatorsWithin = count(formattedValue, this.separator, begin, begin + addition.length);
        let offset = addition.length + separatorsWithin;
        return { value: formattedValue, offset };
    }
    formatValue(strippedValue) {
        let formattedValue = "";
        for (let i = 0; i < strippedValue.length;) {
            formattedValue += strippedValue[i];
            ++i;
            if (i % 4 === 0 && i < strippedValue.length) {
                formattedValue += this.separator;
            }
        }
        return formattedValue;
    }
}
class ExpiryDateFormatter {
    add(value, addition, begin, end, maxLength) {
        let adjustedValue = adjustValue(value, addition, begin, end);
        let formattedValue = this.formatExpiryDateValue(adjustedValue);
        let offset = this.resolveOffset(value, addition, begin, end, formattedValue);
        return { value: formattedValue, offset };
    }
    del(value, begin, end) {
        let result = processDeleteKey(value, begin, end);
        result.value = this.formatExpiryDateValue(result.value);
        return result;
    }
    backspace(value, begin, end) {
        let result = processBackspaceKey(value, begin, end);
        result.value = this.formatExpiryDateValue(result.value);
        return result;
    }
    format(value, maxLength) {
        return { value: this.formatExpiryDateValue(value), offset: undefined };
    }
    formatExpiryDateValue(value) {
        let valueParts = /^(\d{0,})\D{0,}(\d{0,})/.exec(value);
        let monthPart = valueParts[1] || "";
        let yearPart = valueParts[2] || "";
        let monthReminder = "";
        if (/^([2-9]|1[3-9])\d{0,}$/.test(monthPart)) {
            monthReminder = monthPart.substr(1) || "";
            monthPart = "0" + monthPart.charAt(0);
        }
        else if (/^(0[1-9]|1[0-2])\d{0,}$/.test(monthPart)) {
            monthReminder = monthPart.substr(2) || "";
            monthPart = monthPart.substr(0, 2);
        }
        else if (/^00\d{0,}$/.test(monthPart)) {
            monthReminder = monthPart.substr(1) || "";
            monthPart = "0";
        }
        yearPart = monthReminder + yearPart;
        yearPart = yearPart.substr(0, 2);
        return yearPart.length > 0 || monthPart.length === 2 ? `${monthPart} / ${yearPart}` : monthPart;
    }
    resolveOffset(value, addition, begin, end, formattedValue) {
        let valueChar = value[begin];
        if (valueChar && /\D/.test(valueChar) && begin !== 0) {
            let skipOffset = 0;
            for (let i = begin;; ++i) {
                if (!value[i] || /\d/.test(value[i])) {
                    break;
                }
                skipOffset += 1;
            }
            return addition.length + skipOffset;
        }
        else if (begin === 0) {
            return this.resolveOffsetWhenBeginIsZero(addition);
        }
        else if (begin === 1) {
            return this.resolveOffsetWhenBeginIsOne(value, addition);
        }
        return addition.length;
    }
    resolveOffsetWhenBeginIsZero(addition) {
        if (/^([2-9]|1[3-9])\d{0,}$/.test(addition)) {
            return addition.length + 4;
        }
        else if (/^(0[1-9]|1[0-2])\d{0,}$/.test(addition)) {
            return addition.length + 3;
        }
        else if (/^00\d{0,}$/.test(addition)) {
            return addition.length + 3;
        }
        return 0;
    }
    resolveOffsetWhenBeginIsOne(value, addition) {
        if (/^[3-9]\d{0,}$/.test(addition) && value[0] === "1") {
            return addition.length + 4;
        }
        else if (value[0] === "0" || /^[0-2]\d{0,}$/.test(addition)) {
            return addition.length + 3;
        }
        return 0;
    }
}
class ExpiryMonthFormatter {
    add(value, addition, begin, end, maxLength) {
        return this.processAddition(value, addition, begin, end);
    }
    del(value, begin, end) {
        let result = processDeleteKey(value, begin, end);
        result.value = this.formatExpiryMonthValue(result.value);
        return result;
    }
    backspace(value, begin, end) {
        let result = processBackspaceKey(value, begin, end);
        result.value = this.formatExpiryMonthValue(result.value);
        return result;
    }
    format(value, maxLength) {
        return { value: this.formatExpiryMonthValue(value), offset: undefined };
    }
    processAddition(value, addition, begin, end) {
        let adjustedValue = adjustValue(value, addition, begin, end);
        let formattedValue = this.formatExpiryMonthValue(adjustedValue);
        let offset = /^[2-9]\d{0,}$/.test(addition) ? 2 : addition.length;
        return { value: formattedValue, offset };
    }
    formatExpiryMonthValue(value) {
        if (/^([2-9]|1[3-9])\d{0,}$/.test(value)) {
            return "0" + value.charAt(0);
        }
        else if (/^00\d{0,}$/.test(value)) {
            return "0";
        }
        return cutToSize(value, 2);
    }
}
class GeneralFormatter {
    add(value, addition, begin, end, maxLength) {
        return formatToSize(value, addition, begin, end, maxLength);
    }
    del(value, begin, end) {
        return processDeleteKey(value, begin, end);
    }
    backspace(value, begin, end) {
        return processBackspaceKey(value, begin, end);
    }
    format(value, maxLength) {
        return { value: cutToSize(value, maxLength), offset: undefined };
    }
}
function processDeleteKey(value, begin, end) {
    return begin !== end ? { value: value.substr(0, begin) + value.substr(end), offset: 0 }
        : { value: value.substr(0, begin) + value.substr(end + 1), offset: 0 };
}
function processBackspaceKey(value, begin, end) {
    return begin !== end ? { value: value.substr(0, begin) + value.substr(end), offset: 0 }
        : { value: value.substr(0, begin - 1) + value.substr(end), offset: -1 };
}
function formatToSize(value, addition, begin, end, maxLength) {
    let formattedValue = adjustValue(value, addition, begin, end);
    formattedValue = cutToSize(formattedValue, maxLength);
    let offset = addition.length;
    return { value: formattedValue, offset };
}
function adjustValue(value, addition, begin, end) {
    return value.substr(0, begin) + addition + value.substr(end);
}
function cutToSize(value, maxLength) {
    return value.length > maxLength ? value.substring(0, maxLength) : value;
}
function count(value, char, start, end) {
    let countValue = 0;
    for (let i = start; i < end; ++i) {
        if (value[i] === char) {
            countValue += 1;
        }
    }
    return countValue;
}
//# sourceMappingURL=formatter.js.map