const form = document.getElementById("risk-form");
const errorMessage = document.getElementById("error-message");

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  errorMessage.classList.add("hidden");

  try {
    // Gather form input
    const ageYears = Number(document.getElementById("age").value);
    const payload = {
      age: Math.round(ageYears * 365),
      gender: Number(document.getElementById("gender").value),
      height: Number(document.getElementById("height").value),
      weight: Number(document.getElementById("weight").value),
      ap_hi: Number(document.getElementById("ap_hi").value),
      ap_lo: Number(document.getElementById("ap_lo").value),
      cholesterol: Number(document.getElementById("cholesterol").value),
      gluc: Number(document.getElementById("gluc").value),
      smoke: Number(document.getElementById("smoke").value),
      alco: Number(document.getElementById("alco").value),
      active: Number(document.getElementById("active").value),
    };

    // Send to backend API
    const response = await fetch("http://127.0.0.1:8000/predict", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error(`Server error: ${response.status}`);
    }

    const data = await response.json();

    const prob = data.probability ?? data.prob;
    const label = data.risk_label ?? data.risk ?? "Risk Prediction";

    // =====================
    // Store data in sessionStorage
    // =====================
    sessionStorage.setItem(
      "prediction",
      JSON.stringify({
        prob,
        label,
        age: ageYears,
        gender: payload.gender,
        height: payload.height,
        weight: payload.weight,
      })
    );

    // Redirect to results page
   // Save prediction in sessionStorage
sessionStorage.setItem(
  "prediction",
  JSON.stringify({ prob, label })
);

// Go to results page
window.location.href = "results.html";

  } catch (err) {
    console.error(err);
    errorMessage.textContent =
      "Something went wrong while contacting the prediction API.";
    errorMessage.classList.remove("hidden");
  }
});
