import { Ajax } from "./ajax";
export const TOKENIZE_URI = "hosted/api/v1/tokenize";
export const AUTHENTICATE_URI = "hosted/api/v1/three-d-secure/authentications/";
export const HTTP_SUCCESS_CODES = [
    200, // OK
    201, // Created
    202, // Accepted
    203, // Non-Authoritative Information
    204, // No Content
    205, // Reset Content
    206, // Partial Content
    207, // Multi-Status (WebDAV)
    208, // Already Reported (WebDAV)
    226 // IM Used
];
export var AjaxRequest;
(function (AjaxRequest) {
    function send(url, requestData, onError, onSuccess, isResponseValid = isCardsResponseValid) {
        let headers = prepareHeaders(requestData);
        headers["Content-Type"] = "application/json";
        requestData.body["clientInfo"] = requestData.clientInfo;
        Ajax.post(url, JSON.stringify(requestData.body), headers, (status, response) => handleResponse(status, response, onError, onSuccess, isResponseValid));
    }
    AjaxRequest.send = send;
    function get(url, requestData, onError, onSuccess, isResponseValid) {
        let headers = prepareHeaders(requestData);
        headers["X-App-Version"] = requestData.clientInfo.version;
        headers["invocationId"] = requestData.clientInfo.invocationId;
        Ajax.get(url, headers, (status, response) => handleResponse(status, response, onError, onSuccess, isResponseValid));
    }
    AjaxRequest.get = get;
    function handleResponse(status, data, onError, onSuccess, isResponseValid = () => { return true; }) {
        if (status === 0 && !data) {
            onError(undefined, undefined, status);
        }
        else {
            let response;
            try {
                response = JSON.parse(data);
            }
            catch (e) {
                // Error should be logged from the onError callback
            }
            if (isStatusSuccessful(status) && response && isResponseValid(response)) {
                onSuccess(response, status);
            }
            else if (response && response.error && response.error.code && response.error.message) {
                onError(response.error, undefined, status);
            }
            else {
                onError(undefined, data, status);
            }
        }
    }
    function prepareHeaders(requestData) {
        let headers = {
            "correlationId": requestData.clientInfo.correlationId,
            "X-Paysafe-Credentials": "Basic " + requestData.apiKey
        };
        preparePaymentMethodHeaders(requestData, headers);
        return headers;
    }
    function preparePaymentMethodHeaders(requestData, headers) {
        if (requestData.clientInfo && requestData.clientInfo.paymentMethodHeaders) {
            headers["Payment-Method-Headers"] = requestData.clientInfo.paymentMethodHeaders;
        }
    }
    function isStatusSuccessful(status) {
        return HTTP_SUCCESS_CODES.indexOf(status) >= 0;
    }
    function isCardsResponseValid(response) {
        return response.threeDSecure || response.paymentToken;
    }
})(AjaxRequest || (AjaxRequest = {}));
//# sourceMappingURL=ajax-requests.js.map