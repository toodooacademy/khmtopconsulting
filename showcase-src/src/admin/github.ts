const OWNER = "toodooacademy";
const REPO = "app-trailers";
const BRANCH = "main";
export const CONTENT_PATH = "showcase-src/src/content/site.json";

const TOKEN_KEY = "khm-admin-github-token";

export function loadToken() {
  return localStorage.getItem(TOKEN_KEY) ?? "";
}

export function saveToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token.trim());
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}

/** Returns an error message, or null when this identity may administer the site. */
export function admission(login: string, canPush: boolean) {
  if (login !== OWNER) {
    return `Signed in as ${login || "an unknown account"}. Only the ${OWNER} GitHub account can use this admin.`;
  }
  if (!canPush) {
    return `This token cannot push to ${OWNER}/${REPO}.`;
  }
  return null;
}

async function api(token: string, path: string, init: RequestInit = {}) {
  const res = await fetch(`https://api.github.com${path}`, {
    ...init,
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${token}`,
      "X-GitHub-Api-Version": "2022-11-28",
      ...(init.headers ?? {}),
    },
  });
  const text = await res.text();
  const data = text ? JSON.parse(text) : {};
  if (!res.ok) {
    const message = typeof data.message === "string" ? data.message : res.statusText;
    throw new Error(`${res.status} ${message}`);
  }
  return data;
}

export async function signIn(token: string) {
  const user = await api(token, "/user");
  let canPush = false;
  try {
    const repo = await api(token, `/repos/${OWNER}/${REPO}`);
    canPush = Boolean(repo.permissions?.push);
  } catch {
    canPush = false;
  }
  const reason = admission(String(user.login ?? ""), canPush);
  if (reason) throw new Error(reason);
  saveToken(token);
  return { login: String(user.login) };
}

export async function readRemoteContent(token: string) {
  const file = await api(token, `/repos/${OWNER}/${REPO}/contents/${CONTENT_PATH}?ref=${BRANCH}`);
  const json = JSON.parse(decodeURIComponent(escape(atob(String(file.content).replace(/\n/g, "")))));
  return json;
}

export async function listContentCommits(token: string) {
  const commits = await api(token, `/repos/${OWNER}/${REPO}/commits?path=${encodeURIComponent(CONTENT_PATH)}&per_page=12`);
  return (commits as { sha: string; commit: { message: string; author?: { date?: string } } }[]).map((item) => ({
    sha: item.sha,
    message: item.commit.message.split("\n")[0] ?? "",
    date: item.commit.author?.date ?? "",
  }));
}

export async function contentAt(token: string, sha: string) {
  const file = await api(token, `/repos/${OWNER}/${REPO}/contents/${CONTENT_PATH}?ref=${sha}`);
  return JSON.parse(decodeURIComponent(escape(atob(String(file.content).replace(/\n/g, "")))));
}

type Upload = { path: string; base64: string };

export async function publish(token: string, site: unknown, uploads: Upload[], message: string) {
  const ref = await api(token, `/repos/${OWNER}/${REPO}/git/ref/heads/${BRANCH}`);
  const parent = String(ref.object.sha);
  const parentCommit = await api(token, `/repos/${OWNER}/${REPO}/git/commits/${parent}`);
  const files = [
    { path: CONTENT_PATH, base64: btoa(unescape(encodeURIComponent(JSON.stringify(site, null, 2) + "\n"))) },
    ...uploads,
  ];
  const tree = [];
  for (const file of files) {
    const blob = await api(token, `/repos/${OWNER}/${REPO}/git/blobs`, {
      method: "POST",
      body: JSON.stringify({ content: file.base64, encoding: "base64" }),
    });
    tree.push({ path: file.path, mode: "100644", type: "blob", sha: blob.sha });
  }
  const nextTree = await api(token, `/repos/${OWNER}/${REPO}/git/trees`, {
    method: "POST",
    body: JSON.stringify({ base_tree: parentCommit.tree.sha, tree }),
  });
  const commit = await api(token, `/repos/${OWNER}/${REPO}/git/commits`, {
    method: "POST",
    body: JSON.stringify({ message, tree: nextTree.sha, parents: [parent] }),
  });
  await api(token, `/repos/${OWNER}/${REPO}/git/refs/heads/${BRANCH}`, {
    method: "PATCH",
    body: JSON.stringify({ sha: commit.sha }),
  });
  return String(commit.sha);
}

export async function latestWorkflow(token: string) {
  const runs = await api(token, `/repos/${OWNER}/${REPO}/actions/workflows/showcase.yml/runs?per_page=1`);
  const run = runs.workflow_runs?.[0];
  if (!run) return null;
  return { status: String(run.status), conclusion: String(run.conclusion ?? ""), url: String(run.html_url) };
}
