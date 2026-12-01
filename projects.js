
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

      stats.appendChild(createTag("★ " + project.stars));
      stats.appendChild(createTag("⑂ " + project.forks));

      card.append(header, description, tech, stats);

      fragment.appendChild(card);
    });

    container.replaceChildren(fragment);

    // Animate cards if the projects section is already visible.
    const section = document.getElementById("projects");

    if (section && section.classList.contains("visible")) {
      container.querySelectorAll(".project-card").forEach((card, index) => {
        setTimeout(() => card.classList.add("animate"), index * 120);
      });
    }

  } catch (error) {
    console.error("GitHub projects loading error:", error);

    container.textContent =
      "Unable to load GitHub projects. Please try again later.";
  }
}

function createTag(value) {
  const tag = document.createElement("span");
  tag.className = "tech-tag";
  tag.textContent = value;
  return tag;
}

loadGitHubProjects();
