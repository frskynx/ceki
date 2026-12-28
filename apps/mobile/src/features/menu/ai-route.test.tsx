import { fireEvent, render, screen } from '@testing-library/react-native';
import { jest } from '@jest/globals';
import { router } from 'expo-router';

import AIRoute from '../../../app/ai';
import { id } from '../../i18n/id';

jest.mock('expo-router', () => ({ router: { back: jest.fn(), push: jest.fn() } }));

describe('AI menu entry screen', () => {
  beforeEach(() => {
    jest.mocked(router.back).mockClear();
    jest.mocked(router.push).mockClear();
  });

  it('lets the player choose 3 or 4 players with the experimental Easy bot and start practice', () => {
    render(<AIRoute />);

    expect(screen.getByText(id.ai.experimental)).toBeTruthy();
    expect(screen.getByText(id.ai.easy)).toBeTruthy();
    expect(screen.getByText(id.ai.easyCaption)).toBeTruthy();
    const threePlayers = screen.getByRole('radio', { name: id.ai.players(3) });
    const fourPlayers = screen.getByRole('radio', { name: id.ai.players(4) });
    expect(threePlayers.props.accessibilityState).toEqual({ checked: true });
    expect(fourPlayers.props.accessibilityState).toEqual({ checked: false });

    fireEvent.press(fourPlayers);

    expect(fourPlayers.props.accessibilityState).toEqual({ checked: true });
    fireEvent.press(screen.getByRole('button', { name: id.ai.start }));
    expect(router.push).toHaveBeenCalledWith('/ai-game?players=4');
  });

  it('returns to the previous screen', () => {
    render(<AIRoute />);
    fireEvent.press(screen.getByRole('button', { name: id.common.back }));
    expect(router.back).toHaveBeenCalledTimes(1);
  });
});
