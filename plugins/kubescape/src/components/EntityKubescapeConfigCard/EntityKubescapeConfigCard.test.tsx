import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderInTestApp } from '@backstage/frontend-test-utils';
import { discoveryApiRef, fetchApiRef } from '@backstage/frontend-plugin-api';
import { EntityProvider } from '@backstage/plugin-catalog-react';
import { EntityKubescapeConfigCard } from './EntityKubescapeConfigCard';

const mockEntity = {
  apiVersion: 'backstage.io/v1alpha1',
  kind: 'Component',
  metadata: {
    name: 'myapp',
    annotations: {
      'backstage.io/kubernetes-namespace': 'default',
      'backstage.io/kubernetes-label-selector': 'app=myapp',
    },
  },
  spec: { type: 'service', lifecycle: 'production', owner: 'team' },
};

const mockConfigData = [
  {
    workloadName: 'myapp',
    workloadKind: 'deployment',
    controlResults: { passed: 28, failed: 4, skipped: 2 },
  },
];

const mockControls = [
  {
    controlID: 'C-0017',
    severity: 'High',
    scoreFactor: 7,
    info: 'Immutable container filesystem',
  },
];

function renderCard(
  configResponse: any = mockConfigData,
  controlsResponse: any = mockControls,
) {
  const mockFetch = jest.fn().mockImplementation(async (url: string) => ({
    ok: true,
    json: async () =>
      url.includes('/configscans/controls') ? controlsResponse : configResponse,
  }));

  return renderInTestApp(
    <EntityProvider entity={mockEntity as any}>
      <EntityKubescapeConfigCard />
    </EntityProvider>,
    {
      mountedRoutes: {},
      apis: [
        [
          discoveryApiRef,
          { getBaseUrl: async () => 'http://localhost:7007/api/kubescape' },
        ],
        [fetchApiRef, { fetch: mockFetch }],
      ],
    },
  );
}

describe('EntityKubescapeConfigCard', () => {
  it('renders the card title', async () => {
    await renderCard();
    expect(await screen.findByText('Configuration Scan')).toBeInTheDocument();
  });

  it('renders pass/fail/skip counts', async () => {
    await renderCard();
    await screen.findByText('Configuration Scan');
    expect(screen.getAllByText('28').length).toBeGreaterThan(0); // passed
    expect(screen.getAllByText('4').length).toBeGreaterThan(0); // failed
  });

  it('renders config bar segments', async () => {
    const { container } = await renderCard();
    await screen.findAllByText('28'); // wait for data to load
    expect(
      container.querySelector('[data-config-status="passed"]'),
    ).toBeTruthy();
    expect(
      container.querySelector('[data-config-status="failed"]'),
    ).toBeTruthy();
  });

  it('shows empty state when no data', async () => {
    await renderCard([]);
    expect(await screen.findByText(/no scan data/i)).toBeInTheDocument();
  });

  it('opens the failing controls dialog', async () => {
    await renderCard();
    const user = userEvent.setup();
    await user.click(
      await screen.findByRole('button', { name: /view failing controls/i }),
    );
    expect(await screen.findByRole('dialog')).toBeInTheDocument();
    expect(await screen.findByText('C-0017')).toBeInTheDocument();
  });
});
