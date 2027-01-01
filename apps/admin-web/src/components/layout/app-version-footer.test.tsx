import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { VersionFooter } from '@sakura/ui';

describe('VersionFooter', () => {
  it('renders both frontend app version and API version', () => {
    render(<VersionFooter appLabel="Admin Web" appVersion="0.4.1" apiVersion="0.4.2" />);
    const footer = screen.getByRole('contentinfo');
    expect(footer).toHaveTextContent('Admin Web v0.4.1');
    expect(footer).toHaveTextContent('API v0.4.2');
  });

  it('normalizes versions that already start with v and handles missing API version', () => {
    render(<VersionFooter appLabel="Parents PWA" appVersion="v0.1.2" apiVersion={null} />);
    const footer = screen.getByRole('contentinfo');
    expect(footer).toHaveTextContent('Parents PWA v0.1.2');
    expect(footer).toHaveTextContent('API —');
  });
});
