import { ATLAS_CHECKOUT } from "../utils";
export function constructLogDetails(instanceId, environmentUrl, apiKey, version) {
    return {
        environmentUrl,
        clientInfo: {
            correlationId: instanceId,
            apiKey,
            version,
            appName: ATLAS_CHECKOUT
        }
    };
}
//# sourceMappingURL=utilities.js.map