import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import catalogJson from '../data/catalog.json';
import type { Catalog } from './types';
import { BundleBuilder } from './App';

const catalog = catalogJson as Catalog;

function setup() {
  const user = userEvent.setup();
  const utils = render(<BundleBuilder catalog={catalog} />);
  return { user, ...utils };
}

const card = (name: string) => screen.getByRole('article', { name });
const review = () => screen.getByRole('complementary', { name: 'Your security system' });
const reviewLine = (text: string | RegExp) =>
  within(review())
    .getAllByRole('listitem')
    .find((li) =>
      typeof text === 'string' ? li.textContent?.includes(text) : text.test(li.textContent ?? ''),
    );
const qtyIn = (scope: HTMLElement) => within(scope).getAllByRole('status')[0]!.textContent;
const increase = (scope: HTMLElement) => within(scope).getByRole('button', { name: /^Increase quantity/ });
const decrease = (scope: HTMLElement) => within(scope).getByRole('button', { name: /^Decrease quantity/ });
const total = () => within(review()).getByTestId('total');
const stepHeader = (name: RegExp) => screen.getByRole('button', { name });

describe('initial load', () => {
  it('renders the seeded system from the JSON', () => {
    setup();
    expect(qtyIn(card('Wyze Cam v4'))).toBe('1');
    expect(qtyIn(card('Wyze Cam Pan v3'))).toBe('2');
    expect(card('Wyze Cam v4')).toHaveAttribute('data-selected');
    expect(card('Wyze Duo Cam Doorbell')).not.toHaveAttribute('data-selected');

    for (const name of [
      'Wyze Cam v4',
      'Wyze Cam Pan v3',
      'Wyze Sense Motion Sensor',
      'Wyze Sense Hub (Required)',
      'Wyze MicroSD Card (256GB)',
    ]) {
      expect(reviewLine(name)).toBeDefined();
    }
    expect(within(review()).getByText('Unlimited')).toBeInTheDocument();
    expect(total()).toHaveTextContent('$209.87');
    expect(within(review()).getByText(/saving \$50\.92/)).toBeInTheDocument();
  });

  it('opens step 1 by default and shows its "N selected" count', () => {
    setup();
    const cameras = stepHeader(/^Choose your cameras/);
    expect(cameras).toHaveAttribute('aria-expanded', 'true');
    expect(cameras).toHaveTextContent('2 selected');
    expect(stepHeader(/^Choose your plan/)).toHaveAttribute('aria-expanded', 'false');
  });

  it('shows no color selector for products without variants', () => {
    setup();
    expect(within(card('Wyze Duo Cam Doorbell')).queryAllByRole('radio')).toHaveLength(0);
    expect(within(card('Wyze Cam v4')).getAllByRole('radio')).toHaveLength(3);
  });
});

describe('quantity steppers stay in sync', () => {
  it('card → review panel and total', async () => {
    const { user } = setup();
    await user.click(increase(card('Wyze Cam v4')));
    expect(qtyIn(card('Wyze Cam v4'))).toBe('2');
    expect(qtyIn(reviewLine('Wyze Cam v4')!)).toBe('2');
    expect(total()).toHaveTextContent('$237.85');
  });

  it('review panel → card, counter and selection state', async () => {
    const { user } = setup();
    const line = reviewLine('Wyze Cam Pan v3')!;
    await user.click(decrease(line));
    expect(qtyIn(card('Wyze Cam Pan v3'))).toBe('1');
    await user.click(decrease(reviewLine('Wyze Cam Pan v3')!));
    expect(reviewLine('Wyze Cam Pan v3')).toBeUndefined();
    expect(qtyIn(card('Wyze Cam Pan v3'))).toBe('0');
    expect(card('Wyze Cam Pan v3')).not.toHaveAttribute('data-selected');
    expect(stepHeader(/^Choose your cameras/)).toHaveTextContent('1 selected');
  });

  it('locks required items', () => {
    setup();
    const hub = reviewLine('Wyze Sense Hub')!;
    expect(decrease(hub)).toBeDisabled();
    expect(increase(hub)).toBeDisabled();
  });
});

describe('variant selector', () => {
  it('binds the stepper to the active variant and keeps other variants in the summary', async () => {
    const { user } = setup();
    const flood = card('Wyze Cam Floodlight v2');

    await user.click(increase(flood));
    await user.click(increase(flood));
    expect(qtyIn(flood)).toBe('2');

    await user.click(within(flood).getByRole('radio', { name: /^Black/ }));
    expect(qtyIn(flood)).toBe('0'); // Black's own count
    const whiteLine = reviewLine('Wyze Cam Floodlight v2')!;
    expect(qtyIn(whiteLine)).toBe('2'); // White is untouched and still listed

    await user.click(increase(flood));
    const floodLines = within(review())
      .getAllByRole('listitem')
      .filter((li) => li.textContent?.includes('Wyze Cam Floodlight v2'));
    expect(floodLines.map((li) => [within(li).getByText(/White|Black/).textContent, qtyIn(li)])).toEqual([
      ['White', '2'],
      ['Black', '1'],
    ]);
    // Still one distinct product in the counter.
    expect(stepHeader(/^Choose your cameras/)).toHaveTextContent('3 selected');

    await user.click(within(flood).getByRole('radio', { name: /^White/ }));
    expect(qtyIn(flood)).toBe('2');
  });
});

describe('accordion', () => {
  it('advances with the Next button and toggles with the header', async () => {
    const { user } = setup();
    await user.click(screen.getByRole('button', { name: 'Next: Choose your plan' }));
    expect(stepHeader(/^Choose your plan/)).toHaveAttribute('aria-expanded', 'true');
    expect(stepHeader(/^Choose your cameras/)).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('article', { name: 'Wyze Cam v4' })).not.toBeInTheDocument();

    await user.click(stepHeader(/^Choose your plan/));
    expect(stepHeader(/^Choose your plan/)).toHaveAttribute('aria-expanded', 'false');

    await user.click(stepHeader(/^Choose your sensors/));
    expect(card('Wyze Sense Motion Sensor')).toBeInTheDocument();
  });

  it('switches plans from the plan step', async () => {
    const { user } = setup();
    await user.click(stepHeader(/^Choose your plan/));
    await user.click(screen.getByRole('button', { name: 'Select Cam Plus plan' }));
    expect(within(review()).getByText('Plus')).toBeInTheDocument();
    expect(within(review()).queryByText('Unlimited')).not.toBeInTheDocument();
  });
});

describe('Save my system for later', () => {
  it('restores the saved configuration on the next visit', async () => {
    const first = setup();
    const flood = card('Wyze Cam Floodlight v2');
    await first.user.click(within(flood).getByRole('radio', { name: /^Black/ }));
    await first.user.click(increase(flood));
    await first.user.click(decrease(reviewLine('Wyze Cam v4')!));
    await first.user.click(within(review()).getByRole('button', { name: 'Save my system for later' }));
    expect(screen.getByRole('status', { name: '' })).toHaveTextContent(/saved/i);
    first.unmount();

    setup();
    expect(screen.getByText(/restored your saved system/i)).toBeInTheDocument();
    const restored = card('Wyze Cam Floodlight v2');
    expect(within(restored).getByRole('radio', { name: /^Black/ })).toBeChecked();
    expect(qtyIn(restored)).toBe('1');
    expect(reviewLine('Wyze Cam v4')).toBeUndefined();
    expect(total()).toHaveTextContent('$251.87');
  });

  it('does not persist anything until the shopper saves', async () => {
    const first = setup();
    await first.user.click(increase(card('Wyze Cam v4')));
    first.unmount();
    setup();
    expect(qtyIn(card('Wyze Cam v4'))).toBe('1');
  });
});
