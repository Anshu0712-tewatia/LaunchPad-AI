const storageKey = "launchpadAiIdeas";
const views = {
    dashboard: document.getElementById("dashboardView"),
    validate: document.getElementById("validateView"),
    history: document.getElementById("historyView"),
    report: document.getElementById("reportView")
};

const startupForm = document.getElementById("startupForm");
const analyzeButton = document.getElementById("analyzeButton");
const formMessage = document.getElementById("formMessage");
const reanalyzeButton = document.getElementById("reanalyzeButton");

let currentReportId = null;

document.querySelectorAll("[data-view]").forEach((button) => {
    button.addEventListener("click", () => showView(button.dataset.view));
});

startupForm.addEventListener("submit", analyzeStartup);
reanalyzeButton.addEventListener("click", () => {
    const idea = getIdeas().find((item) => item.id === currentReportId);
    if (!idea) {
        showView("validate");
        return;
    }

    setValue("startupName", idea.name);
    setValue("industry", idea.industry);
    setValue("businessModel", idea.businessModel);
    setValue("targetAudience", idea.targetAudience);
    setValue("startupIdea", idea.description);
    setValue("keyFeatures", idea.keyFeatures);
    showView("validate");
});

renderAll();
showView("dashboard");

async function analyzeStartup(event) {
    event.preventDefault();

    const formData = readForm();

    if (!formData.name || !formData.industry || formData.description.length < 30) {
        formMessage.textContent = "Please enter the idea name, category, and a description of at least 30 characters.";
        return;
    }

    formMessage.textContent = "";
    setLoadingState(true);

    try {
        const response = await fetch("/analyze", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                startup_name: formData.name,
                industry: formData.industry,
                target_audience: formData.targetAudience,
                business_model: formData.businessModel,
                startup_idea: buildIdeaDescription(formData)
            })
        });

        const data = await response.json();

        if (!response.ok || data.error) {
            formMessage.textContent = data.error || "Unable to analyze this startup right now.";
            return;
        }

        const scores = extractScores(data.validation);
        const savedIdea = {
            ...formData,
            id: Date.now().toString(),
            createdAt: new Date().toISOString(),
            validation: data.validation,
            swot: data.swot,
            market: data.market,
            recommendation: data.recommendation,
            scores
        };

        const ideas = [savedIdea, ...getIdeas()];
        localStorage.setItem(storageKey, JSON.stringify(ideas));
        startupForm.reset();
        renderAll();
        renderReport(savedIdea);
        showView("report");
    } catch (error) {
        console.error(error);
        formMessage.textContent = "Unable to connect to the server.";
    } finally {
        setLoadingState(false);
    }
}

function showView(viewName) {
    Object.entries(views).forEach(([name, element]) => {
        element.classList.toggle("active-view", name === viewName);
    });

    document.querySelectorAll(".nav-link").forEach((button) => {
        button.classList.toggle("active", button.dataset.view === viewName);
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
}

function renderAll() {
    const ideas = getIdeas();
    renderDashboard(ideas);
    renderHistory(ideas);

    if (ideas.length && !currentReportId) {
        renderReport(ideas[0]);
    }
}

function renderDashboard(ideas) {
    const total = ideas.length;
    const scores = ideas.map((idea) => idea.scores.overall).filter((score) => score > 0);
    const avg = scores.length ? Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length) : 0;
    const best = scores.length ? Math.max(...scores) : 0;

    document.getElementById("totalIdeas").textContent = total;
    document.getElementById("analyzedIdeas").textContent = total;
    document.getElementById("avgScore").textContent = avg;
    document.getElementById("bestScore").textContent = best;

    renderTrend(ideas);
    renderCategories(ideas);
}

function renderTrend(ideas) {
    const container = document.getElementById("trendContent");

    if (!ideas.length) {
        container.className = "empty-state";
        container.innerHTML = `<span class="empty-icon">|||</span><p>No analyzed ideas yet. <button data-view="validate" type="button">Submit your first idea!</button></p>`;
        attachDynamicNavigation(container);
        return;
    }

    container.className = "trend-bars";
    container.innerHTML = ideas.slice(0, 6).reverse().map((idea) => `
        <div class="trend-item">
            <span>${escapeHtml(idea.name)}</span>
            <div class="score-bar"><span style="width: ${idea.scores.overall}%"></span></div>
            <strong>${idea.scores.overall}</strong>
        </div>
    `).join("");
}

function renderCategories(ideas) {
    const container = document.getElementById("categoryContent");

    if (!ideas.length) {
        container.className = "empty-state compact";
        container.innerHTML = `<span class="empty-icon">O</span><p>Submit ideas to see your category distribution.</p>`;
        return;
    }

    const counts = ideas.reduce((summary, idea) => {
        summary[idea.industry] = (summary[idea.industry] || 0) + 1;
        return summary;
    }, {});

    container.className = "category-list";
    container.innerHTML = Object.entries(counts).map(([category, count]) => `
        <div>
            <span>${escapeHtml(category)}</span>
            <strong>${count}</strong>
        </div>
    `).join("");
}

function renderHistory(ideas) {
    const list = document.getElementById("historyList");

    if (!ideas.length) {
        list.innerHTML = `
            <article class="panel empty-state history-empty">
                <span class="empty-icon">0</span>
                <p>No startup ideas have been analyzed yet. <button data-view="validate" type="button">Validate your first idea</button></p>
            </article>
        `;
        attachDynamicNavigation(list);
        return;
    }

    list.innerHTML = ideas.map((idea) => `
        <article class="history-card">
            <span class="tag">${escapeHtml(idea.industry)}</span>
            <h2>${escapeHtml(idea.name)}</h2>
            <p>${escapeHtml(idea.description)}</p>
            <div class="history-score">
                <div class="score-row">
                    <span>Overall Score</span>
                    <strong>${idea.scores.overall}/100</strong>
                </div>
                <div class="score-bar"><span style="width: ${idea.scores.overall}%"></span></div>
                <div class="score-row small">
                    <span>Viability: ${idea.scores.viability}</span>
                    <span>Market: ${idea.scores.market}</span>
                    <span>Innovation: ${idea.scores.innovation}</span>
                </div>
            </div>
            <div class="history-footer">
                <span>${formatDate(idea.createdAt)}</span>
                <button data-report-id="${idea.id}" type="button">View Analysis</button>
            </div>
        </article>
    `).join("");

    list.querySelectorAll("[data-report-id]").forEach((button) => {
        button.addEventListener("click", () => {
            const idea = getIdeas().find((item) => item.id === button.dataset.reportId);
            if (idea) {
                renderReport(idea);
                showView("report");
            }
        });
    });
}

function renderReport(idea) {
    currentReportId = idea.id;

    document.getElementById("reportCategory").textContent = idea.industry || "Startup";
    document.getElementById("reportTitle").textContent = idea.name || "Startup Analysis";
    document.getElementById("reportDate").textContent = `Analyzed ${formatDateTime(idea.createdAt)}`;

    document.getElementById("overallScore").textContent = idea.scores.overall;
    document.getElementById("viabilityScore").textContent = idea.scores.viability;
    document.getElementById("marketScore").textContent = idea.scores.market;
    document.getElementById("innovationScore").textContent = idea.scores.innovation;
    document.getElementById("executionScore").textContent = idea.scores.execution;

    document.getElementById("executiveSummary").textContent =
        `${idea.name} presents an opportunity in the ${idea.industry} space. The analysis below reviews its validation score, market position, SWOT factors, and recommended growth actions.`;

    document.getElementById("validationResult").textContent = idea.validation;
    document.getElementById("marketResult").textContent = idea.market;
    document.getElementById("recommendationResult").textContent = idea.recommendation;

    const swot = splitSwot(idea.swot);
    document.getElementById("strengthsResult").textContent = swot.strengths;
    document.getElementById("weaknessesResult").textContent = swot.weaknesses;
    document.getElementById("opportunitiesResult").textContent = swot.opportunities;
    document.getElementById("threatsResult").textContent = swot.threats;
}

function readForm() {
    return {
        name: getValue("startupName"),
        industry: getValue("industry"),
        businessModel: getValue("businessModel"),
        targetAudience: getValue("targetAudience"),
        description: getValue("startupIdea"),
        keyFeatures: getValue("keyFeatures")
    };
}

function buildIdeaDescription(formData) {
    return [
        formData.description,
        formData.keyFeatures ? `Key Features: ${formData.keyFeatures}` : ""
    ].filter(Boolean).join("\n\n");
}

function extractScores(text) {
    const viability = extractScore(text, "Viability");
    const innovation = extractScore(text, "Innovation");
    const market = extractScore(text, "Market");
    const execution = extractScore(text, "Execution");
    const values = [viability, innovation, market, execution].filter((score) => score > 0);
    const overall = values.length ? Math.round(values.reduce((sum, score) => sum + score, 0) / values.length) : 0;

    return { overall, viability, innovation, market, execution };
}

function extractScore(text, label) {
    const pattern = new RegExp(`${label}[^0-9]{0,20}(\\d{1,3})\\s*/\\s*100`, "i");
    const match = text.match(pattern);
    return match ? Math.min(Number(match[1]), 100) : 0;
}

function splitSwot(text) {
    return {
        strengths: extractSection(text, "Strengths", "Weaknesses"),
        weaknesses: extractSection(text, "Weaknesses", "Opportunities"),
        opportunities: extractSection(text, "Opportunities", "Threats"),
        threats: extractSection(text, "Threats", null)
    };
}

function extractSection(text, start, end) {
    const startIndex = text.toLowerCase().indexOf(start.toLowerCase());
    if (startIndex === -1) {
        return "Not available yet.";
    }

    const sectionStart = startIndex + start.length;
    const endIndex = end ? text.toLowerCase().indexOf(end.toLowerCase(), sectionStart) : text.length;
    return text.slice(sectionStart, endIndex === -1 ? text.length : endIndex).trim() || "Not available yet.";
}

function getIdeas() {
    try {
        return JSON.parse(localStorage.getItem(storageKey)) || [];
    } catch {
        return [];
    }
}

function getValue(id) {
    return document.getElementById(id).value.trim();
}

function setValue(id, value) {
    document.getElementById(id).value = value || "";
}

function setLoadingState(isLoading) {
    analyzeButton.disabled = isLoading;
    analyzeButton.textContent = isLoading ? "Generating Analysis..." : "Generate AI Analysis";
}

function attachDynamicNavigation(container) {
    container.querySelectorAll("[data-view]").forEach((button) => {
        button.addEventListener("click", () => showView(button.dataset.view));
    });
}

function formatDate(value) {
    return new Date(value).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
}

function formatDateTime(value) {
    return new Date(value).toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
    });
}

function escapeHtml(value) {
    return value
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}
