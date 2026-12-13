import { NextResponse } from "next/server";

const GITHUB_REPO_REGEX =
  /^https?:\/\/(?:www\.)?github\.com\/([a-zA-Z0-9_.-]+)\/([a-zA-Z0-9_.-]+?)(?:\.git|\/.*)?$/;

const PRIORITY_FILES = new Set([
  "package.json",
  "requirements.txt",
  "pyproject.toml",
  "pom.xml",
  "cargo.toml",
  "go.mod",
]);

const CODE_FILE_EXTENSIONS = /\.(py|cpp|cc|c|java|ts|tsx|js|jsx|sql)$/i;

function githubHeaders(accept = "application/vnd.github+json"): HeadersInit {
  const headers: Record<string, string> = {
    Accept: accept,
    "User-Agent": "LabCraft-Nirma-Studio",
  };
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }
  return headers;
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { githubUrl?: string };
    const url = body.githubUrl?.trim() ?? "";
    const match = url.match(GITHUB_REPO_REGEX);

    if (!match) {
      return NextResponse.json(
        { error: "Enter a valid public GitHub repository URL (e.g. https://github.com/user/repo)." },
        { status: 400 }
      );
    }

    const owner = match[1];
    const repo = match[2];

    const repoRes = await fetch(`https://api.github.com/repos/${owner}/${repo}`, {
      headers: githubHeaders(),
      cache: "no-store",
    });

    if (repoRes.status === 404) {
      return NextResponse.json(
        { error: "Repository not found or is private. Make sure the GitHub repo is public." },
        { status: 404 }
      );
    }
    if (repoRes.status === 403 || repoRes.status === 429) {
      return NextResponse.json(
        { error: "GitHub API rate limit reached. Try pasting your README or code files directly." },
        { status: 429 }
      );
    }
    if (!repoRes.ok) {
      return NextResponse.json(
        { error: "Could not read repository metadata from GitHub." },
        { status: 502 }
      );
    }

    const repoData = (await repoRes.json()) as {
      full_name: string;
      description?: string;
      language?: string;
      default_branch: string;
      topics?: string[];
    };

    // Fetch README
    let readmeText = "";
    try {
      const readmeRes = await fetch(
        `https://api.github.com/repos/${owner}/${repo}/readme`,
        { headers: githubHeaders("application/vnd.github.raw+json"), cache: "no-store" }
      );
      if (readmeRes.ok) {
        readmeText = (await readmeRes.text()).slice(0, 6000);
      }
    } catch {
      // Optional README
    }

    // Fetch repository tree
    let treePaths: string[] = [];
    try {
      const treeRes = await fetch(
        `https://api.github.com/repos/${owner}/${repo}/git/trees/${encodeURIComponent(
          repoData.default_branch
        )}?recursive=1`,
        { headers: githubHeaders(), cache: "no-store" }
      );
      if (treeRes.ok) {
        const treeData = (await treeRes.json()) as {
          tree?: Array<{ path: string; type: string; size?: number }>;
        };
        treePaths = (treeData.tree ?? [])
          .filter((item) => item.type === "blob" && !item.path.includes("node_modules/"))
          .map((item) => item.path)
          .slice(0, 120);
      }
    } catch {
      // Optional tree
    }

    // Pick manifest + up to 5 representative source files for deep academic analysis
    const manifests = treePaths.filter((p) =>
      PRIORITY_FILES.has(p.split("/").pop()?.toLowerCase() ?? "")
    );
    const sampleCodeFiles = treePaths
      .filter(
        (p) =>
          CODE_FILE_EXTENSIONS.test(p) &&
          !p.endsWith(".min.js") &&
          !p.includes("test")
      )
      .slice(0, 5);

    const filesToRead = [...manifests.slice(0, 2), ...sampleCodeFiles].slice(0, 7);
    const fileSnippets: string[] = [];

    for (const filePath of filesToRead) {
      try {
        const rawUrl = `https://raw.githubusercontent.com/${owner}/${repo}/${encodeURIComponent(
          repoData.default_branch
        )}/${filePath}`;
        const fileRes = await fetch(rawUrl, { cache: "no-store" });
        if (fileRes.ok) {
          const content = (await fileRes.text()).slice(0, 2800);
          fileSnippets.push(`--- ${filePath} ---\n${content}`);
        }
      } catch {
        // Skip unreadable file
      }
    }

    const summaryParts = [
      `Repository: ${repoData.full_name}`,
      `Description: ${repoData.description || "None provided"}`,
      `Primary Language: ${repoData.language || "Mixed"}`,
      repoData.topics?.length ? `Topics: ${repoData.topics.join(", ")}` : "",
      treePaths.length
        ? `File Structure (${treePaths.length} files shown):\n${treePaths.slice(0, 85).join("\n")}`
        : "",
      readmeText ? `README.md:\n${readmeText}` : "",
      fileSnippets.length ? `Key Files:\n${fileSnippets.join("\n\n")}` : "",
    ].filter(Boolean);

    return NextResponse.json({
      repoFullName: repoData.full_name,
      description: repoData.description || "",
      primaryLanguage: repoData.language || "Mixed",
      fileCount: treePaths.length,
      summaryText: summaryParts.join("\n\n").slice(0, 24000),
    });
  } catch {
    return NextResponse.json(
      { error: "Unexpected error while fetching GitHub repository." },
      { status: 500 }
    );
  }
}
