/* =========================================================
   WHAT THIS FILE DOES
   1. Loads your information from data/portfolio.json
   2. Shows each part on the page (hero, about, skills, etc.)
   3. Makes the buttons work (menu, theme, search, filters, copy)

   TIP: To change your content, edit portfolio.json,
        not this file.
   ========================================================= */


/* =========================================================
   VARIABLES (things we need to remember while the page runs)
   ========================================================= */

// Where the data file is located
const DATA_URL = "data/portfolio.json";

// Parts of the page we show/hide while loading
const loadingState = document.getElementById("loadingState");
const errorState = document.getElementById("errorState");
const errorMessage = document.getElementById("errorMessage");
const mainContent = document.getElementById("main");

// All projects from the JSON file (saved here so search/filter can use them)
let allProjects = [];

// Which filter button is selected right now ("All" = show everything)
let activeFilter = "All";


/* =========================================================
   HELPER FUNCTION
   Creates an HTML element so we don't repeat the same 3 lines
   again and again.
   Example: makeEl("p", "intro", "Hello")  ->  <p class="intro">Hello</p>
   ========================================================= */
function makeEl(tag, className, text) {
  const element = document.createElement(tag);

  if (className) {
    element.className = className;
  }

  if (text) {
    element.textContent = text;
  }

  return element;
}


/* =========================================================
   1. LOAD THE DATA
   ========================================================= */
async function loadPortfolio() {
  showLoading();

  try {
    // Ask the browser to get the JSON file
    const response = await fetch(DATA_URL, { cache: "no-cache" });

    // If the file was not found, stop and show an error
    if (!response.ok) {
      throw new Error("Could not load portfolio.json (status " + response.status + ")");
    }

    // Turn the file's text into a JavaScript object
    const data = await response.json();

    // Put everything on the page
    renderPortfolio(data);
    showMain();
  } catch (error) {
    console.warn("Portfolio load error:", error);
    showError("Unable to load portfolio data. Open this page using a local server (like VS Code Live Server), not by double-clicking the file.");
  }
}

// Show only the "Loading..." message
function showLoading() {
  loadingState.hidden = false;
  errorState.hidden = true;
  mainContent.hidden = true;
}

// Show only the real page content
function showMain() {
  loadingState.hidden = true;
  errorState.hidden = true;
  mainContent.hidden = false;

  // Start highlighting the nav link of the section being viewed
  setupActiveNavLink();
}

// Show only the error message
function showError(message) {
  loadingState.hidden = true;
  mainContent.hidden = true;
  errorState.hidden = false;
  errorMessage.textContent = message;
}


/* =========================================================
   2. SHOW EACH SECTION ON THE PAGE
   ========================================================= */

// Runs all the "render" functions below, one for each section
function renderPortfolio(data) {
  const info = data.personalInfo;

  renderHero(info);
  renderAbout(info);
  renderSkills(data.skills);

  // Save projects, then build the filter buttons and project cards
  allProjects = data.projects;
  renderFilterButtons();
  renderProjects();

  renderEducation(data.education);
  renderContact(data.socialLinks);
  renderFooter(info, data.footer);
}


/* ---------- HERO (top of the page) ---------- */
function renderHero(info) {
  // Browser tab title
  document.title = info.fullName + " | Portfolio";

  // Name in the top-left corner, with a colored dot after it
  const brand = document.getElementById("brand");
  brand.textContent = info.firstName;
  brand.appendChild(makeEl("span", "", "."));

  // Text in the hero
  document.getElementById("heroGreeting").textContent = "Hello, I'm";
  document.getElementById("heroName").textContent = info.fullName;
  document.getElementById("heroTitle").textContent = info.title;
  document.getElementById("heroTagline").textContent = info.tagline;

  // Profile picture
  const profileImage = document.getElementById("profileImage");
  profileImage.src = info.profileImage;
  profileImage.alt = info.profileAlt;

  // Buttons under the tagline
  const actions = document.getElementById("heroActions");
  actions.innerHTML = ""; // clear old buttons first

  // Button 1: "View My Projects" (only if it has a label in the JSON)
  if (info.cta && info.cta.label) {
    const projectsButton = makeEl("a", "btn btn-primary", info.cta.label);
    projectsButton.href = info.cta.link;
    actions.appendChild(projectsButton);
  }

  // Button 2: "Contact Me"
  const contactButton = makeEl("a", "btn", "Contact Me");
  contactButton.href = "#contact";
  actions.appendChild(contactButton);
}


/* ---------- ABOUT ME ---------- */
function renderAbout(info) {
  // Paragraphs
  const aboutText = document.getElementById("aboutText");
  aboutText.innerHTML = "";

  for (const paragraph of info.about) {
    aboutText.appendChild(makeEl("p", "", paragraph));
  }

  // Interest tags
  const interestList = document.getElementById("interestList");
  interestList.innerHTML = "";

  for (const interest of info.interests) {
    interestList.appendChild(makeEl("li", "tag", interest));
  }
}


/* ---------- SKILLS ---------- */
function renderSkills(skills) {
  const container = document.getElementById("skillsContainer");
  container.innerHTML = "";

  // One card for each skill category
  for (const group of skills) {
    const card = makeEl("article", "skill-card");
    card.appendChild(makeEl("h3", "", group.category));

    // A list of skills inside the card
    const list = document.createElement("ul");
    for (const skill of group.items) {
      list.appendChild(makeEl("li", "", skill));
    }

    card.appendChild(list);
    container.appendChild(card);
  }
}


/* ---------- PROJECT FILTER BUTTONS ---------- */
function renderFilterButtons() {
  const container = document.getElementById("projectFilters");
  container.innerHTML = "";

  // Make a list of every technology, with no repeats.
  // It starts with "All" so there is a button to show everything.
  const technologies = ["All"];

  for (const project of allProjects) {
    for (const tech of project.technologies) {
      // Only add it if it is not in the list yet
      if (!technologies.includes(tech)) {
        technologies.push(tech);
      }
    }
  }

  // Make one button for each technology
  for (const tech of technologies) {
    const button = makeEl("button", "filter-btn", tech);
    button.type = "button";
    button.dataset.filter = tech; // remember which filter this button is for
    button.setAttribute("aria-pressed", String(tech === activeFilter));
    container.appendChild(button);
  }
}


/* ---------- PROJECT CARDS ---------- */
// Shows only the projects that match the search box AND the selected filter
function renderProjects() {
  const container = document.getElementById("projectsContainer");
  container.innerHTML = "";

  // What the visitor typed in the search box (lowercase so it ignores CAPS)
  const searchText = document.getElementById("projectSearch").value.trim().toLowerCase();

  // This list will hold only the projects that match
  const matchingProjects = [];

  for (const project of allProjects) {
    // Does it match the selected filter?
    const matchesFilter =
        activeFilter === "All" || project.technologies.includes(activeFilter);

    // Does it match the search text? (we search the title, description, and technologies)
    const allText = (
        project.title + " " +
        project.description + " " +
        project.technologies.join(" ")
    ).toLowerCase();
    const matchesSearch = allText.includes(searchText);

    // Keep it only if both are true
    if (matchesFilter && matchesSearch) {
      matchingProjects.push(project);
    }
  }

  // Build a card for each matching project
  for (const project of matchingProjects) {
    container.appendChild(createProjectCard(project));
  }

  // If nothing matched, tell the visitor
  if (matchingProjects.length === 0) {
    container.appendChild(
        makeEl("p", "empty-msg", "No projects match. Try a different word or choose All.")
    );
  }

  // "Showing 2 of 3 projects"
  const word = allProjects.length === 1 ? "project" : "projects";
  document.getElementById("projectCount").textContent =
      "Showing " + matchingProjects.length + " of " + allProjects.length + " " + word;
}

// Builds ONE project card and returns it
function createProjectCard(project) {
  const card = makeEl("article", "project-card");

  // Project picture
  if (project.image) {
    const image = document.createElement("img");
    image.src = project.image;
    image.alt = project.imageAlt;
    image.loading = "lazy"; // only load when the visitor scrolls near it

    // If the picture file is missing, hide it instead of showing a broken icon
    image.addEventListener("error", function () {
      image.style.display = "none";
    });

    card.appendChild(image);
  }

  // Text part of the card
  const body = makeEl("div", "project-body");
  body.appendChild(makeEl("h3", "", project.title));
  body.appendChild(makeEl("p", "", project.description));

  // Technology tags
  const tagList = makeEl("ul", "tag-list");
  for (const tech of project.technologies) {
    tagList.appendChild(makeEl("li", "tag", tech));
  }
  body.appendChild(tagList);

  // "View project" link (skipped when the link is just "#")
  if (project.link && project.link !== "#") {
    const link = makeEl("a", "project-link", "View project →");
    link.href = project.link;
    link.target = "_blank";              // open in a new tab
    link.rel = "noopener noreferrer";    // safety for new tabs
    body.appendChild(link);
  }

  card.appendChild(body);
  return card;
}


/* ---------- EDUCATION ---------- */
function renderEducation(educationList) {
  const container = document.getElementById("educationContainer");
  container.innerHTML = "";

  for (const school of educationList) {
    const item = makeEl("li", "timeline-item");

    // Top row: school name + years
    const topRow = makeEl("div", "timeline-head");
    topRow.appendChild(makeEl("h3", "", school.institution));
    topRow.appendChild(makeEl("span", "timeline-years", school.years));
    item.appendChild(topRow);

    // These two are optional, so we check first
    if (school.program) {
      item.appendChild(makeEl("p", "timeline-program", school.program));
    }
    if (school.description) {
      item.appendChild(makeEl("p", "", school.description));
    }

    container.appendChild(item);
  }
}


/* ---------- CONTACT ---------- */
function renderContact(links) {
  const container = document.getElementById("contactContainer");
  container.innerHTML = "";

  for (const link of links) {
    const item = makeEl("li", "contact-item");
    const info = makeEl("div", "contact-info");

    // Platform name (Gmail, Facebook...)
    info.appendChild(makeEl("strong", "", link.platform));

    // Clickable link
    const anchor = makeEl("a", "", link.label);
    anchor.href = link.url;

    // Is this an email link?
    const isEmail = link.url.startsWith("mailto:");

    // Websites open in a new tab (emails don't need to)
    if (!isEmail) {
      anchor.target = "_blank";
      anchor.rel = "noopener noreferrer";
    }

    info.appendChild(anchor);
    item.appendChild(info);

    // Add a "Copy" button next to email addresses only
    if (isEmail) {
      const emailAddress = link.url.replace("mailto:", "");

      const copyButton = makeEl("button", "copy-btn", "Copy");
      copyButton.type = "button";
      copyButton.dataset.copy = emailAddress; // remember what to copy
      copyButton.setAttribute("aria-label", "Copy email address " + emailAddress);
      item.appendChild(copyButton);
    }

    container.appendChild(item);
  }
}


/* ---------- FOOTER ---------- */
function renderFooter(info, footer) {
  document.getElementById("footerText").textContent = footer.studentName || info.fullName;
  document.getElementById("copyright").textContent = footer.copyright;
}


/* =========================================================
   3. BUTTONS AND INTERACTIVE FEATURES
   ========================================================= */

/* ---------- MOBILE MENU (Menu button on phones) ---------- */
function setupMobileMenu() {
  const menuButton = document.getElementById("menuToggle");
  const navLinks = document.getElementById("navLinks");

  // Opens or closes the menu
  function setMenuOpen(isOpen) {
    navLinks.classList.toggle("open", isOpen);
    menuButton.setAttribute("aria-expanded", String(isOpen));
    menuButton.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
  }

  // Click the Menu button -> open if closed, close if open
  menuButton.addEventListener("click", function () {
    const isOpen = navLinks.classList.contains("open");
    setMenuOpen(!isOpen);
  });

  // Click any link in the menu -> close the menu
  navLinks.addEventListener("click", function (event) {
    if (event.target.matches("a")) {
      setMenuOpen(false);
    }
  });

  // Press the Escape key -> close the menu
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      setMenuOpen(false);
    }
  });
}


/* ---------- DARK / LIGHT THEME ---------- */
function setupThemeToggle() {
  const themeButton = document.getElementById("themeToggle");
  const icon = themeButton.querySelector(".theme-icon");

  // Applies a theme ("dark" or "light") to the page
  function setTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);

    if (theme === "dark") {
      icon.textContent = "☀";
      themeButton.setAttribute("aria-label", "Switch to light mode");
    } else {
      icon.textContent = "☾";
      themeButton.setAttribute("aria-label", "Switch to dark mode");
    }
  }

  // Use the theme the visitor chose last time (saved in the browser)
  let savedTheme = "dark";
  try {
    savedTheme = localStorage.getItem("theme") || "dark";
  } catch (error) {
    // Some browsers block saving; just use dark
  }
  setTheme(savedTheme);

  // Click -> switch to the other theme and remember it
  themeButton.addEventListener("click", function () {
    const currentTheme = document.documentElement.getAttribute("data-theme");
    const newTheme = currentTheme === "dark" ? "light" : "dark";

    setTheme(newTheme);

    try {
      localStorage.setItem("theme", newTheme);
    } catch (error) {
      // Ignore if saving is blocked
    }
  });
}


/* ---------- PROJECT SEARCH AND FILTER ---------- */
function setupFiltersAndSearch() {
  // When a filter button is clicked
  const filtersBox = document.getElementById("projectFilters");
  filtersBox.addEventListener("click", function (event) {
    const clickedButton = event.target.closest(".filter-btn");
    if (!clickedButton) return; // the click was not on a button

    // Remember the new filter
    activeFilter = clickedButton.dataset.filter;

    // Highlight only the clicked button
    const allButtons = document.querySelectorAll(".filter-btn");
    for (const button of allButtons) {
      button.setAttribute("aria-pressed", String(button === clickedButton));
    }

    // Show the projects again using the new filter
    renderProjects();
  });

  // Update the projects every time the visitor types
  const searchInput = document.getElementById("projectSearch");
  searchInput.addEventListener("input", renderProjects);
}


/* ---------- BACK TO TOP BUTTON ---------- */
function setupBackToTop() {
  const backButton = document.getElementById("backToTop");

  // Only show the button after scrolling down 400px
  window.addEventListener("scroll", function () {
    backButton.hidden = window.scrollY < 400;
  });

  // Click -> scroll smoothly to the top
  backButton.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}


/* ---------- HIGHLIGHT THE CURRENT NAV LINK ---------- */
// Watches which section is on screen and marks its link as "active"
function setupActiveNavLink() {
  const navLinks = document.querySelectorAll(".nav-link");
  const sections = document.querySelectorAll("main section[id]");

  const observer = new IntersectionObserver(
      function (entries) {
        for (const entry of entries) {
          // Skip sections that are not on screen
          if (!entry.isIntersecting) continue;

          // Mark the matching link as active, remove from the others
          for (const link of navLinks) {
            const isMatch = link.getAttribute("href") === "#" + entry.target.id;
            link.classList.toggle("active", isMatch);
          }
        }
      },
      // Only counts a section as "current" when it reaches the middle of the screen
      { rootMargin: "-45% 0px -50% 0px" }
  );

  for (const section of sections) {
    observer.observe(section);
  }
}


/* ---------- COPY EMAIL BUTTON + POPUP MESSAGE ---------- */
function setupCopyEmail() {
  const toast = document.getElementById("toast");
  const contactBox = document.getElementById("contactContainer");
  let hideTimer = null;

  // Shows the popup for about 2 seconds
  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(hideTimer);
    hideTimer = setTimeout(function () {
      toast.classList.remove("show");
    }, 2200);
  }

  // Listen for clicks on any Copy button inside the contact list
  contactBox.addEventListener("click", async function (event) {
    const copyButton = event.target.closest(".copy-btn");
    if (!copyButton) return;

    try {
      await navigator.clipboard.writeText(copyButton.dataset.copy);
      showToast("Email copied!");
    } catch (error) {
      showToast("Could not copy email.");
    }
  });
}


/* =========================================================
   4. START EVERYTHING
   Runs once the HTML page has finished loading.
   ========================================================= */
document.addEventListener("DOMContentLoaded", function () {
  // Set up the buttons
  setupMobileMenu();
  setupThemeToggle();
  setupFiltersAndSearch();
  setupBackToTop();
  setupCopyEmail();

  // "Retry" button in the error message tries loading again
  document.getElementById("retryBtn").addEventListener("click", loadPortfolio);

  // Finally, load the data and build the page
  loadPortfolio();
});
