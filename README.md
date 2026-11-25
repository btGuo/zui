# zot UI  [![build-test](https://github.com/project-zot/zui/actions/workflows/build-test.yml/badge.svg?branch=main)](https://github.com/project-zot/zui/actions/workflows/build-test.yml) [![codecov.io](http://codecov.io/github/project-zot/zui/coverage.svg?branch=main)](http://codecov.io/github/project-zot/zui?branch=main) [![CodeQL](https://github.com/project-zot/zui/workflows/CodeQL/badge.svg)](https://github.com/project-zot/zui/actions?query=workflow%3ACodeQL) [![FOSSA Status](https://app.fossa.com/api/projects/git%2Bgithub.com%2Fproject-zot%2Fzui.svg?type=shield)](https://app.fossa.com/projects/git%2Bgithub.com%2Fproject-zot%2Fzui?ref=badge_shield)

A graphical user interface to interact with a [zot](https://github.com/project-zot/zot) server instance.

Built with [React JS](https://reactjs.org/) and [Material UI](https://mui.com/).



## TL;DR

To start this app, run
### `npm install`
### `npm start`

If `zui` is ran separately from the `zot` back-end, the manual host configuration must be changed in the `./src/host.js` file 
```js
const hostConfig = {
  auto:false, 
  default:'http://localhost:5000' // replace with zot host
}
```
The  app will open in your default browser.
If not, you can manually open [http://localhost:3000](http://localhost:3000).



## Reverse proxy prefix

This fork supports an optional build-time URL prefix. Root deployment remains
the default:

```bash
npm ci
ZUI_BASE_PATH=/zot/ npm run build
```

`ZUI_BASE_PATH` accepts an absolute path such as `/`, `/zot/`, or
`/tools/registry/`. A trailing slash is added automatically. The prefix applies
to static assets, page routing, API requests, and login/logout redirects.

When embedding this build in zot, copy `build/` to zot's
`pkg/extensions/build/` before compiling with the UI extensions. The reverse
proxy must forward **all** requests below `/zot/` to zot and strip `/zot`:
`/zot/home` becomes `/home`, `/zot/v2/` becomes `/v2/`, and
`/zot/zot/auth/login` becomes `/zot/auth/login`. Forward query strings and
request bodies unchanged; adjust upstream cookie paths and redirects to the
public prefix if authentication is enabled.

A prefixed build is intended to be accessed through that proxy. To access the
UI directly on zot's port without a prefix, build with `ZUI_BASE_PATH=/`.
Image pull commands intentionally keep the registry host without the UI prefix;
container clients must use the registry's actual Distribution endpoint.

If the UI is hosted on a different origin from the Distribution endpoint,
the proxy may add a public `registryHost` field to the management response
(`/v2/_zot/ext/mgmt`), for example `"registryHost": "registry.example.com:5000"`.
Pull commands use this hostname while browser API requests keep the UI origin
and prefix. The value is validated and kept only in page memory. The UI reads
management configuration before rendering pages, including cached-login reloads
and direct image links.

A proxy that validates its parent application's session on every request may
also return `"platformAuth": true` with `"http": {"auth": {}}`. This skips the
separate zot login form while retaining the account menu and logout action.
The proxy must handle `/zot/auth/logout` and revoke the parent session itself.

These frontend settings do not automatically grant access to a parent
application's session; session validation remains the proxy's responsibility.
The image detail query is compatible with zot v2.1.15: artifact types are read
from manifests, since that version does not expose `ImageSummary.ArtifactType`.

To embed the frontend in a local checkout of zot v2.1.15:

```bash
# In this repository:
npm ci
ZUI_BASE_PATH=/zot/ npm run build

# In the zot v2.1.15 source directory, substitute the absolute ZUI build path:
GOTOOLCHAIN=go1.25.7 make binary OS=linux ARCH=amd64 \
  ZUI_BUILD_PATH=/absolute/path/to/zui/build \
  RELEASE_TAG=v2.1.15-zui-prefix.3
```

The default zot build includes UI, search, mgmt, and userprefs along with its
other extensions. Enable `extensions.ui.enable` and `extensions.search.enable`
in zot's configuration; mgmt is automatically served by this version.
Do not add `search.cve` unless a vulnerability scanner and its databases are
explicitly needed.

## Available Scripts

In the project directory, run:

### `npm install`

Do this first. Installs all dependencies needed by the app.


### `npm start`

Runs the app in the development mode. It should open your app in your default browser.
If not, you can manually open [http://localhost:3000](http://localhost:3000) to view it in your browser.

The page will reload when you make changes.\
You may also see any lint errors in the console.


### `npm run build`

Builds the app for production to the `build` folder.\
It correctly bundles React in production mode and optimizes the build for the best performance.

The build is minified and the filenames include the hashes.\
The app is ready to be deployed!

See this section about [deployment](https://facebook.github.io/create-react-app/docs/deployment) for more information.


## Learn More

This project was bootstrapped with [Create React App](https://github.com/facebook/create-react-app), and built with [React JS](https://reactjs.org/) and [Material UI](https://mui.com/).

To learn React, check out the [React documentation](https://reactjs.org/).

To learn Material UI, check out the [Material UI Library](https://mui.com/).


## License
[![FOSSA Status](https://app.fossa.com/api/projects/git%2Bgithub.com%2Fproject-zot%2Fzui.svg?type=large)](https://app.fossa.com/projects/git%2Bgithub.com%2Fproject-zot%2Fzui?ref=badge_large)
