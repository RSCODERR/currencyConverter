import React, { useState, useEffect, useMemo } from "react";
import "./App.css";
// Main App Component
function App() {
  // State variables to manage the converter's data and UI
  const [amount, setAmount] = useState(1);
  const [fromCurrency, setFromCurrency] = useState("USD");
  const [toCurrency, setToCurrency] = useState("EUR");
  const [currencies, setCurrencies] = useState([]);
  const [exchangeRate, setExchangeRate] = useState();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // Effect to fetch the list of available currencies on initial render
  useEffect(() => {
    const fetchCurrencies = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const response = await fetch("https://api.frankfurter.app/currencies");
        if (!response.ok) {
          throw new Error(
            "Failed to fetch currencies. Please try again later.",
          );
        }
        const data = await response.json();
        // Set default currencies that are commonly used at the top of the list
        const commonCurrencies = [
          "USD",
          "EUR",
          "JPY",
          "GBP",
          "AUD",
          "CAD",
          "CHF",
          "CNY",
          "INR",
        ];
        const sortedCurrencies = Object.keys(data).sort((a, b) => {
          if (commonCurrencies.includes(a) && !commonCurrencies.includes(b))
            return -1;
          if (!commonCurrencies.includes(a) && commonCurrencies.includes(b))
            return 1;
          return a.localeCompare(b);
        });
        setCurrencies(sortedCurrencies);
      } catch (err) {
        setError(err.message);
        console.error("Error fetching currencies:", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchCurrencies();
  }, []);

  // Effect to fetch the exchange rate when the from/to currencies change
  useEffect(() => {
    if (!fromCurrency || !toCurrency) return;

    // Don't fetch if the currencies are the same
    if (fromCurrency === toCurrency) {
      setExchangeRate(1);
      return;
    }

    const fetchExchangeRate = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const response = await fetch(
          `https://api.frankfurter.app/latest?from=${fromCurrency}&to=${toCurrency}`,
        );
        if (!response.ok) {
          throw new Error("Failed to fetch exchange rate.");
        }
        const data = await response.json();
        setExchangeRate(data.rates[toCurrency]);
      } catch (err) {
        setError(
          "Could not fetch exchange rate. Please check your connection or try again.",
        );
        console.error("Error fetching exchange rate:", err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchExchangeRate();
  }, [fromCurrency, toCurrency, amount]); // Added amount to dependency array to refetch on amount change

  // Memoized calculation for the converted amount
  const convertedAmount = useMemo(() => {
    if (!amount || !exchangeRate) return "";
    return (amount * exchangeRate).toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  }, [amount, exchangeRate]);

  // Handler to swap the from and to currencies
  const handleSwapCurrencies = () => {
    setFromCurrency(toCurrency);
    setToCurrency(fromCurrency);
  };

  // Handler for amount input change, ensuring only numbers are processed
  const handleAmountChange = (e) => {
    const value = e.target.value;
    // Allow empty string or valid numbers
    if (value === "" || /^[0-9]*\.?[0-9]*$/.test(value)) {
      setAmount(value);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center font-sans text-white p-4 bg-zinc-900">
      <div className="w-full max-w-md bg-zinc-800/60 backdrop-blur-sm border border-zinc-700 rounded-2xl shadow-lg shadow-black/50 p-6 md:p-8 space-y-6 transition-transform transform hover:scale-[1.01] duration-300 ease-in-out">
        <div className="text-center space-y-2">
          <div className="flex items-center justify-center gap-2">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-8 w-8 text-emerald-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"
              />
            </svg>
            <h1 className="text-3xl font-bold text-emerald-400">
              Currency Converter
            </h1>
          </div>
        </div>

        <div className="space-y-4">
          <div className="relative">
            <label
              htmlFor="amount"
              className="block text-sm font-medium text-zinc-300 mb-1"
            >
              Amount
            </label>
            <div className="absolute left-3.5 top-9 text-zinc-400 font-semibold">
              {fromCurrency}
            </div>
            <input
              id="amount"
              type="text"
              value={amount}
              onChange={handleAmountChange}
              className="w-full bg-zinc-700/50 border-2 border-zinc-600 rounded-lg py-3 pr-3 pl-16 text-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors duration-200"
              placeholder="1.00"
            />
          </div>

          <div className="flex items-center space-x-2">
            <div className="w-full relative">
              <label
                htmlFor="from"
                className="block text-sm font-medium text-zinc-300 mb-1"
              >
                From
              </label>
              <select
                id="from"
                value={fromCurrency}
                onChange={(e) => setFromCurrency(e.target.value)}
                className="w-full bg-zinc-700/50 border-2 border-zinc-600 rounded-lg p-3 text-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors duration-200 appearance-none"
              >
                {currencies.map((currency) => (
                  <option key={currency} value={currency}>
                    {currency}
                  </option>
                ))}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 top-7 flex items-center px-2 text-zinc-400">
                <svg
                  className="fill-current h-4 w-4"
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 20 20"
                >
                  <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
                </svg>
              </div>
            </div>

            <div className="pt-6">
              <button
                onClick={handleSwapCurrencies}
                className="p-3 bg-zinc-700 rounded-full hover:bg-emerald-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-zinc-800 focus:ring-emerald-400 transition-all duration-300 ease-in-out transform hover:rotate-180 hover:scale-110"
                aria-label="Swap currencies"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={1.5}
                  stroke="currentColor"
                  className="w-6 h-6"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M7.5 21L3 16.5m0 0L7.5 12M3 16.5h18m-7.5-12L21 9m0 0L16.5 4.5M21 9H3"
                  />
                </svg>
              </button>
            </div>

            <div className="w-full relative">
              <label
                htmlFor="to"
                className="block text-sm font-medium text-zinc-300 mb-1"
              >
                To
              </label>
              <select
                id="to"
                value={toCurrency}
                onChange={(e) => setToCurrency(e.target.value)}
                className="w-full bg-zinc-700/50 border-2 border-zinc-600 rounded-lg p-3 text-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors duration-200 appearance-none"
              >
                {currencies.map((currency) => (
                  <option key={currency} value={currency}>
                    {currency}
                  </option>
                ))}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 top-7 flex items-center px-2 text-zinc-400">
                <svg
                  className="fill-current h-4 w-4"
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 20 20"
                >
                  <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        <div className="text-center pt-4 h-24 flex flex-col justify-center bg-zinc-900/50 rounded-lg">
          {isLoading && !error && (
            <div className="text-zinc-400 animate-pulse">
              Fetching latest rate...
            </div>
          )}
          {error && <div className="text-red-400 font-semibold">{error}</div>}
          {!isLoading && !error && convertedAmount && (
            <div className="transition-opacity duration-300">
              <p className="text-lg text-zinc-400">
                {parseFloat(amount || 0).toLocaleString()} {fromCurrency} is
              </p>
              <p className="text-4xl font-bold text-emerald-400">
                {convertedAmount} {toCurrency}
              </p>
            </div>
          )}
        </div>

        <div className="text-center text-xs text-zinc-500 pt-2">
          Rates from{" "}
          <a
            href="https://www.frankfurter.app"
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-emerald-400"
          >
            frankfurter.app
          </a>
        </div>
      </div>
    </div>
  );
}

export default App;
