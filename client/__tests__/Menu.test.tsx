import React from 'react';
import { screen, fireEvent, waitFor } from '@testing-library/react';
import { renderWithProviders } from './test-utils';
import { Menu } from '../src/components/menu/Menu';

const originalFetch = global.fetch;

afterEach(() => {
  global.fetch = originalFetch;
});

describe('Menu', () => {
  test('renders all menu items', () => {
    renderWithProviders(<Menu />, { useRouter: true });

    expect(screen.getByText('Свежее')).toBeInTheDocument();
    expect(screen.getByText('Все')).toBeInTheDocument();
    expect(screen.getByText('Прочитанное')).toBeInTheDocument();
    expect(screen.getByText('Избранное')).toBeInTheDocument();
  });

  test('marks the current route item as selected', () => {
    const { container } = renderWithProviders(<Menu />, {
      useRouter: true,
      route: '/all',
    });

    const selected = container.querySelector('.menu-button__label_selected');
    expect(selected).toHaveTextContent('Все');
  });

  test('navigates on item click', () => {
    const { container } = renderWithProviders(<Menu />, { useRouter: true });

    fireEvent.click(screen.getByText('Избранное'));

    const selected = container.querySelector('.menu-button__label_selected');
    expect(selected).toHaveTextContent('Избранное');
  });

  test('passes the retention window when refreshing', async () => {
    const fetchMock = jest.fn().mockResolvedValue({
      json: () => Promise.resolve([]),
    });

    global.fetch = fetchMock as unknown as typeof fetch;

    const { container } = renderWithProviders(<Menu />, {
      useRouter: true,
      preloadedState: { keepDays: 7 },
    });

    const reload = container.querySelector('.reload-button__icon');

    expect(reload).not.toBeNull();

    fireEvent.click(reload as Element);

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        expect.stringContaining('feeds/update?days=7')
      );
    });

    // After the sync the list is reloaded from the API, not taken from the
    // `/feeds/update` payload.
    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        expect.stringContaining('entries/unviewed')
      );
    });
  });
});
