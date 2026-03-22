/* ================= GLOBAL STATE ================= */
let eventsData = [];
let apiCache = {};   

const eventGrid = document.getElementById("eventGrid");
const eventTitle = document.getElementById("eventTitle");
const categoryGrid = document.getElementById("categoryGrid");

const lottieUrls = {
    tech: "https://assets9.lottiefiles.com/packages/lf20_hzgq1iov.json",
    music: "https://assets9.lottiefiles.com/packages/lf20_jcikwtux.json",
    business: "https://assets1.lottiefiles.com/packages/lf20_qp1q7mct.json",
    arts: "https://assets5.lottiefiles.com/packages/lf20_kyu7xb1v.json",
    sports: "https://assets2.lottiefiles.com/packages/lf20_0yfsb3a1.json",
    food: "https://assets9.lottiefiles.com/packages/lf20_tfb3estd.json",
    education: "https://assets2.lottiefiles.com/packages/lf20_3rwasyjy.json",
    health: "https://assets3.lottiefiles.com/packages/lf20_5tkzkblw.json",

    coding: "coding.json",
    workshop: "https://assets9.lottiefiles.com/packages/lf20_jtbfg2nb.json"
};

/* ================= INITIALIZATION ================= */
async function init() {
    try {
        const manualEvents = JSON.parse(localStorage.getItem("manualEvents")) || [];

        const res = await fetch("events.json");
        const data = await res.json();

        const jsonEvents = data.events.filter(e => e.category.toLowerCase() !== "coding");

        // ✅ MERGE DATA (Admin first priority)
        eventsData = [...manualEvents, ...jsonEvents];

        renderCategories();

        // ✅ DETECT PAGE CORRECTLY
        const isDiscoverPage = window.location.pathname.toLowerCase().includes("discover");

        if (isDiscoverPage) {
            // 👉 SHOW ALL EVENTS IN DISCOVER
            eventTitle.innerText = "All Events";
            renderEvents(eventsData);
        } else {
            // 👉 SHOW ONLY TRENDING IN HOME
            eventTitle.innerText = "🔥 Trending Now";
            renderEvents(eventsData.slice(0, 4));
            addSeeMoreButton();
        }

    } catch (err) {
        console.error("Init failed:", err);
        eventsData = JSON.parse(localStorage.getItem("manualEvents")) || [];
        renderCategories();
        renderEvents(eventsData);
    }
}

init();

/* ================= CATEGORY LOGIC ================= */
function renderCategories() {
    if (!categoryGrid) return;
    const categories = [...new Set(eventsData.map(e => e.category.toLowerCase()))];
    
    if (!categories.includes("coding")) categories.push("coding");
    if (!categories.includes("workshop")) categories.push("workshop");

    categoryGrid.innerHTML = categories.map(cat => {
        let count = eventsData.filter(e => e.category.toLowerCase() === cat).length;
        let displayCount = (cat === "coding" || cat === "workshop") ? "🔥 Live" : `${count} Events`;
        const lottieSrc = lottieUrls[cat] || lottieUrls.tech;

        return `
            <div class="category-card" data-cat="${cat}">
                <lottie-player src="${lottieSrc}" background="transparent" speed="1" style="width: 140px; height: 140px;" loop autoplay></lottie-player>
                <div class="category-info">
                    <h3>${cat.toUpperCase()}</h3>
                    <p>${displayCount}</p>
                </div>
            </div>`;
    }).join("");

    attachCategoryClick();
}

function attachCategoryClick() {
    document.querySelectorAll(".category-card").forEach(card => {
        card.addEventListener("click", async () => {
            document.querySelectorAll(".category-card").forEach(c => c.classList.remove("active"));
            card.classList.add("active");
            
            const selected = card.dataset.cat.toLowerCase();
            eventGrid.innerHTML = "<div class='loading'>Fetching Unique Experiences...</div>";

            // Remove home-page specific button if filtering
            const smBtn = document.getElementById("seeMoreContainer");
            if (smBtn) smBtn.remove();

            if (selected === "coding") {
                eventTitle.innerText = "Coding Events";
                await loadExternalEvents("programming", "Online");
            } else if (selected === "workshop") {
                eventTitle.innerText = "Tech Workshops";
                await loadExternalEvents("webdev", "Workshop");
            } else {
                const filtered = eventsData.filter(e => e.category.toLowerCase() === selected);
                eventTitle.innerText = selected.toUpperCase() + " Events";
                renderEvents(filtered);
            }
        });
    });
}

/* ================= THE FIX: UNIQUE EVENT CARDS ================= */
function renderEvents(list) {
    if (!eventGrid) return;
    eventGrid.innerHTML = ""; // Clear grid

    if (!list || list.length === 0) {
        eventGrid.innerHTML = "<p class='empty-msg' style='grid-column: 1/-1; text-align:center; padding: 50px;'>No events found in this category.</p>";
        return;
    }

    list.forEach((eventObj) => {
        // Create actual DOM element to prevent data bleeding
        const card = document.createElement("div");
        card.className = "popular-card";
        
        // Use a closure to ensure 'eventObj' remains unique to THIS card
        card.addEventListener("click", () => {
            localStorage.setItem("selectedEvent", JSON.stringify(eventObj));
            window.location.href = "event-details.html";
        });
        
        card.innerHTML = `
            <div class="card-img-wrapper">
                <img src="${eventObj.image || 'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4'}" alt="${eventObj.title}">
            </div>
            <div class="card-info">
                <h3>${eventObj.title}</h3>
                <p>📍 ${eventObj.city || "Online"} • ${eventObj.date || "TBA"}</p>
            </div>
        `;
        eventGrid.appendChild(card);
    });
}

/* ================= UNIQUE API CALLS ================= */
async function loadExternalEvents(tag, label) {
    try {
        if (apiCache[tag]) {
            renderEvents(apiCache[tag]);
            return;
        }

        const res = await fetch(`https://dev.to/api/articles?tag=${tag}`);
        const data = await res.json();

        // Map API data into our Event format
        const formatted = data.slice(0, 10).map((e, index) => ({
            id: `api-${tag}-${index}`,
            title: e.title,
            city: label,
            date: e.published_at?.split("T")[0] || "Live Now",
            price: 0,
            image: e.cover_image || "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4",
            description: e.description || "Learn from the community in this live technical session.",
            category: tag === "programming" ? "coding" : "workshop"
        }));

        apiCache[tag] = formatted;
        renderEvents(formatted);
    } catch (err) {
        eventGrid.innerHTML = "<p>Unable to reach the live feed. Please check back later.</p>";
    }
}

/* ================= HELPERS ================= */
function addSeeMoreButton() {
    if (document.getElementById("seeMoreContainer")) return;
    const container = document.createElement("div");
    container.id = "seeMoreContainer";
    container.style.textAlign = "center";
    container.style.padding = "40px 0";
    container.innerHTML = `<a href="Discover.html" class="btn-primary" style="text-decoration:none;">View All Experiences</a>`;
    eventGrid.after(container);
}

// Global Search
document.getElementById("searchBox")?.addEventListener("input", (e) => {
    const term = e.target.value.toLowerCase();
    const filtered = eventsData.filter(ev => 
        ev.title.toLowerCase().includes(term) || 
        ev.city.toLowerCase().includes(term) ||
        ev.category.toLowerCase().includes(term)
    );
    
    // Clear home-page see more button during search
    const smBtn = document.getElementById("seeMoreContainer");
    if (smBtn) smBtn.remove();
    
    renderEvents(filtered);
});