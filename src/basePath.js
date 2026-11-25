// Modified for btGuo/zui: use the build's HTML base for subpath deployments.
const basePath = () => {
  const base = document.querySelector('base[href]');
  return base ? new URL(base.getAttribute('href'), window.location.origin).pathname.replace(/\/$/, '') : '';
};

const uiPath = (path) => `${basePath()}${path}`;

export { basePath, uiPath };
