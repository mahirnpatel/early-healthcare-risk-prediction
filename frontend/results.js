
// =====================
// READ DATA FROM SESSION STORAGE
// =====================
const prediction = JSON.parse(sessionStorage.getItem("prediction"));

if (!prediction) {
  alert("No prediction data found. Please submit the form first.");
  window.location.href = "index.html";
}

const prob = Number(prediction.prob);
const label = prediction.label;


if (typeof ChartAnnotation !== "undefined") {
  Chart.register(ChartAnnotation.Annotation);
}

// =====================
// DOM REFERENCES
// =====================
const resultPanel = document.getElementById("result-panel");
const resultLabel = document.getElementById("result-label");
const resultProb = document.getElementById("result-prob");
const resultBadge = document.getElementById("result-badge");

const chartWrapper = document.getElementById("chart-wrapper");
const graphCanvas = document.getElementById("riskChart");

const healthScorePanel = document.getElementById("health-score-panel");
const healthScoreValue = document.getElementById("health-score-value");
const healthScoreBadge = document.getElementById("health-score-badge");

// =====================
// FILL TEXT RESULTS
// =====================
const percentage = (prob * 100).toFixed(1) + "%";
resultLabel.textContent = label;
resultProb.textContent = `Estimated probability of cardiovascular event: ${percentage}`;

// Badge color based on risk
if (prob >= 0.7) {
  resultBadge.textContent = "HIGH RISK";
  resultBadge.className =
    "px-3 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-700";
} else if (prob >= 0.4) {
  resultBadge.textContent = "MODERATE RISK";
  resultBadge.className =
    "px-3 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-700";
} else {
  resultBadge.textContent = "LOW RISK";
  resultBadge.className =
    "px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-700";
}

resultPanel.classList.remove("hidden");

// ======================
// HEALTH SCORE CALC
// ======================
const healthScore = Math.round((1 - prob) * 100);
healthScoreValue.textContent = healthScore;

if (healthScore >= 70) {
  healthScoreBadge.textContent = "Excellent";
  healthScoreBadge.className =
    "px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-700";
} else if (healthScore >= 40) {
  healthScoreBadge.textContent = "Average";
  healthScoreBadge.className =
    "px-3 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-700";
} else {
  healthScoreBadge.textContent = "Poor";
  healthScoreBadge.className =
    "px-3 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-700";
}

healthScorePanel.classList.remove("hidden");

// ======================
// RISK CHART
// ======================
let barColor = "rgba(52, 199, 89, 0.6)"; // green
if (prob * 100 >= 70) barColor = "rgba(255, 59, 48, 0.6)"; // red
else if (prob * 100 >= 40) barColor = "rgba(255, 149, 0, 0.6)"; // yellow

new Chart(graphCanvas, {
  type: "bar",
  data: {
    labels: ["Your Risk (%)"],
    datasets: [
      {
        data: [(prob * 100).toFixed(1)],
        backgroundColor: barColor,
        borderColor: barColor.replace("0.6", "1"),
        borderWidth: 1,
      },
    ],
  },
  options: {
    responsive: true,
    animation: {
      duration: 1200,
      easing: "easeOutBounce",
    },
    scales: {
      y: {
        beginAtZero: true,
        max: 100,
        title: { display: true, text: "Risk (%)" },
      },
    },
    plugins: {
      legend: { display: false },
      annotation: {
        annotations: {
          threshold: {
            type: "line",
            yMin: 50,
            yMax: 50,
            borderColor: "red",
            borderWidth: 2,
            label: {
              content: "High Risk Threshold (50%)",
              enabled: true,
              position: "end",
              backgroundColor: "red",
            },
          },
        },
      },
    },
  },
});

chartWrapper.classList.remove("hidden");
