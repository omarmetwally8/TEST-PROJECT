// This file fetches the live USD to TRY exchange rate using a free, public API.
// The source is frankfurter.app, which provides reliable and frequently updated data.

interface ExchangeRateApiResponse {
  success: boolean;
  rate: number;
  date: string;
}

/**
 * Fetches the latest USD to TRY exchange rate from frankfurter.app.
 * @returns {Promise<ExchangeRateApiResponse>} A promise that resolves with the latest exchange rate data.
 */
export const fetchDailyUsdToTryRate = (): Promise<ExchangeRateApiResponse> => {
  // Use a cache-busting parameter to ensure the latest data is fetched.
  const apiUrl = `https://api.frankfurter.app/latest?from=USD&to=TRY&t=${new Date().getTime()}`;

  return new Promise((resolve, reject) => {
    fetch(apiUrl)
      .then(response => {
        if (!response.ok) {
          throw new Error(`Network response was not ok: ${response.statusText}`);
        }
        return response.json();
      })
      .then(data => {
        if (!data || !data.rates || !data.rates.TRY) {
          console.error("Invalid API response structure from frankfurter.app:", data);
          throw new Error("Invalid API response structure from frankfurter.app");
        }
        
        const rate = data.rates.TRY;
        
        resolve({
          success: true,
          rate: rate,
          date: data.date || new Date().toISOString(),
        });
      })
      .catch(error => {
        console.error("Failed to fetch or process exchange rate from frankfurter.app:", error);
        reject(new Error("Could not retrieve exchange rate. The API service might be down."));
      });
  });
};