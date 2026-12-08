let allProjects = [];
let selectedCategory = "All";

// 1. Fetch and load JSON data
async function loadPortfolio() {
  const loadingEl = document.getElementById("loading-state");
  const errorEl = document.getElementById("error-state");
  const contentEl = document.getElementById("portfolio-content");

  try {
    const response = await fetch("data/portfolio.json");

    if (!response.ok) {
      throw new Error(`Could not load portfolio.json (Status: ${response.status})`);
    }

    const data = await response.json();

    renderHeroAndAbout(data.personalInfo);
    renderSkills(data.skills);
    renderEducation(data.education);
    renderContact(data.personalInfo.contact, data.socialLinks, data.personalInfo.footer);

    allProjects = data.projects;
    renderFilterButtons(allProjects);
    renderProjects(allProjects);

    loadingEl.hidden = true;
    contentEl.hidden = false;
  } catch (error) {
    loadingEl.hidden = true;
    errorEl.hidden = false;
    errorEl.textContent = `Error loading portfolio: ${error.message}`;
  }
}

// 2. Render Hero, Brand, and About Me
function renderHeroAndAbout(info) {
  document.getElementById("nav-brand").textContent = info.name;
  document.getElementById("hero-role").textContent = info.role;
  document.getElementById("hero-name").textContent = info.name;
  document.getElementById("hero-tagline").textContent = info.tagline;

  const heroImg = document.getElementById("hero-image");
  heroImg.src = info.profileImage;
  heroImg.alt = info.profileAlt;

  const cta = document.getElementById("hero-cta");
  cta.textContent = info.ctaText;
  cta.href = info.ctaLink;

  const aboutContainer = document.getElementById("about-container");
  const aboutItems = [
    { title: "Introduction", text: info.about.introduction },
    { title: "Background", text: info.about.background },
    { title: "Interests", text: info.about.interests },
    { title: "Goals", text: info.about.goals }
  ];

  aboutContainer.innerHTML = "";
  aboutItems.forEach((item) => {
    const article = document.createElement("article");
    article.className = "card";
    article.innerHTML = `<h3>${item.title}</h3><p>${item.text}</p>`;
    aboutContainer.appendChild(article);
  });
}

// 3. Render Skills Array
function renderSkills(skills) {
  const container = document.getElementById("skills-container");
  container.innerHTML = "";

  skills.forEach((group) => {
    const article = document.createElement("article");
    article.className = "card";

    const listItems = group.items
        .map((skill) => `<li class="tag">${skill}</li>`)
        .join("");

    article.innerHTML = `
      <h3>${group.category}</h3>
      <ul class="tag-list">${listItems}</ul>
    `;
    container.appendChild(article);
  });
}

// 4. Render Education Array
function renderEducation(educationList) {
  const container = document.getElementById("education-container");
  container.innerHTML = "";

  educationList.forEach((edu) => {
    const article = document.createElement("article");
    article.className = "card";
    article.innerHTML = `
      <h3>${edu.program}</h3>
      <p><strong>${edu.institution}</strong> • ${edu.period}</p>
      <p>${edu.description}</p>
    `;
    container.appendChild(article);
  });
}

// 5. Render Projects Array
function renderProjects(projects) {
  const container = document.getElementById("projects-container");
  container.innerHTML = "";

  if (projects.length === 0) {
    container.innerHTML = "<p>No matching projects found.</p>";
    return;
  }

  projects.forEach((project) => {
    const article = document.createElement("article");
    article.className = "card";

    const techTags = project.technologies
        .map((tech) => `<li class="tag">${tech}</li>`)
        .join("");

    article.innerHTML = `
      <img src="${project.image}" alt="${project.imageAlt}" />
      <h3>${project.title}</h3>
      <p>${project.description}</p>
      <ul class="tag-list">${techTags}</ul>
      <a href="${project.link}" target="_blank" rel="noopener noreferrer">View Project →</a>
    `;
    container.appendChild(article);
  });
}

// 6. Render Contact & Social Links Array
function renderContact(contact, socialLinks, footer) {
  const emailLink = document.getElementById("contact-email");
  emailLink.textContent = contact.email;
  emailLink.href = `mailto:${contact.email}`;

  const socialContainer = document.getElementById("social-links-container");
  socialContainer.innerHTML = "";

  socialLinks.forEach((social) => {
    const li = document.createElement("li");
    li.innerHTML = `<a href="${social.url}" target="_blank" rel="noopener noreferrer">${social.platform}</a>`;
    socialContainer.appendChild(li);
  });

  document.getElementById("footer-text").textContent = footer.copyright;
}

// Interactive Feature 1 & 2: Project Category Filter + Search
function renderFilterButtons(projects) {
  const filterGroup = document.getElementById("filter-buttons");
  const categories = ["All", ...new Set(projects.map((p) => p.category))];

  filterGroup.innerHTML = "";
  categories.forEach((category) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = category === selectedCategory ? "filter-btn active" : "filter-btn";
    btn.textContent = category;

    btn.addEventListener("click", () => {
      selectedCategory = category;
      renderFilterButtons(allProjects);
      applyProjectFilters();
    });

    filterGroup.appendChild(btn);
  });
}

function applyProjectFilters() {
  const query = document.getElementById("project-search").value.toLowerCase().trim();

  const filtered = allProjects.filter((project) => {
    const matchesCategory =
        selectedCategory === "All" || project.category === selectedCategory;
    const matchesSearch =
        project.title.toLowerCase().includes(query) ||
        project.description.toLowerCase().includes(query);

    return matchesCategory && matchesSearch;
  });

  renderProjects(filtered);
}

// Set up all UI event listeners
function setupInteractions() {
  // Interactive Feature 2: Search input
  document.getElementById("project-search").addEventListener("input", applyProjectFilters);

  // Interactive Feature 3: Dark / Light Theme Toggle
  const themeBtn = document.getElementById("theme-toggle");
  themeBtn.addEventListener("click", () => {
    document.body.classList.toggle("light-mode");
    const isLight = document.body.classList.contains("light-mode");
    themeBtn.textContent = isLight ? "Dark Mode" : "Light Mode";
  });

  // Interactive Feature 4: Mobile Navigation Toggle
  const menuBtn = document.getElementById("menu-toggle");
  const navLinks = document.getElementById("nav-links");
  menuBtn.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", String(isOpen));
  });

  // Interactive Feature 5: Back to Top Button
  const topBtn = document.getElementById("back-to-top");
  window.addEventListener("scroll", () => {
    topBtn.hidden = window.scrollY < 250;
  });

  topBtn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

setupInteractions();
loadPortfolio();