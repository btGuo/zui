// Modified for btGuo/zui: API requests follow the UI's reverse proxy prefix.
import { basePath } from './basePath';

const hostConfig = {
  auto: true,
  default: 'http://localhost:5000'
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
    return window.location.host;
  }
  // remove http protocol
  return hostConfig.default.replace(/^https?:\/\//, '');
};

export { host, hostRoot };
