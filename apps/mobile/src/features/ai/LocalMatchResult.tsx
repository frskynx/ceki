import { StyleSheet, Text, View } from 'react-native';

import { ActionButton } from '../../components/ActionButton';
import { Panel, Screen } from '../../components/Screen';
import { id } from '../../i18n/id';
import { colors, fontFamily, radii, spacing, strokes, textSize } from '../../theme/tokens';
import type { LocalAiSession } from './local-game';

interface LocalMatchResultProps {
  session: LocalAiSession;
  onNext: () => void;
  onRestart: () => void;
  onExit: () => void;
}

export function LocalMatchResult({ session, onNext, onRestart, onExit }: LocalMatchResultProps) {
  const { state } = session;
  const match = state.currentMatch;
  const result = state.matches[state.matches.length - 1] ?? null;
  const finished = state.status === 'finished' && state.winnerSeat !== null;
  const champion = state.seats.find((seat) => seat.seat === state.winnerSeat) ?? null;
  const reason = match?.endReason === 'ceki'
    ? id.game.endReasonCeki
    : match?.endReason === 'explosion'
      ? id.game.endReasonExplosion
      : match?.endReason === 'deck_empty'
        ? id.game.endReasonDeckEmpty
        : '';

  return (
    <Screen>
      <View testID="local-result" style={styles.root}>
        <Text accessibilityRole="header" style={styles.title}>
          {finished ? id.ai.gameFinished : id.ai.matchEnded}
        </Text>
        {reason !== '' && (
          <Text style={styles.reason}>
            {id.ai.finishReason}: {reason}
          </Text>
        )}
        {finished && champion !== null && (
          <Text style={styles.champion}>{id.ai.champion(champion.name)}</Text>
        )}
        <Panel>
          <Text accessibilityRole="header" style={styles.sectionTitle}>{id.ai.scoreTable}</Text>
          {state.seats.map((seat) => {
            const score = result?.scores.find((entry) => entry.seat === seat.seat);
            const delta = score?.total ?? 0;
            const total = state.totals[seat.seat] ?? 0;
            return (
              <View
                key={seat.seat}
                accessible
                accessibilityLabel={id.ai.scoreLine(seat.name, id.ai.matchDelta(delta), total)}
                style={[styles.scoreRow, finished && seat.seat === state.winnerSeat && styles.championRow]}
              >
                <Text numberOfLines={1} style={styles.seatName}>{seat.name}</Text>
                <Text style={[styles.delta, delta < 0 && styles.negative]}>{id.ai.matchDelta(delta)}</Text>
                <Text style={styles.total}>{total}</Text>
              </View>
            );
          })}
        </Panel>
        {finished ? (
          <ActionButton label={id.ai.playAgain} onPress={onRestart} />
        ) : (
          <ActionButton label={id.ai.readyNext} onPress={onNext} />
        )}
        <ActionButton label={id.game.returnMenu} onPress={onExit} variant="secondary" />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  root: {
    gap: spacing.lg,
  },
  title: {
    color: colors.ink,
    fontFamily: fontFamily.display,
    fontSize: textSize.title,
    textAlign: 'center',
  },
  reason: {
    color: colors.inkSoft,
    fontFamily: fontFamily.body,
    fontSize: textSize.caption,
    fontWeight: '800',
    textAlign: 'center',
  },
  champion: {
    color: colors.ink,
    fontFamily: fontFamily.display,
    fontSize: textSize.section,
    textAlign: 'center',
  },
  sectionTitle: {
    color: colors.ink,
    fontFamily: fontFamily.display,
    fontSize: textSize.body,
  },
  scoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: spacing.sixty,
    paddingHorizontal: spacing.md,
    borderWidth: strokes.control,
    borderColor: colors.ink,
    borderRadius: radii.control,
    backgroundColor: colors.creamDeep,
  },
  championRow: {
    backgroundColor: colors.yellowLight,
  },
  seatName: {
    flex: 1,
    color: colors.ink,
    fontFamily: fontFamily.body,
    fontSize: textSize.body,
    fontWeight: '900',
  },
  delta: {
    minWidth: spacing.screen,
    color: colors.ink,
    fontFamily: fontFamily.display,
    fontSize: textSize.body,
    textAlign: 'right',
  },
  negative: {
    color: colors.dangerInk,
  },
  total: {
    minWidth: spacing.section,
    color: colors.ink,
    fontFamily: fontFamily.display,
    fontSize: textSize.section,
    textAlign: 'right',
  },
});
