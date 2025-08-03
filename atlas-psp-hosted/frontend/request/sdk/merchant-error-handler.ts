export function handleMerchantError(error: any): void {
  if (error.merchantError) {
    throw error.merchantError;
  }
}
