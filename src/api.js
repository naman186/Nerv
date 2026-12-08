
const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  "http://localhost:5000/api";

async function request(endpoint, options = {}) {
  const response = await fetch(
    `${API_BASE_URL}${endpoint}`,
    {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message ||
      data.error ||
      `Request failed: ${response.status}`
    );
  }

  return data;
}

export function checkHealth() {
  return request("/health");
}

export function getCrops() {
  return request("/crops");
}

export function getSoils() {
  return request("/soil");
}

export function getMarketPrices() {
  return request("/market");
}

export function getRecommendations(farmData) {
  return request("/recommendations", {
    method: "POST",
    body: JSON.stringify(farmData),
  });
}
