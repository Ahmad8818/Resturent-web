export interface BrowserSession {
  account: string | null;
  selection: string;
  token: string | null;
}

export interface SessionRequest {
  browserSession?: BrowserSession;
  sessionRetried?: boolean;
  url?: string;
}

export interface RefreshedSession {
  accessToken: string;
  user: { _id: string };
}

export function createSessionGuard(selection: () => string, renew: (account: string) => Promise<RefreshedSession>,
  onFailure: (error: unknown) => void) {
  const pending = new Map<string, Promise<string>>();
  let rotation: { previous: string; current: string } | undefined;

  function capture(): BrowserSession {
    let account: string | null = null;
    try {
      const stored = JSON.parse(localStorage.getItem('currentUser') ?? 'null');
      if (typeof stored?._id === 'string') account = stored._id;
    } catch {
      // A malformed stored profile cannot authorize a session refresh.
    }
    return { account, selection: selection(), token: localStorage.getItem('accessToken') };
  }

  function check(previous: BrowserSession) {
    const current = capture();
    const renewed = previous.token === rotation?.previous && current.token === rotation?.current;
    if (current.account !== previous.account || current.selection !== previous.selection ||
        (current.token !== previous.token && !renewed)) throw new Error('Request context changed.');
    return current;
  }

  async function refresh(previous: BrowserSession) {
    const current = check(previous);
    const { account, token } = current;
    if (!account || !token) throw new Error('Sign in to renew this session.');
    if (previous.token !== token) return token;
    let renewal = pending.get(token);
    if (!renewal) {
      renewal = renew(account).then(result => {
        const now = capture();
        if (now.account !== account || now.token !== token || result.user?._id !== account ||
            !result.accessToken) throw new Error('Session changed during refresh.');
        rotation = { previous: token, current: result.accessToken };
        localStorage.setItem('accessToken', result.accessToken);
        return result.accessToken;
      }).catch((error: unknown) => {
        const now = capture();
        if (now.account === account && now.token === token && now.selection === previous.selection) onFailure(error);
        throw error;
      }).finally(() => pending.delete(token));
      pending.set(token, renewal);
    }
    const accessToken = await renewal;
    check(previous);
    return accessToken;
  }

  function prepare(request: SessionRequest) {
    if (request.browserSession) check(request.browserSession);
    request.browserSession = capture();
    return request.browserSession.token;
  }

  async function retry<T>(request: SessionRequest | undefined, status: number | undefined, error: unknown, send: () => Promise<T>) {
    const previous = request?.browserSession;
    if (!request || !previous?.account || !previous.token || status !== 401 || request.sessionRetried ||
        /\/auth\/(?:login|google|register|refresh-token|verify-email|resend-verification|reset-password|forgot-password)$/.test(request.url ?? '')) {
      throw error;
    }
    request.sessionRetried = true;
    await refresh(previous);
    return send();
  }

  return { capture, check, prepare, refresh, retry };
}
