/* 1. Load data from data/portfolio.json
   2. Display each section on the page
   3. Handle buttons, search, filters, and theme switching */

const DATA_URL = "data/portfolio.json";

// Main page areas
const loadingState = document.getElementById("loadingState");
const errorState = document.getElementById("errorState");
const errorMessage = document.getElementById("errorMessage");
const mainContent = document.getElementById("main");

// Saved projects list and active filter button
let allProjects = [];
let activeFilter = "All";

// Helper function to create an HTML element with optional class and text
function makeEl(tag, className, text) {
  const el = document.createElement(tag);
  if (className) {
    el.className = className;
  }
  if (text !== undefined) {
    el.textContent = text;
  }
  return el;
}

/*  1. FETCH PORTFOLIO DATA */
async function loadPortfolio() {
  showLoading();

  try {
    const response = await fetch(DATA_URL, { cache: "no-cache" });

    if (!response.ok) {
      throw new Error("Could not load portfolio.json (Status " + response.status + ")");
    }

    const data = await response.json();
    renderPortfolio(data);
    showMain();
  } catch (err) {
    console.warn("Portfolio load error:", err);
    showError(err.message || "Unable to load portfolio data.");
  }
}

function showLoading() {
  if (loadingState) loadingState.hidden = false;
  if (errorState) errorState.hidden = true;
  if (mainContent) mainContent.hidden = true;
}

function showMain() {
  if (loadingState) loadingState.hidden = true;
  if (errorState) errorState.hidden = true;
  if (mainContent) mainContent.hidden = false;
  updateActiveNavOnScroll();
}

function showError(msg) {
  if (loadingState) loadingState.hidden = true;
  if (mainContent) mainContent.hidden = true;
  if (errorState) errorState.hidden = false;
  if (errorMessage) errorMessage.textContent = msg;
}




/* =========================================================
   2. RENDER SECTIONS
   ========================================================= */
function renderPortfolio(data) {
  const info = data.personalInfo || {};

  renderHero(info);
  renderAbout(info);
  renderSkills(data.skills || []);

  allProjects = data.projects || [];
  renderFilterButtons(allProjects);
  renderProjects();

  renderEducation(data.education || []);
  renderContact(data.socialLinks || []);
  renderFooter(info, data.footer || {});


}

function renderHero(info) {
  document.title = (info.fullName || "Portfolio") + " | Portfolio";

  const brand = document.getElementById("brand");
  if (brand) {
    brand.textContent = info.firstName || info.fullName || "Portfolio";
    brand.appendChild(makeEl("span", "", "."));
  }

  const greeting = document.getElementById("heroGreeting");
  if (greeting) greeting.textContent = "Hello, I'm";

  const nameEl = document.getElementById("heroName");
  if (nameEl) nameEl.textContent = info.fullName || "";

  const titleEl = document.getElementById("heroTitle");
  if (titleEl) titleEl.textContent = info.title || "";

  const taglineEl = document.getElementById("heroTagline");
  if (taglineEl) taglineEl.textContent = info.tagline || "";

  const profileImg = document.getElementById("profileImage");
  if (profileImg && info.profileImage) {
    profileImg.src = info.profileImage;
    profileImg.alt = info.profileAlt || ("Photo of " + (info.fullName || "Portfolio Owner"));
  }

  const actions = document.getElementById("heroActions");
  if (actions) {
    actions.innerHTML = "";

    if (info.cta && info.cta.label && info.cta.link) {
      const mainBtn = makeEl("a", "btn", info.cta.label);
      mainBtn.href = info.cta.link;
      actions.appendChild(mainBtn);
    }

    const contactBtn = makeEl("a", "btn btn-outline", "Contact Me");
    contactBtn.href = "#contact";
    actions.appendChild(contactBtn);
  }
}

function renderAbout(info) {
  const aboutText = document.getElementById("aboutText");
  if (aboutText) {
    aboutText.innerHTML = "";
    const paragraphs = info.about || [];
    paragraphs.forEach(function (text) {
      aboutText.appendChild(makeEl("p", "", text));
    });
  }

  const interestList = document.getElementById("interestList");
  if (interestList) {
    interestList.innerHTML = "";
    const interests = info.interests || [];
    interests.forEach(function (item) {
      interestList.appendChild(makeEl("li", "tag", item));
    });
  }
}

function renderSkills(skills) {
  const container = document.getElementById("skillsContainer");
  if (!container) return;
  container.innerHTML = "";

  skills.forEach(function (group) {
    const card = makeEl("article", "skill-card");
    card.appendChild(makeEl("h3", "", group.category || "Skills"));

    const ul = document.createElement("ul");
    const items = group.items || [];
    items.forEach(function (skill) {
      ul.appendChild(makeEl("li", "", skill));
    });

    card.appendChild(ul);
    container.appendChild(card);
  });
}

function renderFilterButtons(projects) {
  const container = document.getElementById("projectFilters");
  if (!container) return;
  container.innerHTML = "";

  // Collect each unique technology once
  const techs = ["All"];
  projects.forEach(function (project) {
    const list = project.technologies || [];
    list.forEach(function (tech) {
      if (!techs.includes(tech)) {
        techs.push(tech);
      }
    });
  });

  techs.forEach(function (tech) {
    const btn = makeEl("button", "filter-btn", tech);
    btn.type = "button";
    btn.dataset.filter = tech;
    btn.setAttribute("aria-pressed", String(tech === activeFilter));
    container.appendChild(btn);
  });
}

function renderProjects() {
  const container = document.getElementById("projectsContainer");
  if (!container) return;

  const searchInput = document.getElementById("projectSearch");
  const query = searchInput ? searchInput.value.trim().toLowerCase() : "";
  container.innerHTML = "";

  const filtered = allProjects.filter(function (project) {
    const techs = project.technologies || [];
    const matchesTech = activeFilter === "All" || techs.includes(activeFilter);

    const combinedText = [
      project.title || "",
      project.description || "",
      techs.join(" ")
    ]
        .join(" ")
        .toLowerCase();

    const matchesSearch = combinedText.includes(query);
    return matchesTech && matchesSearch;
  });

  filtered.forEach(function (project) {
    container.appendChild(createProjectCard(project));
  });

  if (filtered.length === 0) {
    container.appendChild(makeEl("p", "empty-msg", "No projects match your search."));
  }

  const countEl = document.getElementById("projectCount");
  if (countEl) {
    const word = allProjects.length === 1 ? "project" : "projects";
    countEl.textContent = "Showing " + filtered.length + " of " + allProjects.length + " " + word;
  }
}

function createProjectCard(project) {
  const card = makeEl("article", "project-card");

  if (project.image) {
    const img = document.createElement("img");
    img.src = project.image;
    img.alt = project.imageAlt || ("Preview of " + (project.title || "project"));
    img.loading = "lazy";
    img.width = 640;
    img.height = 400;
    img.addEventListener("error", function () {
      img.style.display = "none";
    });
    card.appendChild(img);
  }

  const body = makeEl("div", "project-body");
  body.appendChild(makeEl("h3", "", project.title || ""));
  body.appendChild(makeEl("p", "", project.description || ""));

  const tagList = makeEl("ul", "tag-list");
  tagList.setAttribute("aria-label", "Technologies used");
  const techs = project.technologies || [];
  techs.forEach(function (tech) {
    tagList.appendChild(makeEl("li", "tag", tech));
  });
  body.appendChild(tagList);

  if (project.link && project.link !== "#") {
    const link = makeEl("a", "project-link", "View project →");
    link.href = project.link;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    body.appendChild(link);
  }

  card.appendChild(body);
  return card;
}

function renderEducation(educationList) {
  const container = document.getElementById("educationContainer");
  if (!container) return;
  container.innerHTML = "";

  educationList.forEach(function (edu) {
    const item = makeEl("li", "timeline-item");
    const topRow = makeEl("div", "timeline-head");

    topRow.appendChild(makeEl("h3", "", edu.institution || ""));
    topRow.appendChild(makeEl("span", "timeline-years", edu.years || ""));

    item.appendChild(topRow);
    if (edu.program) {
      item.appendChild(makeEl("p", "timeline-program", edu.program));
    }
    if (edu.description) {
      item.appendChild(makeEl("p", "", edu.description));
    }

    container.appendChild(item);
  });
}

function renderContact(links) {
  const container = document.getElementById("contactContainer");
  if (!container) return;
  container.innerHTML = "";

  links.forEach(function (link) {
    const item = makeEl("li", "contact-item");
    const info = makeEl("div", "contact-info");

    info.appendChild(makeEl("strong", "", link.platform || ""));

    const anchor = makeEl("a", "", link.label || link.url || "");
    anchor.href = link.url || "#";
    if (link.url && !link.url.startsWith("mailto:")) {
      anchor.target = "_blank";
      anchor.rel = "noopener noreferrer";
    }
    info.appendChild(anchor);
    item.appendChild(info);

    if (link.url && link.url.startsWith("mailto:")) {
      const email = link.url.replace("mailto:", "");
      const copyBtn = makeEl("button", "copy-btn", "Copy");
      copyBtn.type = "button";
      copyBtn.dataset.copy = email;
      copyBtn.setAttribute("aria-label", "Copy email address " + email);
      item.appendChild(copyBtn);
    }

    container.appendChild(item);
  });
}

function renderFooter(info, footer) {
  const ownerName = footer.studentName || info.fullName || "Portfolio";
  const year = new Date().getFullYear();
  const copyrightText = footer.copyright || ("© " + year + " " + ownerName + ". All rights reserved.");

  const footerText = document.getElementById("footerText");
  if (footerText) {
    footerText.textContent = footer.text || ownerName;
  }

  const copyrightEl = document.getElementById("copyright");
  if (copyrightEl) {
    copyrightEl.textContent = copyrightText;
  }
}




/*  3. INTERACTIVE FEATURES */
function setupMobileMenu() {
  const toggle = document.getElementById("menuToggle");
  const navLinks = document.getElementById("navLinks");
  if (!toggle || !navLinks) return;

  function setOpen(open) {
    navLinks.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }

  toggle.addEventListener("click", function () {
    const isOpen = navLinks.classList.contains("open");
    setOpen(!isOpen);
  });

  navLinks.addEventListener("click", function (event) {
    if (event.target.matches("a")) {
      setOpen(false);
    }
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && navLinks.classList.contains("open")) {
      setOpen(false);
      toggle.focus();
    }
  });
}

function setupThemeToggle() {
  const btn = document.getElementById("themeToggle");
  if (!btn) return;
  const icon = btn.querySelector(".theme-icon");

  function setTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    if (icon) {
      icon.textContent = theme === "dark" ? "☀" : "☾";
    }
    btn.setAttribute(
        "aria-label",
        theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
    );
  }

  let saved = "dark";
  try {
    saved = localStorage.getItem("theme") || "dark";
  } catch (err) {
    saved = "dark";
  }
  setTheme(saved);

  btn.addEventListener("click", function () {
    const current = document.documentElement.getAttribute("data-theme");
    const next = current === "dark" ? "light" : "dark";
    setTheme(next);
    try {
      localStorage.setItem("theme", next);
    } catch (err) {
      // Ignore storage errors
    }
  });
}

function setupFiltersAndSearch() {
  const filtersBox = document.getElementById("projectFilters");
  if (filtersBox) {
    filtersBox.addEventListener("click", function (event) {
      const clicked = event.target.closest(".filter-btn");
      if (!clicked) return;

      activeFilter = clicked.dataset.filter;
      const allBtns = document.querySelectorAll(".filter-btn");
      allBtns.forEach(function (btn) {
        btn.setAttribute("aria-pressed", String(btn === clicked));
      });
      renderProjects();
    });
  }

  const searchInput = document.getElementById("projectSearch");
  if (searchInput) {
    searchInput.addEventListener("input", renderProjects);
  }
}

function setupBackToTop() {
  const btn = document.getElementById("backToTop");
  if (!btn) return;

  window.addEventListener(
      "scroll",
      function () {
        btn.hidden = window.scrollY < 400;
      },
      { passive: true }
  );

  btn.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: "smooth" });
    const brand = document.getElementById("brand");
    if (brand) brand.focus();
  });
}

let observer = null;
function updateActiveNavOnScroll() {
  if (observer) {
    observer.disconnect();
  }

  const navLinks = document.querySelectorAll(".nav-link");
  const sections = document.querySelectorAll("main section[id]");

  observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          const id = entry.target.id;

          navLinks.forEach(function (link) {
            const isMatch = link.getAttribute("href") === "#" + id;
            link.classList.toggle("active", isMatch);
            if (isMatch) {
              link.setAttribute("aria-current", "true");
            } else {
              link.removeAttribute("aria-current");
            }
          });
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
  );

  sections.forEach(function (sec) {
    observer.observe(sec);
  });
}

function setupCopyEmail() {
  const toast = document.getElementById("toast");
  const contactBox = document.getElementById("contactContainer");
  let timer = null;

  function showToast(text) {
    if (!toast) return;
    toast.textContent = text;
    toast.classList.add("show");
    clearTimeout(timer);
    timer = setTimeout(function () {
      toast.classList.remove("show");
    }, 2200);
  }

  if (contactBox) {
    contactBox.addEventListener("click", async function (event) {
      const copyBtn = event.target.closest(".copy-btn");
      if (!copyBtn) return;

      try {
        await navigator.clipboard.writeText(copyBtn.dataset.copy);
        showToast("Email copied!");
      } catch (err) {
        showToast("Could not copy email.");
      }
    });
  }
}




/* 4. START WHEN PAGE IS READY*/
document.addEventListener("DOMContentLoaded", function () {
  setupMobileMenu();
  setupThemeToggle();
  setupFiltersAndSearch();
  setupBackToTop();
  setupCopyEmail();

  const retryBtn = document.getElementById("retryBtn");
  if (retryBtn) {
    retryBtn.addEventListener("click", loadPortfolio);
  }

  loadPortfolio();
});
