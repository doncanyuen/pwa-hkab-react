import { useEffect, useMemo, useState } from 'react';

type Rate = {
  'Currency Code': string;
  Selling: string;
  'Buying TT': string;
  Unit: number;
  'As of Date': string;
};

type ApiResponse = {
  'Exchange Rates': Rate[];
};

const formatNumber = (value: number) =>
  new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 4 }).format(value);

const parseAmount = (value: string) => {
  const normalized = value.replace(/,/g, '').trim();
  const amount = Number(normalized);
  return Number.isFinite(amount) ? amount : 0;
};

function App() {
  const [rates, setRates] = useState<Rate[]>([]);
  const [date, setDate] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    async function fetchRates() {
      try {
        setLoading(true);
        setError('');

        const response = await fetch('/api/hkab-rates');

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }

        const data = (await response.json()) as ApiResponse;
        const items = data['Exchange Rates'] ?? [];
        setRates(items);
        setDate(items[0]?.['As of Date'] ?? '');
      } catch (err) {
        setError((err as Error).message || 'Unable to load exchange rates');
      } finally {
        setLoading(false);
      }
    }

    fetchRates();
  }, []);

  const rows = useMemo(
    () =>
      rates.map((rate) => {
        const selling = parseAmount(rate.Selling);
        const buying = parseAmount(rate['Buying TT']);
        const midRate = (selling + buying) / 2 / rate.Unit;

        return {
          code: rate['Currency Code'],
          selling: rate.Selling,
          buyingTT: rate['Buying TT'],
          unit: rate.Unit,
          midRate,
        };
      }),
    [rates]
  );

  return (
    <div className="app-shell">
      <header className="hero">
        <div>
          <p className="eyebrow">HKAB Exchange Rates</p>
          <h1>Hong Kong Association of Banks</h1>
          <p className="subtitle">Mid Rate = (Selling + Buying TT) / 2 / Unit</p>
        </div>
        <div className="meta">Updated: {date || 'Loading...'}</div>
      </header>

      <main>
        {loading && <p className="status">Loading exchange rates…</p>}
        {error && <p className="status error">{error}</p>}

        {!loading && !error && (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Currency Code</th>
                  <th>Selling</th>
                  <th>Buying TT</th>
                  <th>Unit</th>
                  <th>Mid Rate</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.code}>
                    <td>{row.code}</td>
                    <td>{row.selling}</td>
                    <td>{row.buyingTT}</td>
                    <td>{row.unit}</td>
                    <td>{formatNumber(row.midRate)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
