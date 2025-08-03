export var Key;
(function (Key) {
    Key.BACKSPACE = { alias: "backspace", keyCode: [8] };
    Key.DELETE = { alias: "delete", keyCode: [46] };
    Key.TAB = { alias: "tab", keyCode: [9] };
    Key.ENTER = { alias: "enter", keyCode: [13] };
    Key.SHIFT = { alias: "shift", keyCode: [16] };
    Key.PAGE_UP = { alias: "pageup", keyCode: [33] };
    Key.PAGE_DOWN = { alias: "pagedown", keyCode: [34] };
    Key.END = { alias: "end", keyCode: [35] };
    Key.HOME = { alias: "home", keyCode: [36] };
    Key.LEFT = { alias: "leftarrow", keyCode: [37] };
    Key.UP = { alias: "uparrow", keyCode: [38] };
    Key.RIGHT = { alias: "rightarrow", keyCode: [39] };
    Key.DOWN = { alias: "downarrow", keyCode: [40] };
    Key.INSERT = { alias: "insert", keyCode: [45] };
    Key.F1 = { alias: "F1", keyCode: [112] };
    Key.F2 = { alias: "F2", keyCode: [113] };
    Key.F3 = { alias: "F3", keyCode: [114] };
    Key.F4 = { alias: "F4", keyCode: [115] };
    Key.F5 = { alias: "F5", keyCode: [116] };
    Key.F6 = { alias: "F6", keyCode: [117] };
    Key.F7 = { alias: "F7", keyCode: [118] };
    Key.F8 = { alias: "F8", keyCode: [119] };
    Key.F9 = { alias: "F9", keyCode: [120] };
    Key.F10 = { alias: "F10", keyCode: [121] };
    Key.F11 = { alias: "F11", keyCode: [122] };
    Key.F12 = { alias: "F12", keyCode: [123] };
    Key.SPACE = { alias: "space", keyCode: [32], value: " " };
    Key.DASH = { alias: "dash", keyCode: [109, 173, 189], value: "-" };
    Key.SLASH = { alias: "slash", keyCode: [191], value: "/" };
    Key.NUM_0 = { alias: "zero", keyCode: [48, 96], value: "0" };
    Key.NUM_1 = { alias: "one", keyCode: [49, 97], value: "1" };
    Key.NUM_2 = { alias: "two", keyCode: [50, 98], value: "2" };
    Key.NUM_3 = { alias: "three", keyCode: [51, 99], value: "3" };
    Key.NUM_4 = { alias: "four", keyCode: [52, 100], value: "4" };
    Key.NUM_5 = { alias: "five", keyCode: [53, 101], value: "5" };
    Key.NUM_6 = { alias: "six", keyCode: [54, 102], value: "6" };
    Key.NUM_7 = { alias: "seven", keyCode: [55, 103], value: "7" };
    Key.NUM_8 = { alias: "eight", keyCode: [56, 104], value: "8" };
    Key.NUM_9 = { alias: "nine", keyCode: [57, 105], value: "9" };
    Key.X = { alias: "x", keyCode: [88] };
    Key.Y = { alias: "y", keyCode: [89] };
    Key.Z = { alias: "z", keyCode: [90] };
    const DEAD_KEY_CODE = 229;
    const NULL_KEY_CODE = 0;
    const ALLOWED = [
        Key.TAB, Key.ENTER, Key.SHIFT, Key.PAGE_UP, Key.PAGE_DOWN, Key.END, Key.HOME, Key.LEFT, Key.UP, Key.RIGHT, Key.DOWN, Key.INSERT, Key.DELETE, Key.BACKSPACE,
        Key.F1, Key.F2, Key.F3, Key.F4, Key.F5, Key.F6, Key.F7, Key.F8, Key.F9, Key.F10, Key.F11, Key.F12,
        Key.NUM_0, Key.NUM_1, Key.NUM_2, Key.NUM_3, Key.NUM_4, Key.NUM_5, Key.NUM_6, Key.NUM_7, Key.NUM_8, Key.NUM_9,
        Key.X, Key.Y, Key.Z
    ];
    function getKeySet(...extra) {
        let keySet = new Array();
        ALLOWED.forEach(key => keySet.push(key));
        extra.forEach(key => keySet.push(key));
        return keySet;
    }
    Key.getKeySet = getKeySet;
    function find(keyCode, keys) {
        return keys.find(key => key.keyCode.indexOf(keyCode) !== -1);
    }
    Key.find = find;
    function isModifier(event) {
        return event.ctrlKey || event.altKey || event.metaKey;
    }
    Key.isModifier = isModifier;
    function isMobileDeviceKey(event) {
        let keyCode = event.keyCode || event.which;
        return keyCode === DEAD_KEY_CODE || keyCode === NULL_KEY_CODE;
    }
    Key.isMobileDeviceKey = isMobileDeviceKey;
})(Key || (Key = {}));
export var InputField;
(function (InputField) {
    function getFirstInputElement() {
        return document.getElementsByTagName("input")[0];
    }
    InputField.getFirstInputElement = getFirstInputElement;
    function getNextChar(inputField) {
        let range = getSelectionRange(inputField);
        return inputField.value[range.end];
    }
    InputField.getNextChar = getNextChar;
    function getPrevChar(inputField) {
        let range = getSelectionRange(inputField);
        return inputField.value[range.begin - 1];
    }
    InputField.getPrevChar = getPrevChar;
    function getSelectionRange(el) {
        if (typeof el.selectionStart === "number") {
            return createRange(el.selectionStart, el.selectionEnd);
        }
        let range = document.selection.createRange();
        if (range && range.parentElement() === el) {
            let inputRange = el.createTextRange();
            let endRange = el.createTextRange();
            let length = el.value.length;
            inputRange.moveToBookmark(range.getBookmark());
            endRange.collapse(false);
            if (inputRange.compareEndPoints("StartToEnd", endRange) > -1) {
                return createRange(length, length);
            }
            return createRange(-inputRange.moveStart("character", -length), -inputRange.moveEnd("character", -length));
        }
        return createRange(el.value.length, el.value.length);
    }
    InputField.getSelectionRange = getSelectionRange;
    function setValue(el, value, offset) {
        let selection = getSelectionRange(el);
        el.value = value;
        if (offset !== undefined) {
            moveCursor(el, selection.begin + offset);
        }
    }
    InputField.setValue = setValue;
    function moveCursor(inputField, position) {
        if (inputField.setSelectionRange) {
            inputField.setSelectionRange(position, position);
        }
        else if (inputField.createTextRange) {
            let range = inputField.createTextRange();
            range.collapse(true);
            range.moveEnd("character", position);
            range.moveStart("character", position);
            range.select();
        }
    }
    InputField.moveCursor = moveCursor;
    function getClip(evt) {
        if (evt.clipboardData) {
            return evt.clipboardData.getData("Text");
        }
        if (window.clipboardData) {
            return window.clipboardData.getData("Text");
        }
        return "";
    }
    InputField.getClip = getClip;
    function addEventListener(element, event, handler) {
        return element.addEventListener ? element.addEventListener(event, handler, false)
            : element.attachEvent("on" + event, handler);
    }
    InputField.addEventListener = addEventListener;
    function preventDefault(event) {
        event.preventDefault ? event.preventDefault() : event.returnValue = false;
    }
    InputField.preventDefault = preventDefault;
    function createRange(begin, end) {
        return { begin, end, length: end - begin };
    }
})(InputField || (InputField = {}));
//# sourceMappingURL=input-utils.js.map