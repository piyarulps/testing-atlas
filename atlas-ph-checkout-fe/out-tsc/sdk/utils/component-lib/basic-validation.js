export var BasicValidation;
(function (BasicValidation) {
    function isString(value) {
        return typeof value === "string";
    }
    BasicValidation.isString = isString;
    function isOptionalString(value) {
        return !isProvided(value) || isString(value);
    }
    BasicValidation.isOptionalString = isOptionalString;
    function isStringInvalid(value, maxLength) {
        return !isProvided(value) || (!isString(value) || value.length > maxLength);
    }
    BasicValidation.isStringInvalid = isStringInvalid;
    function isNumber(value) {
        return typeof value === "number";
    }
    BasicValidation.isNumber = isNumber;
    function isOptionalNumber(value) {
        return !isProvided(value) || isNumber(value);
    }
    BasicValidation.isOptionalNumber = isOptionalNumber;
    function isFunction(value) {
        return typeof value === "function";
    }
    BasicValidation.isFunction = isFunction;
    function isEmail(value) {
        return /\S+@\S+\.\S+/.test(value);
    }
    BasicValidation.isEmail = isEmail;
    function isOptionalFunction(value) {
        return !isProvided(value) || isFunction(value);
    }
    BasicValidation.isOptionalFunction = isOptionalFunction;
    function isObject(value) {
        return typeof value === "object" && value !== null && Object.prototype.toString.call(value) !== "[object Array]";
    }
    BasicValidation.isObject = isObject;
    function isOptionalObject(value) {
        return !isProvided(value) || isObject(value);
    }
    BasicValidation.isOptionalObject = isOptionalObject;
    function isArray(value) {
        return Object.prototype.toString.call(value) === "[object Array]";
    }
    BasicValidation.isArray = isArray;
    function isOptionalArray(value) {
        return !isProvided(value) || isArray(value);
    }
    BasicValidation.isOptionalArray = isOptionalArray;
    function isProvided(value) {
        return value !== undefined && value !== null;
    }
    BasicValidation.isProvided = isProvided;
    function isBoolean(value) {
        return typeof value === "boolean";
    }
    BasicValidation.isBoolean = isBoolean;
    function isOptionalBoolean(value) {
        return !isProvided(value) || isBoolean(value);
    }
    BasicValidation.isOptionalBoolean = isOptionalBoolean;
    function isApiKey(value) {
        try {
            return (isString(value) && !isFunction(window.atob) || window.atob(value).indexOf(":") !== -1);
        }
        catch (e) { }
        return false;
    }
    BasicValidation.isApiKey = isApiKey;
    function isMaxElevenDigits(value) {
        return /^\d{0,11}$/.test(value.toString(10));
    }
    BasicValidation.isMaxElevenDigits = isMaxElevenDigits;
})(BasicValidation || (BasicValidation = {}));
//# sourceMappingURL=basic-validation.js.map