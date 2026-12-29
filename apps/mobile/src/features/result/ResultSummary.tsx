import { formatCard } from '@ceki/engine';
import { StyleSheet, Text, View } from 'react-native';

import { GameIcon } from '../../components/GameIcon';
import { id } from '../../i18n/id';
import { colors, elevation, fontFamily, radii, sizes, spacing, strokes, textSize, touch } from '../../theme/tokens';
import { scoreTrapEntries, type ResultModel, type ResultPlayer } from './model';

function valueStyle(value: number) {
  if (value < 0) return styles.negative;
  if (value === 0) return styles.zero;
  return styles.positive;
}

function ScoreCell({ value, signed = true }: { value: number; signed?: boolean }) {
  const text = signed ? id.common.signedNumber(value) : String(value);
  return <Text style={[styles.cell, valueStyle(value)]}>{text}</Text>;
}

function PlayerRow({ player, isChampion }: { player: ResultPlayer; isChampion: boolean }) {
  const { score } = player;
  return (
    <View
      accessible
      accessibilityLabel={id.result.playerRowA11y(
        player.name,
        player.rank,
        id.common.signedNumber(score.combo),
        id.common.signedNumber(score.finisher),
        id.common.signedNumber(score.unmatched),
        id.common.signedNumber(score.trap),
        id.common.signedNumber(score.explosion),
        id.common.signedNumber(player.delta),
        player.total,
      )}
      style={[styles.row, isChampion && styles.championRow]}
    >
      <View style={styles.playerCell}>
        <View style={styles.rankBadge}>
          <Text style={styles.rankText}>{player.rank}</Text>
        </View>
        <View style={styles.nameGroup}>
          <Text numberOfLines={1} style={styles.playerName} accessibilityLabel={player.name}>{player.name}</Text>
          {player.isOvertaken && (
            <Text numberOfLines={1} style={styles.overtaken}>
              {player.overtakenBy === null ? id.result.overtakenGeneric : id.result.overtaken(player.overtakenBy)}
            </Text>
          )}
        </View>
      </View>
      <View style={styles.numericCell}><ScoreCell value={score.combo} /></View>
      <View style={styles.numericCell}><ScoreCell value={score.finisher} /></View>
      <View style={styles.numericCell}><ScoreCell value={score.unmatched} /></View>
      <View style={styles.numericCell}><ScoreCell value={score.trap} /></View>
      <View style={styles.numericCell}><ScoreCell value={score.explosion} /></View>
      <View style={styles.numericCell}><ScoreCell value={player.delta} /></View>
      <View style={styles.numericCell}><ScoreCell value={player.total} signed={false} /></View>
    </View>
  );
}

export function ResultSummary({ model }: { model: ResultModel }) {
  const hero = model.players.find((player) => player.seat === model.leaderSeat) ?? null;
  const traps = scoreTrapEntries(model);

  return (
    <View style={styles.root}>
      {hero !== null && model.finished && (
        <View
          testID="result-champion"
          accessible
          accessibilityLabel={id.result.championTitle(hero.name)}
          style={styles.championHero}
        >
          <View style={styles.championPill}>
            <GameIcon name="crown" size={16} color={colors.ink} />
            <Text style={styles.championPillText}>{id.result.championPill}</Text>
          </View>
          <View style={styles.championAvatar}>
            <Text style={styles.championAvatarText}>{hero.name.slice(0, 1).toLocaleUpperCase()}</Text>
            <View style={styles.championCrown}>
              <GameIcon name="crown" size={12} color={colors.ink} />
            </View>
          </View>
          <Text style={styles.championName}>{id.result.championTitle(hero.name)}</Text>
          <Text style={styles.championCaption}>{id.result.totalCaption(hero.total, model.targetScore)}</Text>
          <Text style={styles.championTotalLabel}>{id.result.totalFinalLabel}</Text>
          <Text style={styles.championTotal}>{hero.total}</Text>
        </View>
      )}
      {hero !== null && !model.finished && (
        <View
          testID="result-leader"
          accessible
          accessibilityLabel={`${id.result.leaderTitle(hero.name)}, ${id.result.leaderCaption(hero.total, model.targetScore)}`}
          style={styles.leaderHero}
        >
          <View style={styles.leaderAvatar}>
            <Text style={styles.leaderAvatarText}>{hero.name.slice(0, 1).toLocaleUpperCase()}</Text>
            <View style={styles.leaderRank}><Text style={styles.leaderRankText}>{hero.rank}</Text></View>
          </View>
          <View style={styles.leaderText}>
            <Text numberOfLines={1} style={styles.leaderTitle}>{id.result.leaderTitle(hero.name)}</Text>
            <Text style={styles.leaderCaption}>{id.result.leaderCaption(hero.total, model.targetScore)}</Text>
          </View>
          <Text style={[styles.leaderDelta, valueStyle(hero.delta)]}>{id.common.signedNumber(hero.delta)}</Text>
        </View>
      )}

      <View style={styles.tableCard} accessibilityLabel={id.result.scoreTable}>
        <View style={styles.headerRow}>
          <Text style={[styles.headerCell, styles.playerCell]} numberOfLines={1}>{id.result.columnPlayer}</Text>
          <Text accessibilityLabel={id.result.columnComboA11y} style={[styles.headerCell, styles.numericCell]} numberOfLines={1}>{id.result.columnCombo}</Text>
          <Text accessibilityLabel={id.result.columnFinisherA11y} style={[styles.headerCell, styles.numericCell]} numberOfLines={1}>{id.result.columnFinisher}</Text>
          <Text accessibilityLabel={id.result.columnUnmatchedA11y} style={[styles.headerCell, styles.numericCell]} numberOfLines={1}>{id.result.columnUnmatched}</Text>
          <Text accessibilityLabel={id.result.columnTrapA11y} style={[styles.headerCell, styles.numericCell]} numberOfLines={1}>{id.result.columnTrap}</Text>
          <Text accessibilityLabel={id.result.columnExplosionA11y} style={[styles.headerCell, styles.numericCell]} numberOfLines={1}>{id.result.columnExplosion}</Text>
          <Text accessibilityLabel={id.result.columnMatchA11y} style={[styles.headerCell, styles.numericCell]} numberOfLines={1}>{id.result.columnMatch}</Text>
          <Text accessibilityLabel={id.result.columnTotalA11y} style={[styles.headerCell, styles.numericCell]} numberOfLines={1}>{id.result.columnTotal}</Text>
        </View>
        {model.players.map((player) => (
          <PlayerRow key={player.seat} player={player} isChampion={model.finished && player.seat === model.winnerSeat} />
        ))}
        {traps.length > 0 && (
          <View style={styles.trapSection}>
            <Text style={styles.trapTitle}>{id.result.trapTitle}</Text>
            {traps.map((trap, index) => (
              <Text key={`${trap.card}-${index}`} style={styles.trapLine}>
                {id.result.trapLine(formatCard(trap.card), trap.name, id.common.signedNumber(trap.value))}
              </Text>
            ))}
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    gap: spacing.md,
  },
  leaderHero: {
    minHeight: sizes.result.heroMinHeight,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    borderWidth: strokes.control,
    borderColor: colors.ink,
    borderRadius: radii.resultCard,
    backgroundColor: colors.resultLeader,
    elevation: elevation.control,
  },
  leaderAvatar: {
    width: touch.minimum,
    height: touch.minimum,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.pill,
    backgroundColor: colors.yellow,
  },
  leaderAvatarText: {
    color: colors.ink,
    fontFamily: fontFamily.display,
    fontSize: textSize.section,
  },
  leaderRank: {
    position: 'absolute',
    right: -spacing.xs,
    bottom: -spacing.xs,
    width: sizes.result.badgeSize,
    height: sizes.result.badgeSize,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.pill,
    borderWidth: strokes.thin,
    borderColor: colors.ink,
    backgroundColor: colors.cream,
  },
  leaderRankText: {
    color: colors.ink,
    fontFamily: fontFamily.display,
    fontSize: textSize.micro,
  },
  leaderText: {
    flex: 1,
    gap: spacing.xxs,
  },
  leaderTitle: {
    color: colors.ink,
    fontFamily: fontFamily.display,
    fontSize: textSize.section,
  },
  leaderCaption: {
    color: colors.inkSoft,
    fontFamily: fontFamily.body,
    fontSize: textSize.caption,
    fontWeight: '800',
  },
  leaderDelta: {
    color: colors.ink,
    fontFamily: fontFamily.display,
    fontSize: textSize.section,
  },
  championHero: {
    minHeight: sizes.result.championHeroMinHeight,
    alignItems: 'center',
    gap: spacing.xs,
    padding: spacing.lg,
    borderWidth: strokes.panel,
    borderColor: colors.ink,
    borderRadius: radii.panel,
    backgroundColor: colors.yellowLight,
    elevation: elevation.dialog,
  },
  championPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xxs,
    borderWidth: strokes.control,
    borderColor: colors.ink,
    borderRadius: radii.pill,
    backgroundColor: colors.cream,
  },
  championPillText: {
    color: colors.ink,
    fontFamily: fontFamily.display,
    fontSize: textSize.caption,
  },
  championAvatar: {
    width: touch.minimum + spacing.xl,
    height: touch.minimum + spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.pill,
    borderWidth: strokes.control,
    borderColor: colors.ink,
    backgroundColor: colors.seatYellow,
  },
  championAvatarText: {
    color: colors.ink,
    fontFamily: fontFamily.display,
    fontSize: textSize.title,
  },
  championCrown: {
    position: 'absolute',
    right: -spacing.xs,
    bottom: -spacing.xs,
    width: sizes.result.badgeSize + spacing.xs,
    height: sizes.result.badgeSize + spacing.xs,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.pill,
    borderWidth: strokes.thin,
    borderColor: colors.ink,
    backgroundColor: colors.gold,
  },
  championName: {
    color: colors.ink,
    fontFamily: fontFamily.display,
    fontSize: textSize.title + spacing.xs,
    textAlign: 'center',
  },
  championCaption: {
    color: colors.inkSoft,
    fontFamily: fontFamily.body,
    fontSize: textSize.caption,
    fontWeight: '800',
  },
  championTotalLabel: {
    color: colors.inkSoft,
    fontFamily: fontFamily.body,
    fontSize: textSize.micro,
    fontWeight: '900',
  },
  championTotal: {
    color: colors.ink,
    fontFamily: fontFamily.display,
    fontSize: textSize.championTotal,
    lineHeight: textSize.championTotal,
  },
  tableCard: {
    padding: spacing.sm,
    gap: spacing.xs,
    borderWidth: strokes.control,
    borderColor: colors.ink,
    borderRadius: radii.scoreTable,
    backgroundColor: colors.resultCard,
    elevation: elevation.card,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: touch.minimum,
    gap: spacing.xxs,
    paddingHorizontal: spacing.xxs,
  },
  headerCell: {
    color: colors.inkSoft,
    fontFamily: fontFamily.body,
    fontSize: textSize.resultHeader,
    fontWeight: '900',
    textAlign: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: touch.minimum + spacing.xs,
    gap: spacing.xxs,
    paddingHorizontal: spacing.xxs,
    borderRadius: radii.small,
  },
  championRow: {
    backgroundColor: colors.rowChampion,
  },
  playerCell: {
    width: sizes.result.playerColumnWidth,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xxs,
  },
  rankBadge: {
    width: sizes.result.badgeSize,
    height: sizes.result.badgeSize,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.pill,
    borderWidth: strokes.thin,
    borderColor: colors.ink,
    backgroundColor: colors.yellowPale,
  },
  rankText: {
    color: colors.ink,
    fontFamily: fontFamily.display,
    fontSize: textSize.resultHeader,
  },
  nameGroup: {
    flex: 1,
    gap: spacing.xxs,
  },
  playerName: {
    color: colors.ink,
    fontFamily: fontFamily.body,
    fontSize: textSize.resultCell,
    fontWeight: '900',
  },
  overtaken: {
    color: colors.dangerInk,
    fontFamily: fontFamily.body,
    fontSize: textSize.resultHeader,
    fontWeight: '800',
  },
  numericCell: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cell: {
    fontFamily: fontFamily.display,
    fontSize: textSize.resultCell,
    textAlign: 'center',
  },
  positive: {
    color: colors.ink,
  },
  zero: {
    color: colors.inkSoft,
  },
  negative: {
    color: colors.dangerInk,
  },
  trapSection: {
    gap: spacing.xxs,
    paddingTop: spacing.xs,
    borderTopWidth: strokes.thin,
    borderColor: colors.line,
  },
  trapTitle: {
    color: colors.dangerInk,
    fontFamily: fontFamily.body,
    fontSize: textSize.micro,
    fontWeight: '900',
  },
  trapLine: {
    color: colors.ink,
    fontFamily: fontFamily.body,
    fontSize: textSize.micro,
    fontWeight: '700',
  },
});
