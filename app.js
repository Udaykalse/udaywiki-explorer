const form = document.querySelector("#wiki-search-form");
const input = document.querySelector("#wiki-search-input");
const resultsContainer = document.querySelector("#wiki-search-results");
const themeBtn = document.querySelector("#theme-toggle-btn");
const bodyEl = document.body;
const historyContainer = document.querySelector("#search-history");

let searchHistory = JSON.parse(localStorage.getItem("wikiSearchHistory")) || [];

function updateSearchHistory(term) {
  if (!term || searchHistory.includes(term)) return;
  searchHistory.unshift(term);
  if (searchHistory.length > 5) searchHistory.pop();
  localStorage.setItem("wikiSearchHistory", JSON.stringify(searchHistory));
  renderSearchHistory();
}

function renderSearchHistory() {
  historyContainer.innerHTML = "";
  searchHistory.forEach(item => {
    const btn = document.createElement("button");
    btn.textContent = item;
    btn.className = "history-item";
    btn.type = "button";
    btn.addEventListener("click", () => {
      input.value = item;
      performSearch(item);
    });
    historyContainer.appendChild(btn);
  });
}

async function fetchWikiResults(searchTerm) {
  const apiUrl = `https://en.wikipedia.org/w/api.php?action=query&list=search&format=json&origin=*&srlimit=10&srsearch=${encodeURIComponent(searchTerm)}`;
  const res = await fetch(apiUrl);
  if (!res.ok) throw new Error("Wikipedia API error");
  const data = await res.json();
  return data.query.search;
}

function clearResults() {
  resultsContainer.innerHTML = "";
}

function createResultCard(item) {
  const pageUrl = `https://en.wikipedia.org/?curid=${item.pageid}`;
  const card = document.createElement("section");
  card.className = "result-card";
  card.tabIndex = 0;
  card.innerHTML = `
    <h2><a href="${pageUrl}" target="_blank" rel="noopener">${item.title}</a></h2>
    <p>${item.snippet.replace(/<\/?span[^>]*>/g, "")}...</p>
    <a href="${pageUrl}" target="_blank" rel="noopener" class="result-url">${pageUrl}</a>
  `;
  return card;
}

async function performSearch(term) {
  clearResults();
  resultsContainer.innerHTML = `<div class="loading-spinner"></div>`;
  try {
    const results = await fetchWikiResults(term);
    if (results.length === 0) {
      resultsContainer.innerHTML = `<p class="no-results">No articles found for "${term}".</p>`;
    } else {
      resultsContainer.innerHTML = "";
      results.forEach(item => resultsContainer.appendChild(createResultCard(item)));
      updateSearchHistory(term);
    }
  } catch {
    resultsContainer.innerHTML = `<p class="error-msg">Oops! Something went wrong. Try again later.</p>`;
  }
}

form.addEventListener("submit", e => {
  e.preventDefault();
  const query = input.value.trim();
  if (!query) return;
  performSearch(query);
});

input.addEventListener("input", () => {
  clearResults();
});

document.querySelector("#clear-input-btn").addEventListener("click", () => {
  input.value = "";
  clearResults();
  input.focus();
});

themeBtn.addEventListener("click", () => {
  const darkMode = bodyEl.classList.toggle("dark-mode");
  themeBtn.innerHTML = darkMode
    ? `<span aria-hidden="true">🌙</span> Light Mode`
    : `<span aria-hidden="true">☀️</span> Dark Mode`;
});

renderSearchHistory();
