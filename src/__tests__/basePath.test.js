import { basePath, uiPath } from '../basePath';
import { host, hostRoot, setRegistryHost, setPlatformAuth, isPlatformAuth } from '../host';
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
    setRegistryHost(null);
    setPlatformAuth(false);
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

  it('uses an advertised registry host only for pull commands', () => {
    base.setAttribute('href', '/zot/');
    const response = {
      config: { url: host() + endpoints.authConfig },
      data: { registryHost: 'registry.example.com:5000' }
    };
    api.getAxiosInstance().interceptors.response.handlers[0].fulfilled(response);
    expect(hostRoot()).toBe('registry.example.com:5000');
    expect(dockerPull('repo:tag')).toBe('docker pull registry.example.com:5000/repo:tag');
    expect(host()).toBe(`${window.location.origin}/zot`);
  });

  it('shows platform account controls only when advertised by management', () => {
    const interceptor = api.getAxiosInstance().interceptors.response.handlers[0].fulfilled;
    interceptor({ config: { url: host() + endpoints.authConfig }, data: { platformAuth: true } });
    expect(isPlatformAuth()).toBe(true);
    interceptor({ config: { url: host() + endpoints.authConfig }, data: {} });
    expect(isPlatformAuth()).toBe(false);
    setPlatformAuth('true');
    expect(isPlatformAuth()).toBe(false);
  });

  it.each(['https://registry.test', 'user:secret@registry.test', 'registry.test/zot', 'registry.test?x=1'])(
    'ignores invalid registry host %s',
    (value) => {
      setRegistryHost(value);
      expect(hostRoot()).toBe(window.location.host);
    }
  );

  it.each(['registry.test:443', '[::1]:5000'])('keeps the advertised registry authority %s', (value) => {
    setRegistryHost(value);
    expect(hostRoot()).toBe(value);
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
