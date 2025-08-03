export function generateGUID() {
    return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function (c) {
        let r = Math.random() * 16 | 0, v = c === "x" ? r : (r & 0x3 | 0x8);
        return v.toString(16);
    });
}
export const ATLAS_JS = "atlas.js";
export const ATLAS_CHECKOUT = "atlas.checkout";
export const ATLAS_REQUEST = "atlas.request";
//# sourceMappingURL=utilities.js.map