async function loadGitHubProjects() {
  const container = document.getElementById("github-projects");

  if (!container) return;

  try {
    const response = await fetch("./data/projects.json", {
      cache: "no-store"
    });

    if (!response.ok) {
      throw new Error("Projects data not found");
    }

    const data = await response.json();
    const projects = data.projects;

    if (!Array.isArray(projects) || projects.length === 0) {
      throw new Error("No projects found");
    }

    // Add styles for statistics and responsive project cards.
    addGitHubStyles();

    // Calculate statistics.
    const totalRepos = projects.length;
    const totalStars = projects.reduce(
      (sum, project) => sum + (Number(project.stars) || 0), 0
    );
    const totalForks = projects.reduce(
      (sum, project) => sum + (Number(project.forks) || 0), 0
    );

    // Find the most recently updated repository.
    const latestUpdate = projects
      .map(project => project.updated_at)
      .filter(Boolean)
      .sort((a, b) => new Date(b) - new Date(a))[0];

    // Show the three most popular repositories.
    const popularProjects = [...projects]
      .sort((a, b) =>
        (Number(b.stars) || 0) - (Number(a.stars) || 0) ||
        (Number(b.forks) || 0) - (Number(a.forks) || 0)
      )
      .slice(0, 3);

    renderStatistics({
      totalRepos,
      totalStars,
      totalForks,
      generatedAt: data.generated_at,
      latestUpdate,
      popularProjects
    });

    // Render all GitHub project cards.
    const fragment = document.createDocumentFragment();

    projects.forEach(project => {
      const card = document.createElement("article");
      card.className = "project-card";

      const header = document.createElement("div");
      header.className = "project-header";

      const title = document.createElement("h3");
      title.className = "project-title";
      title.textContent = project.name;

      const links = document.createElement("div");
      links.className = "project-links";

      const link = document.createElement("a");
      link.className = "project-link";
      link.href = project.url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.setAttribute("aria-label", "Open " + project.name + " on GitHub");

      const icon = document.createElement("i");
      icon.className = "fab fa-github";

      link.appendChild(icon);
      links.appendChild(link);
      header.append(title, links);

      const description = document.createElement("p");
      description.className = "project-description";
      description.textContent =
        project.description || "Open-source project on GitHub.";

      const tech = document.createElement("div");
      tech.className = "project-tech";

      if (project.language) {
        tech.appendChild(createTag(project.language));
      }

      if (Array.isArray(project.topics)) {
        project.topics.slice(0, 5).forEach(topic => {
          tech.appendChild(createTag(topic));
        });
      }

      const stats = document.createElement("div");
      stats.className = "project-tech";

      stats.appendChild(createTag("★ " + (project.stars || 0) + " Stars"));
      stats.appendChild(createTag("⑂ " + (project.forks || 0) + " Forks"));

      card.append(header, description, tech, stats);
      fragment.appendChild(card);
    });

    container.replaceChildren(fragment);

    // Animate cards when the section is visible.
    const section = document.getElementById("projects");

    if (section && section.classList.contains("visible")) {
      container.querySelectorAll(".project-card").forEach((card, index) => {
        setTimeout(() => card.classList.add("animate"), index * 100);
      });
    }

  } catch (error) {
    console.error("GitHub projects loading error:", error);

    container.textContent =
      "Unable to load GitHub projects. Please try again later.";
  }
}


// Create a technology/statistics tag.
function createTag(value) {
  const tag = document.createElement("span");
  tag.className = "tech-tag";
  tag.textContent = value;
  return tag;
}


// Format a date for display.
function formatDate(value) {
  if (!value) return "Unknown";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Unknown";

  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  }).format(date);
}


// Render GitHub statistics.
function renderStatistics(stats) {
  const projectsContainer = document.getElementById("github-projects");

  if (!projectsContainer) return;

  let section = document.getElementById("github-statistics");

  if (!section) {
    section = document.createElement("div");
    section.id = "github-statistics";
    projectsContainer.parentNode.insertBefore(section, projectsContainer);
  }

  section.replaceChildren();

  const heading = document.createElement("h2");
  heading.className = "github-stats-title";
  heading.textContent = "📊 GitHub Statistics";

  const subtitle = document.createElement("p");
  subtitle.className = "github-stats-subtitle";
  subtitle.textContent = "Live statistics from my public repositories";

  const grid = document.createElement("div");
  grid.className = "github-stats-grid";

  const metrics = [
    {
      icon: "fas fa-folder-open",
      value: stats.totalRepos,
      label: "Repositories"
    },
    {
      icon: "fas fa-star",
      value: stats.totalStars,
      label: "Total Stars"
    },
    {
      icon: "fas fa-code-branch",
      value: stats.totalForks,
      label: "Total Forks"
    },
    {
      icon: "fas fa-sync-alt",
      value: formatDate(stats.generatedAt),
      label: "Last Sync"
    }
  ];

  metrics.forEach(metric => {
    const card = document.createElement("div");
    card.className = "github-stat-card";

    const icon = document.createElement("i");
    icon.className = metric.icon;

    const value = document.createElement("div");
    value.className = "github-stat-value";
    value.textContent = metric.value;

    const label = document.createElement("div");
    label.className = "github-stat-label";
    label.textContent = metric.label;

    card.append(icon, value, label);
    grid.appendChild(card);
  });

  const popularHeading = document.createElement("h3");
  popularHeading.className = "github-popular-title";
  popularHeading.textContent = "🏆 Most Popular Projects";

  const popularGrid = document.createElement("div");
  popularGrid.className = "github-popular-grid";

  stats.popularProjects.forEach((project, index) => {
    const card = document.createElement("a");
    card.className = "github-popular-card";
    card.href = project.url;
    card.target = "_blank";
    card.rel = "noopener noreferrer";

    const rank = document.createElement("span");
    rank.className = "github-popular-rank";
    rank.textContent = "#" + (index + 1);

    const name = document.createElement("strong");
    name.className = "github-popular-name";
    name.textContent = project.name;

    const details = document.createElement("span");
    details.className = "github-popular-details";
    details.textContent =
      "★ " + (project.stars || 0) +
      " Stars  ·  Forks: " + (project.forks || 0);

    card.append(rank, name, details);
    popularGrid.appendChild(card);
  });

  const updateInfo = document.createElement("p");
  updateInfo.className = "github-update-info";
  updateInfo.textContent =
    "Latest repository update: " + formatDate(stats.latestUpdate);

  section.append(
    heading,
    subtitle,
    grid,
    popularHeading,
    popularGrid,
    updateInfo
  );
}


// Responsive layout and visual styles.
function addGitHubStyles() {
  if (document.getElementById("github-custom-styles")) return;

  const style = document.createElement("style");
  style.id = "github-custom-styles";

  style.textContent = `
    /* Project cards: prevent excessive stretching on desktop. */
    .projects-container {
      grid-template-columns: repeat(
        auto-fit,
        minmax(min(100%, 320px), 360px)
      );
      justify-content: center;
      gap: 24px;
    }

    .project-card {
      width: 100%;
      max-width: 360px;
      min-width: 0;
    }

    /* GitHub statistics section. */
    #github-statistics {
      max-width: 1120px;
      margin: 45px auto 55px;
      text-align: center;
    }

    .github-stats-title {
      font-size: 2rem;
      margin-bottom: 10px;
      font-weight: 700;
    }

    .github-stats-subtitle {
      color: var(--text-secondary);
      margin-bottom: 30px;
    }

    .github-stats-grid {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 18px;
    }

    .github-stat-card {
      background: var(--dark-card);
      border: 1px solid var(--dark-border);
      border-radius: 12px;
      padding: 24px 14px;
      position: relative;
      overflow: hidden;
      transition: transform .3s, border-color .3s;
    }

    .github-stat-card:before {
      content: "";
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 3px;
      background: linear-gradient(
        90deg,
        var(--primary-color),
        var(--primary-light)
      );
    }

    .github-stat-card:hover {
      transform: translateY(-5px);
      border-color: var(--primary-color);
    }

    .github-stat-card > i {
      color: var(--primary-light);
      font-size: 1.5rem;
      margin-bottom: 12px;
    }

    .github-stat-value {
      color: var(--text-primary);
      font-size: 1.65rem;
      font-weight: 700;
      overflow-wrap: anywhere;
    }

    .github-stat-label {
      color: var(--text-secondary);
      font-size: .9rem;
      margin-top: 5px;
    }

    .github-popular-title {
      font-size: 1.5rem;
      margin: 40px 0 20px;
    }

    .github-popular-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 18px;
      text-align: left;
    }

    .github-popular-card {
      display: flex;
      flex-direction: column;
      gap: 9px;
      padding: 22px;
      background: var(--dark-card);
      border: 1px solid var(--dark-border);
      border-radius: 12px;
      text-decoration: none;
      min-width: 0;
      transition: transform .3s, border-color .3s;
    }

    .github-popular-card:hover {
      transform: translateY(-4px);
      border-color: var(--primary-color);
    }

    .github-popular-rank {
      color: var(--primary-light);
      font-weight: 700;
      font-size: .85rem;
    }

    .github-popular-name {
      color: var(--text-primary);
      font-size: 1.05rem;
      overflow-wrap: anywhere;
    }

    .github-popular-details {
      color: var(--text-secondary);
      font-size: .85rem;
    }

    .github-update-info {
      color: var(--text-secondary);
      font-size: .85rem;
      margin-top: 22px;
    }

    @media (max-width: 900px) {
      .github-stats-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }

      .github-popular-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }

    @media (max-width: 600px) {
      .projects-container {
        grid-template-columns: minmax(0, 1fr);
      }

      .project-card {
        max-width: 100%;
      }

      #github-statistics {
        margin: 35px auto 40px;
      }

      .github-stats-grid {
        gap: 12px;
      }

      .github-stat-card {
        padding: 20px 10px;
      }

      .github-stat-value {
        font-size: 1.35rem;
      }

      .github-stat-label {
        font-size: .8rem;
      }

      .github-popular-grid {
        grid-template-columns: minmax(0, 1fr);
      }

      .github-stats-title {
        font-size: 1.7rem;
      }
    }
  `;

  document.head.appendChild(style);
}


// Start loading.
loadGitHubProjects();
