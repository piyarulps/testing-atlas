import { StyleHelper } from "./style-helper";
class IosHelper {
    leftPosition;
    topPosition;
    bodyStyle;
    isDeviceIos() {
        return /iPad|iPhone|iPod/.test(navigator.userAgent);
    }
    appendElement(element) {
        let html = document.getElementsByTagName("html")[0];
        html.insertBefore(element, html.firstChild);
    }
    resolveIosStyles() {
        this.savePosition();
        this.bodyStyle = StyleHelper.applyStyle({
            "html body": {
                position: "fixed !important",
                transform: `translate3d(-${this.leftPosition}px,-${this.topPosition}px,0px) !important`,
                right: "0 !important",
                left: "0 !important"
            }
        }).ownerNode;
    }
    removeBodyStyles() {
        this.bodyStyle.parentNode.removeChild(this.bodyStyle);
    }
    scrollToDefaultPosition() {
        window.scrollTo(this.leftPosition, this.topPosition);
    }
    savePosition() {
        this.leftPosition = document.body.scrollLeft;
        this.topPosition = document.body.scrollTop;
    }
}
let iosHelper = new IosHelper();
export { iosHelper };
//# sourceMappingURL=ios-helper.js.map