import { BasicValidation } from "./basic-validation";
export var Ajax;
(function (Ajax) {
    var isProvided = BasicValidation.isProvided;
    function post(url, data, headers, callback) {
        sendRequest("POST", url, headers, callback, data);
    }
    Ajax.post = post;
    function get(url, headers, callback) {
        sendRequest("GET", url, headers, callback);
    }
    Ajax.get = get;
    function sendRequest(method, url, headers, callback, body) {
        try {
            let xhttp = new XMLHttpRequest();
            xhttp.open(method, url, true);
            xhttp.onreadystatechange = function () {
                if (xhttp.readyState === 4) {
                    callback(xhttp.status, xhttp.responseText);
                }
            };
            for (let name in headers) {
                let value = headers[name];
                xhttp.setRequestHeader(name, value);
            }
            xhttp.timeout = 40000;
            xhttp.send(isProvided(body) ? body : undefined);
        }
        catch (e) {
            if (e && /Access is denied/.test(e.message)) {
                callback(0, undefined);
            }
            else {
                callback(0, JSON.stringify(e));
            }
        }
    }
    Ajax.sendRequest = sendRequest;
})(Ajax || (Ajax = {}));
//# sourceMappingURL=ajax.js.map