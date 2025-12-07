const backendURL = "http://localhost:5000";

const ratingFilter = document.getElementById("ratingFilter");
const sortSelect = document.getElementById("sortSelect");
const searchInput = document.getElementById("searchInput");
const refreshBtn = document.getElementById("refreshBtn");

async function loadAnalytics() {
  try {
    const res = await fetch(`${backendURL}/analytics`);
    const d = await res.json();
    document.getElementById("totalReviews").innerText = d.total;
    document.getElementById("avgRating").innerText = d.avgRating;
  } catch (err) {
    console.error("analytics error", err);
  }
}

async function loadReviews() {
  const container = document.getElementById("reviewsList");
  container.innerHTML = `<div class="col-12 text-center py-5">Loading...</div>`;

  const rating = ratingFilter.value;
  const [sortCol, order] = sortSelect.value.split("-");
  const q = searchInput.value.trim();

  const params = new URLSearchParams();
  if (rating) params.append("rating", rating);
  params.append("sort", sortCol);
  params.append("order", order);
  if (q) params.append("q", q);
  params.append("limit", 200);

  try {
    const res = await fetch(`${backendURL}/all-reviews?${params.toString()}`);
    const reviews = await res.json();

    if (!reviews.length) {
      container.innerHTML = `<div class="col-12"><div class="alert alert-info">No reviews found.</div></div>`;
      return;
    }

    container.innerHTML = reviews.map(r => `
      <div class="col-md-6">
        <div class="review-card">
          <div class="d-flex justify-content-between">
            <div>
              <div class="rating-stars">${"★".repeat(r.rating)}</div>
              <div class="text-muted small">${new Date(r.created_at).toLocaleString()}</div>
            </div>
            
          </div>

          <hr>

          <p class="mb-2"><strong>Review:</strong><br>${escapeHtml(r.review)}</p>

          <div class="ai-section mb-2">
            <strong>AI Response:</strong><br>${escapeHtml(r.ai_response)}
          </div>

          <div class="mb-2"><strong>Summary:</strong><br>${escapeHtml(r.summary)}</div>

          <div class="mb-2"><strong>Recommended Action:</strong><br>${escapeHtml(r.recommended_action)}</div>
        </div>
      </div>
    `).join("");

  } catch (err) {
    console.error("load reviews error", err);
    container.innerHTML = `<div class="col-12"><div class="alert alert-danger">Failed to load reviews.</div></div>`;
  }
}

function escapeHtml(text = "") {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

ratingFilter.addEventListener("change", loadReviews);
sortSelect.addEventListener("change", loadReviews);
searchInput.addEventListener("input", () => setTimeout(loadReviews, 300));
refreshBtn.addEventListener("click", () => { loadAnalytics(); loadReviews(); });

loadAnalytics();
loadReviews();
setInterval(loadAnalytics, 15000); // refresh analytics periodically
setInterval(loadReviews, 10000); // keep live-ish
