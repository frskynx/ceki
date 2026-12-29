import { formatCard, type CardId } from '@ceki/engine';
import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { PlayingCard } from '../../components/game/PlayingCard';
import { id } from '../../i18n/id';
import { colors, fontFamily, radii, sizes, spacing, strokes, textSize } from '../../theme/tokens';
import type { ResultModel, ResultPlayer } from './model';

function CardGroups({ groups, label }: { groups: readonly (readonly CardId[])[]; label: string }) {
  if (groups.length === 0) {
    return <Text style={styles.empty}>{id.result.emptyGroup}</Text>;
  }
  const allCards = groups.flat();
  return (
    <View
      accessible
      accessibilityLabel={id.result.cardsA11y(label, allCards.map(formatCard).join(' '))}
      style={styles.groups}
    >
      {groups.map((group, index) => (
        <View key={`${label}-${index}`} style={styles.group}>
          {group.map((card) => (
            <PlayingCard key={card} card={card} size="table" />
          ))}
        </View>
      ))}
    </View>
  );
}

function CardRow({ cards, label }: { cards: readonly CardId[]; label: string }) {
  if (cards.length === 0) {
    return <Text style={styles.empty}>{id.result.emptyGroup}</Text>;
  }
  return (
    <View
      accessible
      accessibilityLabel={id.result.cardsA11y(label, cards.map(formatCard).join(' '))}
      style={styles.groups}
    >
      <View style={styles.group}>
        {cards.map((card) => (
          <PlayingCard key={card} card={card} size="table" />
        ))}
      </View>
    </View>
  );
}

function Section({ title, right, children }: { title: string; right?: string | undefined; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>{title}</Text>
        {right !== undefined && <Text style={styles.sectionValue}>{right}</Text>}
      </View>
      {children}
    </View>
  );
}

function PlayerDetail({ model, player }: { model: ResultModel; player: ResultPlayer }) {
  const isFinisherSeat = model.finisherCard !== null && player.seat === model.endSeat && player.score.finisher !== 0;
  const explosionText = player.score.explosion === 0
    ? id.result.explosionNormal
    : id.common.signedNumber(player.score.explosion);

  return (
    <View testID={`result-detail-${player.seat}`} style={styles.detailCard}>
      <View style={styles.detailHeader}>
        <View style={styles.detailAvatar}>
          <Text style={styles.detailAvatarText}>{player.name.slice(0, 1).toLocaleUpperCase()}</Text>
        </View>
        <View style={styles.detailHeaderText}>
          <Text numberOfLines={1} style={styles.detailName} accessibilityLabel={player.name}>{player.name}</Text>
          <Text style={styles.detailMeta}>
            {id.result.detailHeader(player.rank, id.common.signedNumber(player.delta), player.total)}
          </Text>
        </View>
      </View>

      <Section title={id.result.sectionTable}>
        <CardGroups groups={player.table} label={id.result.sectionTable} />
      </Section>
      <Section title={id.result.sectionHand}>
        <CardGroups groups={player.score.groupedHand} label={id.result.sectionHand} />
      </Section>
      <Section
        title={id.result.sectionFinisher}
        right={isFinisherSeat ? id.result.finisherPoints(player.score.finisher) : undefined}
      >
        {isFinisherSeat && model.finisherCard !== null
          ? <CardRow cards={[model.finisherCard]} label={id.result.sectionFinisher} />
          : <Text style={styles.empty}>{id.result.emptyGroup}</Text>}
      </Section>
      <Section
        title={id.result.sectionUnmatched}
        right={player.score.unmatched === 0 ? undefined : id.common.signedNumber(player.score.unmatched)}
      >
        <CardRow cards={player.score.unmatchedHand} label={id.result.sectionUnmatched} />
      </Section>
      <Section
        title={id.result.sectionExplosion}
        right={player.score.explosion === 0 ? undefined : explosionText}
      >
        <Text style={[styles.explosionText, player.score.explosion < 0 && styles.explosionNegative]}>
          {explosionText}
        </Text>
      </Section>
    </View>
  );
}

export function ResultDetail({ model }: { model: ResultModel }) {
  const ordered = [...model.players].sort((left, right) => left.seat - right.seat);
  const initialSeat = model.viewerSeat !== null && ordered.some((player) => player.seat === model.viewerSeat)
    ? model.viewerSeat
    : ordered[0]?.seat ?? null;
  const [selectedSeat, setSelectedSeat] = useState<number | null>(initialSeat);
  const selected = ordered.find((player) => player.seat === selectedSeat) ?? ordered[0] ?? null;

  return (
    <View style={styles.root}>
      <View style={styles.chipRow} accessibilityRole="radiogroup">
        {ordered.map((player) => {
          const selectedChip = player.seat === selected?.seat;
          return (
            <Pressable
              key={player.seat}
              accessibilityRole="radio"
              accessibilityLabel={id.result.playerChipA11y(
                player.name,
                player.rank,
                id.common.signedNumber(player.delta),
                player.total,
              )}
              accessibilityState={{ checked: selectedChip }}
              onPress={() => setSelectedSeat(player.seat)}
              style={({ pressed }) => [
                styles.chip,
                selectedChip && styles.chipSelected,
                pressed && styles.pressed,
              ]}
            >
              <View style={styles.chipTop}>
                <Text style={styles.chipName} numberOfLines={1}>{player.name}</Text>
                <Text style={styles.chipTotal}>{player.total}</Text>
              </View>
              <Text style={styles.chipMeta}>
                {id.result.rank(player.rank)} · {id.common.signedNumber(player.delta)}
              </Text>
            </Pressable>
          );
        })}
      </View>
      {selected !== null && <PlayerDetail model={model} player={selected} />}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    gap: spacing.md,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  chip: {
    flexGrow: 1,
    flexBasis: sizes.result.playerColumnWidth,
    minHeight: sizes.result.chipMinHeight,
    justifyContent: 'center',
    gap: spacing.xxs,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderWidth: strokes.control,
    borderColor: colors.ink,
    borderRadius: radii.control,
    backgroundColor: colors.cream,
  },
  chipSelected: {
    borderWidth: strokes.panel,
    backgroundColor: colors.yellowLight,
  },
  pressed: {
    opacity: 0.84,
  },
  chipName: {
    flex: 1,
    color: colors.ink,
    fontFamily: fontFamily.display,
    fontSize: textSize.caption,
  },
  chipTotal: {
    color: colors.ink,
    fontFamily: fontFamily.display,
    fontSize: textSize.resultNumber,
  },
  chipTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  chipMeta: {
    color: colors.inkSoft,
    fontFamily: fontFamily.body,
    fontSize: textSize.micro,
    fontWeight: '800',
  },
  detailCard: {
    gap: spacing.md,
    padding: spacing.md,
    borderWidth: strokes.control,
    borderColor: colors.ink,
    borderRadius: radii.resultCard,
    backgroundColor: colors.resultCard,
  },
  detailHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  detailAvatar: {
    width: sizes.result.detailAvatarSize,
    height: sizes.result.detailAvatarSize,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.pill,
    borderWidth: strokes.control,
    borderColor: colors.ink,
    backgroundColor: colors.seatYellow,
  },
  detailAvatarText: {
    color: colors.ink,
    fontFamily: fontFamily.display,
    fontSize: textSize.body,
  },
  detailHeaderText: {
    flex: 1,
    gap: spacing.xxs,
  },
  detailName: {
    color: colors.ink,
    fontFamily: fontFamily.display,
    fontSize: textSize.section,
  },
  detailMeta: {
    color: colors.inkSoft,
    fontFamily: fontFamily.body,
    fontSize: textSize.micro,
    fontWeight: '800',
  },
  section: {
    gap: spacing.xs,
    paddingTop: spacing.sm,
    borderTopWidth: strokes.thin,
    borderColor: colors.line,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  sectionTitle: {
    color: colors.inkSoft,
    fontFamily: fontFamily.body,
    fontSize: textSize.caption,
    fontWeight: '900',
  },
  sectionValue: {
    color: colors.ink,
    fontFamily: fontFamily.display,
    fontSize: textSize.caption,
  },
  groups: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  group: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xxs,
    padding: spacing.xs,
    borderWidth: strokes.thin,
    borderColor: colors.line,
    borderRadius: radii.small,
    backgroundColor: colors.creamDeep,
  },
  empty: {
    color: colors.inkSoft,
    fontFamily: fontFamily.body,
    fontSize: textSize.caption,
    fontWeight: '700',
  },
  explosionText: {
    color: colors.inkSoft,
    fontFamily: fontFamily.body,
    fontSize: textSize.caption,
    fontWeight: '800',
  },
  explosionNegative: {
    color: colors.dangerInk,
    fontFamily: fontFamily.display,
    fontSize: textSize.section,
  },
});
