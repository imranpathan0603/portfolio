import { cacheStore } from "@/lib/cache/cache-store";

export interface GitHubRateInfo {
  remaining: number | null;
  limit: number | null;
}

export class GitHubApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly isRateLimit: boolean = false
  ) {
    super(message);
    this.name = "GitHubApiError";
  }
}

export class GitHubClient {
  private readonly baseUrl = "https://api.github.com";
  private lastRateInfo: GitHubRateInfo = { remaining: null, limit: null };

  constructor(
    private readonly token?: string,
    private readonly ttlSeconds: number = 300
  ) {}

  getRateInfo(): GitHubRateInfo {
    return this.lastRateInfo;
  }

  private buildHeaders(etag?: string, accept = "application/vnd.github+json"): HeadersInit {
    const headers: Record<string, string> = {
      Accept: accept,
      "User-Agent": "imran-retro-portfolio-cms/1.0",
      "X-GitHub-Api-Version": "2022-11-28",
    };
    if (this.token) {
      headers.Authorization = `Bearer ${this.token}`;
    }
    if (etag) {
      headers["If-None-Match"] = etag;
    }
    return headers;
  }

  private captureRateHeaders(res: Response): void {
    const rem = res.headers.get("x-ratelimit-remaining");
    const lim = res.headers.get("x-ratelimit-limit");
    if (rem !== null && lim !== null) {
      this.lastRateInfo = {
        remaining: Number(rem),
        limit: Number(lim),
      };
    }
  }

  async fetchJson<T>(endpoint: string, options?: { ttlSeconds?: number }): Promise<T> {
    const url = endpoint.startsWith("http") ? endpoint : `${this.baseUrl}${endpoint}`;
    const cacheKey = `gh:json:${url}`;
    const ttl = options?.ttlSeconds ?? this.ttlSeconds;
    const cached = cacheStore.get<T>(cacheKey);

    if (cached?.isFresh) {
      return cached.value;
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);

    try {
      const res = await fetch(url, {
        headers: this.buildHeaders(cached?.etag),
        signal: controller.signal,
        cache: "no-store",
      });
      this.captureRateHeaders(res);

      if (res.status === 304 && cached) {
        cacheStore.set(cacheKey, cached.value, ttl, cached.etag);
        return cached.value;
      }

      if (!res.ok) {
        const isRateLimit =
          res.status === 429 ||
          (res.status === 403 && res.headers.get("x-ratelimit-remaining") === "0");
        if (cached) {
          return cached.value;
        }
        throw new GitHubApiError(
          `GitHub API error ${res.status} on ${endpoint}`,
          res.status,
          isRateLimit
        );
      }

      const data = (await res.json()) as T;
      const etag = res.headers.get("etag") ?? undefined;
      cacheStore.set(cacheKey, data, ttl, etag);
      return data;
    } catch (err) {
      if (cached) {
        return cached.value;
      }
      if (err instanceof GitHubApiError) {
        throw err;
      }
      throw new GitHubApiError(
        err instanceof Error ? err.message : "Network error calling GitHub API",
        503,
        false
      );
    } finally {
      clearTimeout(timer);
    }
  }

  async fetchRawText(url: string, options?: { ttlSeconds?: number }): Promise<string | null> {
    const cacheKey = `gh:raw:${url}`;
    const ttl = options?.ttlSeconds ?? this.ttlSeconds;
    const cached = cacheStore.get<string | null>(cacheKey);

    if (cached?.isFresh) {
      return cached.value;
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);

    try {
      const headers: Record<string, string> = {
        "User-Agent": "imran-retro-portfolio-cms/1.0",
      };
      if (this.token) {
        headers.Authorization = `Bearer ${this.token}`;
      }
      if (cached?.etag) {
        headers["If-None-Match"] = cached.etag;
      }

      const res = await fetch(url, {
        headers,
        signal: controller.signal,
        cache: "no-store",
      });

      if (res.status === 304 && cached) {
        cacheStore.set(cacheKey, cached.value, ttl, cached.etag);
        return cached.value;
      }

      if (res.status === 404) {
        cacheStore.set(cacheKey, null, ttl);
        return null;
      }

      if (!res.ok) {
        if (cached) return cached.value;
        return null;
      }

      const text = await res.text();
      const etag = res.headers.get("etag") ?? undefined;
      cacheStore.set(cacheKey, text, ttl, etag);
      return text;
    } catch {
      if (cached) return cached.value;
      return null;
    } finally {
      clearTimeout(timer);
    }
  }
}
