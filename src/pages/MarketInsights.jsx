
import { useState } from "react";
import {
  TrendingUp,
  TrendingDown,
  IndianRupee,
  BarChart3,
  Calculator,
  MapPin,
  Info,
} from "lucide-react";

import { marketData, priceHistory } from "../data/marketData";
import "./MarketInsights.css";

export default function MarketInsights() {
  const [selectedCrop, setSelectedCrop] = useState("Wheat");
  const [quantity, setQuantity] = useState(10);

  const crop = marketData.find((item) => item.crop === selectedCrop);
  const estimatedRevenue = crop
    ? crop.price * Number(quantity || 0)
    : 0;

  const highestPrice = Math.max(
    ...priceHistory.map((item) => item.price)
  );

  return (
    <div className="market-page">
      <div className="market-heading">
        <div>
          <span className="section-tag">AGRICULTURAL MARKET</span>
          <h2>Understand the market before you sell.</h2>
          <p>
            Explore sample mandi prices and estimate your potential revenue.
          </p>
        </div>

        <div className="market-location">
          <MapPin size={17} />
          Madhya Pradesh
        </div>
      </div>

      <div className="market-notice">
        <Info size={18} />
        <span>
          Demonstration data only. These are not live mandi prices
          or verified market quotations.
        </span>
      </div>

      <div className="market-stats">
        <div className="market-stat-card">
          <div className="market-stat-icon">
            <IndianRupee />
          </div>
          <span>Markets tracked</span>
          <strong>3+ Mandis</strong>
          <small>Sample locations</small>
        </div>

        <div className="market-stat-card">
          <div className="market-stat-icon">
            <BarChart3 />
          </div>
          <span>Price history</span>
          <strong>6 Months</strong>
          <small>Illustrative trend</small>
        </div>

        <div className="market-stat-card">
          <div className="market-stat-icon">
            <Calculator />
          </div>
          <span>Revenue tool</span>
          <strong>Quick estimate</strong>
          <small>Based on sample prices</small>
        </div>
      </div>

      <section className="market-section">
        <div className="market-section-heading">
          <div>
            <h3>Latest sample mandi prices</h3>
            <p>Illustrative prices per quintal</p>
          </div>
        </div>

        <div className="market-table-wrap">
          <table className="market-table">
            <thead>
              <tr>
                <th>Crop</th>
                <th>Mandi</th>
                <th>Sample price / quintal</th>
                <th>Movement</th>
              </tr>
            </thead>

            <tbody>
              {marketData.map((item) => {
                const isUp = item.price >= item.previousPrice;

                return (
                  <tr key={item.crop}>
                    <td>
                      <strong>{item.crop}</strong>
                    </td>

                    <td>{item.mandi}</td>

                    <td>
                      ₹{item.price.toLocaleString("en-IN")}
                    </td>

                    <td>
                      <span className={isUp ? "price-up" : "price-down"}>
                        {isUp ? (
                          <TrendingUp size={15} />
                        ) : (
                          <TrendingDown size={15} />
                        )}
                        {isUp ? "Up" : "Down"}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="market-section">
        <div className="market-section-heading">
          <div>
            <h3>Wheat price trend</h3>
            <p>Illustrative six-month price history per quintal</p>
          </div>
        </div>

        <div className="price-chart">
          {priceHistory.map((item) => (
            <div className="chart-column" key={item.month}>
              <span className="chart-value">
                ₹{item.price}
              </span>

              <div className="chart-bar-area">
                <div
                  className="chart-bar"
                  style={{
                    height: `${(item.price / highestPrice) * 100}%`,
                  }}
                />
              </div>

              <span className="chart-month">
                {item.month}
              </span>
            </div>
          ))}
        </div>
      </section>

      <section className="market-section revenue-section">
        <div className="market-section-heading">
          <div>
            <h3>Revenue calculator</h3>
            <p>
              Estimate gross revenue using the sample mandi prices.
            </p>
          </div>
        </div>

        <div className="revenue-calculator">
          <div className="revenue-inputs">
            <label>
              Select crop

              <select
                value={selectedCrop}
                onChange={(e) => setSelectedCrop(e.target.value)}
              >
                {marketData.map((item) => (
                  <option key={item.crop} value={item.crop}>
                    {item.crop}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Quantity (quintals)

              <input
                type="number"
                min="0"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
              />
            </label>
          </div>

          <div className="revenue-result">
            <span>Estimated gross revenue</span>

            <strong>
              ₹{estimatedRevenue.toLocaleString("en-IN")}
            </strong>

            <small>
              Based on ₹{crop?.price.toLocaleString("en-IN")} per quintal.
              This excludes costs, transport and commissions.
            </small>
          </div>
        </div>
      </section>
    </div>
  );
}
