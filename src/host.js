// Modified for btGuo/zui: API requests follow the UI's reverse proxy prefix.
import { basePath } from './basePath';

const hostConfig = {
  auto: true,
  default: 'http://localhost:5000'
};

// A trusted proxy can advertise the registry origin separately from its UI.
// Keep this public hostname in page memory; API requests still use the UI host.
let registryHost = null;
let platformAuth = false;
const setPlatformAuth = (value) => {
  platformAuth = value === true;
};
const isPlatformAuth = () => platformAuth;

const setRegistryHost = (value) => {
  registryHost = null;
  if (typeof value !== 'string' || !/^(?:[a-z0-9.-]+|\[[0-9a-f:]+\])(?::[0-9]+)?$/i.test(value)) return;
  try {
    const url = new URL(`https://${value}`);
    if (!url.username && !url.password && url.pathname === '/' && !url.search && !url.hash) {
      registryHost = value;
    }
  } catch {
    // Fall back to the page's host for standalone registries.
  }
};

const host = (manualHost = null) => {
  if (hostConfig.auto) {
    return window.location.origin + basePath();
  } else if (manualHost) {
    return manualHost;
  }
  return hostConfig.default;
};

const hostRoot = () => {
  if (hostConfig.auto) {
    return registryHost || window.location.host;
  }
  // remove http protocol
  return hostConfig.default.replace(/^https?:\/\//, '');
};

export { host, hostRoot, setRegistryHost, setPlatformAuth, isPlatformAuth };
