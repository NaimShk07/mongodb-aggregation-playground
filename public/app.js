/**
 * MongoDB Aggregation Mastery Suite Frontend App Logic
 */

document.addEventListener("DOMContentLoaded", () => {
  // Global State
  let exercises = [];
  let selectedExercise = null;
  let currentResultData = null;
  let activeViewMode = "json";

  // DOM Elements
  const tabBtns = document.querySelectorAll(".tab-btn");
  const tabContents = document.querySelectorAll(".tab-content");
  
  // Playground Elements
  const collectionSelect = document.getElementById("collectionSelect");
  const pipelineInput = document.getElementById("pipelineInput");
  const btnRunPipeline = document.getElementById("btnRunPipeline");
  const btnDebugPipeline = document.getElementById("btnDebugPipeline");
  const btnFormatJson = document.getElementById("btnFormatJson");
  const btnClearPipeline = document.getElementById("btnClearPipeline");
  const btnResetDb = document.getElementById("btnResetDb");
  
  const jsonResult = document.getElementById("jsonResult");
  const tableResult = document.getElementById("tableResult");
  const debugResult = document.getElementById("debugResult");
  const execStats = document.getElementById("execStats");
  const viewToggleBtns = document.querySelectorAll(".toggle-btn");

  // Snippets
  const presetChips = document.querySelectorAll(".preset-chip");
  const snippets = {
    match: `{\n  "$match": {\n    "status": "completed"\n  }\n}`,
    group: `{\n  "$group": {\n    "_id": "$category",\n    "count": { "$sum": 1 },\n    "avgPrice": { "$avg": "$price" }\n  }\n}`,
    project: `{\n  "$project": {\n    "_id": 0,\n    "name": 1,\n    "price": 1\n  }\n}`,
    unwind: `{\n  "$unwind": "$items"\n}`,
    lookup: `{\n  "$lookup": {\n    "from": "users",\n    "localField": "userId",\n    "foreignField": "_id",\n    "as": "user"\n  }\n}`,
    addFields: `{\n  "$addFields": {\n    "totalWithTax": { "$multiply": ["$totalAmount", 1.08] }\n  }\n}`,
    sort: `{\n  "$sort": { "totalAmount": -1 }\n}`,
    facet: `{\n  "$facet": {\n    "byStatus": [{ "$group": { "_id": "$status", "count": { "$sum": 1 } } }],\n    "topOrders": [{ "$sort": { "totalAmount": -1 } }, { "$limit": 3 }]\n  }\n}`
  };

  // Initial Pipeline Template
  const defaultPipeline = `[
  {
    "$match": {
      "status": "completed"
    }
  },
  {
    "$group": {
      "_id": "$shippingCity",
      "totalRevenue": { "$sum": "$totalAmount" },
      "orderCount": { "$sum": 1 }
    }
  },
  {
    "$sort": { "totalRevenue": -1 }
  }
]`;

  pipelineInput.value = defaultPipeline;

  // Initialize
  initApp();

  async function initApp() {
    setupTabNavigation();
    setupPlaygroundEvents();
    setupViewToggles();
    await checkStatus();
    await fetchExercises();
    await loadExplorerData();
  }

  // 1. Tab Navigation
  function setupTabNavigation() {
    tabBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const tabTarget = btn.getAttribute("data-tab");
        tabBtns.forEach((b) => b.classList.remove("active"));
        tabContents.forEach((c) => c.classList.remove("active"));

        btn.classList.add("active");
        document.getElementById(tabTarget).classList.add("active");

        if (tabTarget === "explorer") {
          loadExplorerData();
        }
      });
    });
  }

  // 2. Check Backend Status
  async function checkStatus() {
    try {
      const res = await fetch("/api/status");
      const data = await res.json();
      const statusEl = document.getElementById("dbStatus");
      if (data.status === "online") {
        statusEl.innerHTML = `<span class="dot pulse"></span> Connected (In-Memory)`;
      }
    } catch (err) {
      console.error("Status check error:", err);
    }
  }

  // Reset Database
  btnResetDb.addEventListener("click", async () => {
    if (!confirm("Are you sure you want to reset sample data back to initial seed state?")) return;
    try {
      const res = await fetch("/api/reset", { method: "POST" });
      const data = await res.json();
      alert("✅ " + data.message);
      if (document.getElementById("explorer").classList.contains("active")) {
        loadExplorerData();
      }
    } catch (err) {
      alert("❌ Reset failed: " + err.message);
    }
  });

  // 3. Playground Events
  function setupPlaygroundEvents() {
    btnRunPipeline.addEventListener("click", runPipeline);
    btnDebugPipeline.addEventListener("click", debugPipeline);

    btnFormatJson.addEventListener("click", () => {
      try {
        const parsed = JSON.parse(pipelineInput.value);
        pipelineInput.value = JSON.stringify(parsed, null, 2);
      } catch (err) {
        alert("Invalid JSON format: " + err.message);
      }
    });

    btnClearPipeline.addEventListener("click", () => {
      pipelineInput.value = "[\n  \n]";
    });

    presetChips.forEach((chip) => {
      chip.addEventListener("click", () => {
        const key = chip.getAttribute("data-snippet");
        if (snippets[key]) {
          try {
            let current = JSON.parse(pipelineInput.value || "[]");
            if (!Array.isArray(current)) current = [];
            current.push(JSON.parse(snippets[key]));
            pipelineInput.value = JSON.stringify(current, null, 2);
          } catch (err) {
            pipelineInput.value = snippets[key];
          }
        }
      });
    });
  }

  // Run Aggregation API
  async function runPipeline() {
    const colName = collectionSelect.value;
    let pipelineStr = pipelineInput.value.trim();

    execStats.textContent = "Executing...";

    try {
      const pipelineObj = JSON.parse(pipelineStr);
      const res = await fetch("/api/aggregate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ collection: colName, pipeline: pipelineObj })
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Aggregation execution failed");
      }

      currentResultData = data.data;
      execStats.textContent = `${data.resultCount} docs returned in ${data.executionTimeMs}ms`;

      renderResultOutput();
    } catch (err) {
      execStats.textContent = "Error";
      jsonResult.textContent = `❌ ${err.message}`;
    }
  }

  // Inspect Stage-by-Stage API
  async function debugPipeline() {
    const colName = collectionSelect.value;
    let pipelineStr = pipelineInput.value.trim();

    execStats.textContent = "Inspecting stages...";

    try {
      const pipelineObj = JSON.parse(pipelineStr);
      const res = await fetch("/api/aggregate/debug", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ collection: colName, pipeline: pipelineObj })
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Stage breakdown failed");
      }

      execStats.textContent = `${data.totalStages} stages analyzed`;

      // Switch to debug view
      switchResultView("debug");
      renderDebugBreakdown(data.stagesBreakdown);
    } catch (err) {
      execStats.textContent = "Error";
      jsonResult.textContent = `❌ ${err.message}`;
    }
  }

  // Render Debug Breakdown
  function renderDebugBreakdown(breakdown) {
    debugResult.innerHTML = "";
    breakdown.forEach((stage) => {
      const card = document.createElement("div");
      card.className = "debug-stage-card";
      
      const title = document.createElement("h5");
      title.textContent = `${stage.stageName} (${stage.resultCount} output docs)`;
      card.appendChild(title);

      if (stage.stageDefinition) {
        const def = document.createElement("pre");
        def.className = "code-preview";
        def.textContent = JSON.stringify(stage.stageDefinition, null, 2);
        card.appendChild(def);
      }

      const snippet = document.createElement("pre");
      snippet.className = "json-display";
      snippet.textContent = JSON.stringify(stage.data.slice(0, 3), null, 2);
      card.appendChild(snippet);

      debugResult.appendChild(card);
    });
  }

  // Setup Result View Toggles (JSON / Table / Debug)
  function setupViewToggles() {
    viewToggleBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const mode = btn.getAttribute("data-view");
        switchResultView(mode);
      });
    });
  }

  function switchResultView(mode) {
    activeViewMode = mode;
    viewToggleBtns.forEach((b) => b.classList.remove("active"));
    document.querySelector(`.toggle-btn[data-view="${mode}"]`)?.classList.add("active");

    jsonResult.classList.add("hidden");
    tableResult.classList.add("hidden");
    debugResult.classList.add("hidden");

    if (mode === "json") {
      jsonResult.classList.remove("hidden");
      renderResultOutput();
    } else if (mode === "table") {
      tableResult.classList.remove("hidden");
      renderResultOutput();
    } else if (mode === "debug") {
      debugResult.classList.remove("hidden");
    }
  }

  function renderResultOutput() {
    if (!currentResultData) {
      jsonResult.textContent = "Run a pipeline to view output...";
      tableResult.innerHTML = "<p class='placeholder-text'>No data to show</p>";
      return;
    }

    if (activeViewMode === "json") {
      jsonResult.textContent = JSON.stringify(currentResultData, null, 2);
    } else if (activeViewMode === "table") {
      tableResult.innerHTML = buildTableHTML(currentResultData);
    }
  }

  // Helper to build HTML table from object array
  function buildTableHTML(docs) {
    if (!Array.isArray(docs) || docs.length === 0) {
      return "<p class='placeholder-text'>Empty result set array []</p>";
    }

    const keys = Array.from(new Set(docs.flatMap((d) => Object.keys(d))));
    let html = `<table class="data-table"><thead><tr>`;
    keys.forEach((k) => (html += `<th>${k}</th>`));
    html += `</tr></thead><tbody>`;

    docs.forEach((row) => {
      html += `<tr>`;
      keys.forEach((k) => {
        let val = row[k];
        if (typeof val === "object" && val !== null) {
          val = JSON.stringify(val);
        }
        html += `<td>${val !== undefined ? val : ""}</td>`;
      });
      html += `</tr>`;
    });

    html += `</tbody></table>`;
    return html;
  }

  // 4. Fetch & Setup Exercises (Challenge Center)
  async function fetchExercises() {
    try {
      const res = await fetch("/api/exercises");
      exercises = await res.json();
      document.getElementById("challengeCount").textContent = exercises.length;
      renderExerciseList();
    } catch (err) {
      console.error("Failed to load exercises:", err);
    }
  }

  function renderExerciseList() {
    const container = document.getElementById("challengeList");
    container.innerHTML = "";

    exercises.forEach((ex) => {
      const item = document.createElement("div");
      item.className = `challenge-item ${selectedExercise?.id === ex.id ? "active" : ""}`;
      
      const diffClass = `diff-${ex.difficulty.toLowerCase()}`;

      item.innerHTML = `
        <div class="challenge-item-header">
          <span class="challenge-item-title">${ex.title}</span>
          <span class="diff-badge ${diffClass}">${ex.difficulty}</span>
        </div>
        <div class="concept-tag">${ex.concept}</div>
      `;

      item.addEventListener("click", () => selectExercise(ex));
      container.appendChild(item);
    });
  }

  function selectExercise(ex) {
    selectedExercise = ex;
    renderExerciseList();

    const workspace = document.getElementById("challengeWorkspace");
    workspace.innerHTML = `
      <div class="workspace-box">
        <div class="challenge-header-info">
          <h2>${ex.title}</h2>
          <div class="challenge-meta">
            <span>Domain: <strong>${ex.domain}</strong></span>
            <span>Target Collection: <code>${ex.collection}</code></span>
            <span>Key Concepts: <code>${ex.concept}</code></span>
          </div>
        </div>

        <div class="desc-box">
          <p>${ex.description}</p>
        </div>

        <div id="hintContainer">
          <button id="btnShowHint" class="btn btn-outline btn-sm">💡 Show Hint</button>
          <div id="hintContent" class="hint-box hidden" style="margin-top:10px;">
            ${ex.hints.map((h) => `<p>• ${h}</p>`).join("")}
          </div>
        </div>

        <div class="editor-card" style="border:1px solid var(--border-color); border-radius:8px;">
          <div class="card-header flex-between">
            <span style="font-size:13px; color:var(--text-muted);">Write solution pipeline for <code>${ex.collection}</code>:</span>
            <button id="btnFormatExJson" class="btn btn-secondary btn-sm">✨ Format</button>
          </div>
          <div class="editor-wrapper" style="height: 200px;">
            <textarea id="exPipelineInput" class="code-textarea">[\n  {\n    "$match": {}\n  }\n]</textarea>
          </div>
        </div>

        <div>
          <button id="btnSubmitSolution" class="btn btn-primary">🚀 Submit & Check Solution</button>
        </div>

        <div id="solutionFeedback"></div>
      </div>
    `;

    document.getElementById("btnShowHint").addEventListener("click", () => {
      document.getElementById("hintContent").classList.toggle("hidden");
    });

    document.getElementById("btnFormatExJson").addEventListener("click", () => {
      const input = document.getElementById("exPipelineInput");
      try {
        input.value = JSON.stringify(JSON.parse(input.value), null, 2);
      } catch (e) {
        alert("Invalid JSON");
      }
    });

    document.getElementById("btnSubmitSolution").addEventListener("click", checkSolution);
  }

  async function checkSolution() {
    if (!selectedExercise) return;
    const input = document.getElementById("exPipelineInput");
    const feedbackEl = document.getElementById("solutionFeedback");

    feedbackEl.innerHTML = "<p style='color:var(--text-muted);'>Validating solution...</p>";

    try {
      const pipelineObj = JSON.parse(input.value);
      const res = await fetch(`/api/exercises/${selectedExercise.id}/check`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pipeline: pipelineObj })
      });

      const data = await res.json();

      if (data.isCorrect) {
        feedbackEl.innerHTML = `
          <div class="feedback-banner feedback-success">
            ${data.message}
            <div style="margin-top:10px;">
              <strong>Result Snapshot:</strong>
              <pre class="json-display" style="max-height:200px; overflow:auto;">${JSON.stringify(data.userResult, null, 2)}</pre>
            </div>
          </div>
        `;
      } else {
        feedbackEl.innerHTML = `
          <div class="feedback-banner feedback-error">
            ❌ ${data.message}
            <div style="margin-top:10px;">
              <strong>Your Output (${data.userResultCount} docs):</strong>
              <pre class="json-display" style="max-height:150px; overflow:auto;">${JSON.stringify(data.userResult, null, 2)}</pre>
            </div>
            ${data.expectedResult ? `
              <div style="margin-top:10px;">
                <strong>Expected Output (${data.expectedResultCount} docs):</strong>
                <pre class="json-display" style="max-height:150px; overflow:auto;">${JSON.stringify(data.expectedResult, null, 2)}</pre>
              </div>
            ` : ""}
          </div>
        `;
      }
    } catch (err) {
      feedbackEl.innerHTML = `<div class="feedback-banner feedback-error">❌ ${err.message}</div>`;
    }
  }

  // 5. Dataset Explorer
  const explorerColSelect = document.getElementById("explorerColSelect");
  explorerColSelect.addEventListener("change", loadExplorerData);

  async function loadExplorerData() {
    const colName = explorerColSelect.value;
    try {
      const res = await fetch(`/api/data/${colName}`);
      const data = await res.json();

      document.getElementById("explorerDocCount").textContent = `${data.count} Documents`;
      document.getElementById("explorerTableContainer").innerHTML = buildTableHTML(data.data);
    } catch (err) {
      console.error("Failed to load explorer data:", err);
    }
  }
});
