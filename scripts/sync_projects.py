
import json
import os
import sys
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

OWNER = "LeadRider"
EXCLUDED_REPOSITORIES = {
    "LeadRider.github.io",
}
OUTPUT = Path("data/projects.json")


def github_request(url):
    headers = {
        "Accept": "application/vnd.github+json",
        "User-Agent": "LeadRider-Portfolio-Sync",
        "X-GitHub-Api-Version": "2022-11-28",
    }

    token = os.getenv("GITHUB_TOKEN")
    if token:
        headers["Authorization"] = f"Bearer {token}"

    request = urllib.request.Request(url, headers=headers)

    with urllib.request.urlopen(request, timeout=30) as response:
        if response.status != 200:
            raise RuntimeError(f"GitHub API error: {response.status}")

        return json.loads(response.read().decode("utf-8"))


def fetch_repositories():
    repositories = []
    page = 1

    while True:
        url = (
            f"https://api.github.com/users/"
            f"{urllib.parse.quote(OWNER)}/repos"
            f"?type=owner&sort=updated&per_page=100&page={page}"
        )

        batch = github_request(url)

        if not isinstance(batch, list):
            raise ValueError("Unexpected GitHub API response")

        repositories.extend(batch)

        if len(batch) < 100:
            break

        page += 1

    return repositories


def normalize_repository(repo):
    return {
        "name": repo["name"],
        "description": repo.get("description") or "",
        "url": repo["html_url"],
        "language": repo.get("language"),
        "stars": repo.get("stargazers_count", 0),
        "forks": repo.get("forks_count", 0),
        "open_issues": repo.get("open_issues_count", 0),
        "topics": repo.get("topics", []),
        "updated_at": repo["updated_at"],
        "default_branch": repo.get("default_branch"),
    }


def main():
    try:
        raw_repositories = fetch_repositories()

        projects = [
            normalize_repository(repo)
            for repo in raw_repositories
            if not repo.get("private", True)
            and not repo.get("fork", False)
            and not repo.get("archived", False)
            and repo["name"] not in EXCLUDED_REPOSITORIES
        ]

        projects.sort(
            key=lambda project: project["stars"],
            reverse=True,
        )

        result = {
            "owner": OWNER,
            "generated_at": datetime.now(timezone.utc).isoformat(),
            "total": len(projects),
            "projects": projects,
        }

        OUTPUT.parent.mkdir(parents=True, exist_ok=True)

        temporary_file = OUTPUT.with_suffix(".tmp")
        temporary_file.write_text(
            json.dumps(result, ensure_ascii=False, indent=2) + "\n",
            encoding="utf-8",
        )
        temporary_file.replace(OUTPUT)

        print(f"Successfully synchronized {len(projects)} repositories.")

    except (
        urllib.error.URLError,
        urllib.error.HTTPError,
        TimeoutError,
        ValueError,
        RuntimeError,
        KeyError,
    ) as error:
        print(f"Synchronization failed: {error}", file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    main()
