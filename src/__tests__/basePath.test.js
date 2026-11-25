import { basePath, uiPath } from '../basePath';
import { host, hostRoot } from '../host';
import { api, endpoints } from '../api';
import { logoutUser } from '../utilities/authUtilities';
import { dockerPull } from '../utilities/pullStrings';

describe('URL prefix', () => {
  let base;

  beforeEach(() => {
    base = document.createElement('base');
    document.head.appendChild(base);
    localStorage.setItem('authConfig', '{}');
  });

  afterEach(() => {
    base.remove();
    localStorage.clear();
  });

  it.each(['/', '/zot/', '/tools/registry/'])('uses %s for UI and API URLs', (prefix) => {
    base.setAttribute('href', prefix);
    const path = prefix.replace(/\/$/, '');
    expect(basePath()).toBe(path);
    expect(uiPath('/login')).toBe(`${path}/login`);
    expect(host() + endpoints.authConfig).toBe(`${window.location.origin}${path}/v2/_zot/ext/mgmt`);
    expect(host() + endpoints.logout).toBe(`${window.location.origin}${path}/zot/auth/logout`);
    expect(api.getRequestCfg().withCredentials).toBe(false);
    expect(hostRoot()).toBe(window.location.host);
    expect(dockerPull('repo:tag')).toBe(`docker pull ${window.location.host}/repo:tag`);
  });

  it('defaults to the root when the HTML has no base element', () => {
    base.remove();
    expect(basePath()).toBe('');
    expect(uiPath('/home')).toBe('/home');
    expect(host()).toBe(window.location.origin);
  });

  it('keeps OIDC callbacks under the prefix', () => {
    base.setAttribute('href', '/tools/registry/');
    expect(new URL('home', document.baseURI).href).toBe(`${window.location.origin}/tools/registry/home`);
  });

  it('does not retry a prefixed logout that returned 401', async () => {
    base.setAttribute('href', '/zot/');
    const post = jest.spyOn(api, 'post').mockResolvedValue({ data: {} });
    const error = { config: { url: host() + endpoints.logout }, response: { status: 401 } };
    await expect(api.getAxiosInstance().interceptors.response.handlers[0].rejected(error)).rejects.toBe(error);
    expect(post).not.toHaveBeenCalled();
  });

  it('returns to the prefixed login page after logout', async () => {
    base.setAttribute('href', '/zot/');
    const replace = jest.fn();
    const previous = window.location;
    Object.defineProperty(window, 'location', {
      configurable: true,
      value: { origin: previous.origin, host: previous.host, pathname: '/zot/home', replace }
    });
    jest.spyOn(api, 'post').mockResolvedValue({ data: {} });
    try {
      await logoutUser();
      expect(replace).toHaveBeenCalledWith('/zot/login');
    } finally {
      Object.defineProperty(window, 'location', { configurable: true, value: previous });
    }
  });
});
