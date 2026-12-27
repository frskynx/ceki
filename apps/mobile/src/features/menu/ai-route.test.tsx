import { fireEvent, render, screen } from '@testing-library/react-native';
import { jest } from '@jest/globals';
import { router } from 'expo-router';

import AIRoute from '../../../app/ai';
import { id } from '../../i18n/id';

jest.mock('expo-router', () => ({ router: { back: jest.fn() } }));

describe('AI menu entry screen', () => {
  beforeEach(() => jest.mocked(router.back).mockClear());

  it('lets the player choose a 3- or 4-player setup without starting gameplay', () => {
    render(<AIRoute />);

    const threePlayers = screen.getByRole('radio', { name: id.ai.players(3) });
    const fourPlayers = screen.getByRole('radio', { name: id.ai.players(4) });
    expect(threePlayers.props.accessibilityState).toEqual({ checked: true });
    expect(fourPlayers.props.accessibilityState).toEqual({ checked: false });

    fireEvent.press(fourPlayers);

    expect(fourPlayers.props.accessibilityState).toEqual({ checked: true });
    expect(screen.queryByText(/mulai latihan/i)).toBeNull();
  });

  it('returns to the previous screen', () => {
    render(<AIRoute />);
    fireEvent.press(screen.getByRole('button', { name: id.common.back }));
    expect(router.back).toHaveBeenCalledTimes(1);
  });
});
