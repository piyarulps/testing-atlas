describe("Iframe failed to initialize", () => {
  it("if configuration is correct but checkout iframe failed to initialize in 5 seconds", (done: DoneFn) => {
    let options = {
      amount: 500,
      currency: "USD",
      companyName: "Heavy Metal Ltd.",
      environment: {
        url: "http://invalid.url",
        assetsUrl: "http://invalid.url"
      }
    };

    atlas.checkout.setup(API_KEY, options, (instance: any, errorResponse: any, tokenizationResult: any) => {
      expect(instance).toBeNull();
      expect(tokenizationResult).toBeNull();

      expect(errorResponse).toBeDefined();
      expect(errorResponse.detailedMessage).toEqual("Failed to initialize Atlas Checkout iframe.");
      expect(errorResponse.correlationId.length).toEqual(UUID_LENGTH);
      done();
    });
  }, 6000);
});
