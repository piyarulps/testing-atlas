declare let paysafe: any;

export function updateAllOptionsDescribe(): void {
  const ALL_OPTIONS = {
    amount: 1232,
    currency: 'USD',
    country: 'US',
    environment: 'LIVE',
    requestBillingAddress: true,
    requestShippingAddress: true,
    label: 'Label',
  };

  it('Paysafe Request updateOptions should pass with all valid options', () => {
    try {
      paysafe.request.updateOptions(ALL_OPTIONS);
    } catch (error) {
      const failMessage = `Error was thrown. (${error.code}`;
      fail(failMessage);
    }
  });
}
