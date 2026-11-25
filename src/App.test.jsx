import { render, screen } from '@testing-library/react';
import React from 'react';
import App from './App';
import MockThemeProvider from './__mocks__/MockThemeProvider';
import { api, endpoints } from './api';

jest.mock('./pages/HomePage', () => () => <div data-testid="home-page" />);
jest.mock('./utilities/authUtilities', () => ({
  ...jest.requireActual('./utilities/authUtilities'),
  isAuthenticated: () => true
}));

afterEach(() => {
  jest.restoreAllMocks();
});

it('renders the app component', () => {
  jest.spyOn(api, 'get').mockReturnValue(new Promise(() => {}));
  render(
    <MockThemeProvider>
      <App />
    </MockThemeProvider>
  );
  expect(screen.getByTestId('app-container')).toBeInTheDocument();
});

it('waits for management configuration on a cached-login reload', async () => {
  let finish;
  jest.spyOn(api, 'get').mockReturnValue(
    new Promise((resolve) => {
      finish = resolve;
    })
  );
  render(
    <MockThemeProvider>
      <App />
    </MockThemeProvider>
  );
  expect(screen.queryByTestId('home-page')).not.toBeInTheDocument();
  expect(api.get).toHaveBeenCalledWith(expect.stringContaining(endpoints.authConfig));
  finish({ data: { registryHost: 'registry.example.com:5000', platformAuth: true } });
  expect(await screen.findByTestId('home-page')).toBeInTheDocument();
});

it('still renders standalone pages when management is unavailable', async () => {
  jest.spyOn(api, 'get').mockRejectedValue(new Error('management unavailable'));
  render(
    <MockThemeProvider>
      <App />
    </MockThemeProvider>
  );
  expect(await screen.findByTestId('home-page')).toBeInTheDocument();
});
