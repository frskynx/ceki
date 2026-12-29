import type { CardId, GameView, MatchScore, PublicSeatView } from '@ceki/engine';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { jest } from '@jest/globals';

import { id } from '../../i18n/id';
import { MatchResultScreen } from './MatchResultScreen';
import { resultModelFromView, type ResultModel } from './model';

function card(value: string): CardId {
  return value as CardId;
}

function score(seat: number, total: number, overrides: Partial<MatchScore> = {}): MatchScore {
  return {
    seat, combo: 0, finisher: 0, unmatched: 0, trap: 0, explosion: 0, total,
    groupedHand: [], unmatchedHand: [], trapCards: [], ...overrides,
  };
}

function player(seat: number, name: string, table: CardId[][] = []): PublicSeatView {
  return { seat, playerId: `p${seat}`, name, handCount: 0, table, ceki: false, hand: [] };
}

function view(finished: boolean): GameView {
  const players = [player(0, 'Ayu'), player(1, 'Rina', [[card('2s'), card('3s'), card('4s')]]), player(2, 'Budi')];
  return {
    phase: 'in_game',
    viewer: { seat: 0, playerId: 'p0' },
    status: finished ? 'finished' : 'active',
    players,
    match: {
      matchIndex: 2,
      status: 'ended',
      endReason: 'ceki',
      endSeat: 1,
      finisher: card('9c'),
      deckCount: 0,
      discard: [card('9c')],
      turn: { number: 4, seat: 1, phase: 'arrange' },
      scores: [
        score(0, 4, { combo: 4, groupedHand: [[card('6h'), card('7h'), card('8h')]], unmatchedHand: [card('Kd')], unmatched: -2 }),
        score(1, 5, { finisher: 5 }),
        score(2, 0),
      ],
    },
    totals: finished ? { 0: 104, 1: 102, 2: 40 } : { 0: 34, 1: 59, 2: 12 },
    reachedAt: { 0: 1, 1: 2, 2: 0 },
    totalsPrev: { 0: 30, 1: 54, 2: 12 },
    overtaken: [],
    winnerSeat: finished ? 0 : null,
  };
}

function model(finished = false, viewerSeat = 0): ResultModel {
  const built = resultModelFromView(view(finished), viewerSeat);
  if (built === null) throw new Error('Invalid fixture.');
  return built;
}

describe('MatchResultScreen', () => {
  it('shows the leader summary, readiness, and calls ready next', () => {
    const onReady = jest.fn();
    render(
      <MatchResultScreen
        model={model()}
        primaryAction={{ label: id.result.readyNext, onPress: onReady }}
        readySeats={[
          { seat: 0, name: 'Ayu', readyNext: false },
          { seat: 1, name: 'Rina', readyNext: true },
        ]}
        onExit={jest.fn()}
      />,
    );

    expect(screen.getByText(id.result.leaderTitle('Rina'))).toBeTruthy();
    expect(screen.getByLabelText(id.result.readySeatA11y('Ayu', id.result.notReady))).toBeTruthy();
    expect(screen.getByLabelText(id.result.readySeatA11y('Rina', id.result.ready))).toBeTruthy();
    expect(screen.getByText(id.result.columnTotal)).toBeTruthy();
    fireEvent.press(screen.getByRole('button', { name: id.result.readyNext }));
    expect(onReady).toHaveBeenCalledTimes(1);
  });

  it('switches to Rincian Kartu and shows the selected player grouping', () => {
    render(<MatchResultScreen model={model()} onExit={jest.fn()} />);

    fireEvent.press(screen.getByRole('tab', { name: id.result.tabDetail }));
    expect(screen.getByText(id.result.sectionTable)).toBeTruthy();
    expect(screen.getByText(id.result.sectionHand)).toBeTruthy();
    expect(screen.getByText(id.result.sectionFinisher)).toBeTruthy();
    expect(screen.getAllByText(id.result.emptyGroup).length).toBeGreaterThan(0);

    fireEvent.press(screen.getByRole('radio', {
      name: id.result.playerChipA11y('Ayu', 2, id.common.signedNumber(4), 34),
    }));
    expect(screen.getByTestId('result-detail-0')).toBeTruthy();
    expect(screen.getByLabelText(id.result.cardsA11y(id.result.sectionHand, '6♥ 7♥ 8♥'))).toBeTruthy();

    fireEvent.press(screen.getByRole('radio', {
      name: id.result.playerChipA11y('Rina', 1, id.common.signedNumber(5), 59),
    }));
    expect(screen.getByText(id.result.finisherPoints(5))).toBeTruthy();
    expect(screen.getByLabelText(id.result.cardsA11y(id.result.sectionFinisher, '9♣'))).toBeTruthy();
  });

  it('confirms exit before leaving', () => {
    const onExit = jest.fn();
    render(<MatchResultScreen model={model()} onExit={onExit} />);

    fireEvent.press(screen.getByRole('button', { name: id.result.exitMatch }));
    expect(screen.getByText(id.result.exitTitle)).toBeTruthy();
    expect(onExit).not.toHaveBeenCalled();
    fireEvent.press(screen.getByRole('button', { name: id.common.cancel }));
    expect(onExit).not.toHaveBeenCalled();
    fireEvent.press(screen.getByRole('button', { name: id.result.exitMatch }));
    fireEvent.press(screen.getByRole('button', { name: id.result.exitConfirm }));
    expect(onExit).toHaveBeenCalledTimes(1);
  });

  it('celebrates the champion without a ready-next action', () => {
    render(
      <MatchResultScreen
        model={model(true)}
        primaryAction={undefined}
        onExit={jest.fn()}
        exitLabel={id.result.exitFinished}
      />,
    );

    expect(screen.getByTestId('result-champion')).toBeTruthy();
    expect(screen.getByText(id.result.championTitle('Ayu'))).toBeTruthy();
    expect(screen.queryByText(id.result.readyNext)).toBeNull();
    expect(screen.getByRole('button', { name: id.result.exitFinished })).toBeTruthy();
  });

  it('shows the waiting label and next match countdown', () => {
    render(
      <MatchResultScreen
        model={model()}
        primaryAction={{ label: id.result.waitingOthers, disabled: true, onPress: jest.fn() }}
        countdownSeconds={4}
        onExit={jest.fn()}
      />,
    );
    expect(screen.getByRole('button', { name: id.result.waitingOthers }).props.accessibilityState)
      .toEqual({ disabled: true });
    expect(screen.getByText(id.result.nextMatchCountdown(4))).toBeTruthy();
  });
});
