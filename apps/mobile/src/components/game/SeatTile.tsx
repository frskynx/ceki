import type { PublicSeatView } from '@ceki/engine';
import type { RoomSeatView } from '@ceki/shared';
import { StyleSheet, Text, View } from 'react-native';

import { id } from '../../i18n/id';
import { colors, elevation, fontFamily, radii, sizes, spacing, strokes, textSize } from '../../theme/tokens';
import { GameIcon } from '../GameIcon';

interface SeatTileProps {
  seat: RoomSeatView;
  player: PublicSeatView | null;
  score: number;
  isTurn: boolean;
  isSelf?: boolean;
}

const SEAT_COLORS = [colors.seatYellow, colors.seatRed, colors.seatLime, colors.seatBlue];

export function SeatTile({ seat, player, score, isTurn, isSelf = false }: SeatTileProps) {
  const handCount = player?.handCount ?? 0;
  const ceki = player?.ceki ?? false;
  const disconnected = !seat.connected;
  const isBot = seat.controller === 'bot';
  const avatarColor = SEAT_COLORS[seat.seat % SEAT_COLORS.length] ?? colors.seatBlue;
  const avatarInk = seat.seat === 1 || seat.seat === 3 ? colors.white : colors.ink;
  const statuses: string[] = [];
  if (isTurn) statuses.push(id.game.seatTurn);
  if (ceki) statuses.push(id.game.seatCeki);
  if (isBot) statuses.push(id.game.seatBot);
  if (disconnected) statuses.push(id.game.seatDisconnected);

  const statusText = isBot ? id.game.seatBot : disconnected ? id.game.seatDisconnected : '';

  return (
    <View style={styles.slot}>
      {isTurn && (
        <View style={styles.turnHalo} pointerEvents="none" />
      )}
      {isTurn && (
        <View style={styles.pointer} pointerEvents="none">
          <GameIcon name="pointer" size={12} color={colors.yellow} />
        </View>
      )}
      <View
        accessible
        accessibilityLabel={id.game.seatA11y(seat.name, handCount, score, statuses)}
        style={[
          styles.tile,
          isTurn && styles.tileTurn,
          disconnected && styles.tileDisconnected,
          isSelf && styles.tileSelf,
        ]}
      >
        <View style={[styles.avatar, { backgroundColor: disconnected ? colors.inkSoft : avatarColor }]}>
          {ceki && <View style={styles.cekiRing} pointerEvents="none" />}
          <Text style={[styles.avatarText, { color: avatarInk }]}>{seat.name.slice(0, 1).toLocaleUpperCase()}</Text>
          {disconnected && (
            <View style={styles.plugBadge}>
              <GameIcon name="plug" size={9} color={colors.white} />
            </View>
          )}
          {ceki && (
            <View style={styles.cekiBadge}>
              <GameIcon name="star" size={8} color={colors.ink} />
            </View>
          )}
        </View>
        <View style={styles.nameGroup}>
          <Text numberOfLines={1} style={styles.name} accessibilityLabel={seat.name}>{seat.name}</Text>
          {!!statusText && (
            <Text numberOfLines={1} style={[styles.status, disconnected && styles.statusDanger]}>
              {statusText}
            </Text>
          )}
        </View>
        <View style={[styles.statChip, styles.cardsChip]}>
          <Text style={styles.statLabel}>{id.game.cardsLabel}</Text>
          <Text style={styles.statValue}>{handCount}</Text>
        </View>
        <View style={[styles.statChip, styles.scoreChip]}>
          <Text style={styles.statLabel}>{id.game.scoreLabel}</Text>
          <Text style={styles.statValue}>{score}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  slot: {
    width: sizes.seat.width,
    height: sizes.seat.height,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  turnHalo: {
    position: 'absolute',
    left: -spacing.xs,
    right: -spacing.xs,
    top: spacing.xxs,
    bottom: -spacing.xxs,
    borderRadius: radii.button,
    borderWidth: strokes.panel,
    borderColor: colors.yellow,
    backgroundColor: colors.yellow,
    opacity: 0.34,
  },
  pointer: {
    position: 'absolute',
    top: -spacing.xs,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  tile: {
    width: sizes.seat.width,
    height: sizes.seat.height - spacing.xs,
    borderRadius: radii.control,
    borderWidth: strokes.control,
    borderColor: colors.ink,
    backgroundColor: colors.cream,
    elevation: elevation.control,
  },
  tileTurn: {
    marginBottom: spacing.xxs,
  },
  tileDisconnected: {
    borderStyle: 'dashed',
    borderColor: colors.inkSoft,
    backgroundColor: colors.seatDisconnectedTop,
  },
  tileSelf: {
    borderColor: colors.royal,
  },
  avatar: {
    position: 'absolute',
    top: spacing.sm,
    left: spacing.sm,
    width: sizes.seat.avatarSize,
    height: sizes.seat.avatarSize,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.pill,
    borderWidth: strokes.thin,
    borderColor: colors.ink,
  },
  avatarText: {
    fontFamily: fontFamily.display,
    fontSize: textSize.body,
  },
  cekiRing: {
    position: 'absolute',
    top: -spacing.xs,
    left: -spacing.xs,
    width: sizes.seat.avatarSize + spacing.sm,
    height: sizes.seat.avatarSize + spacing.sm,
    borderRadius: radii.pill,
    borderWidth: strokes.control,
    borderColor: colors.gold,
  },
  plugBadge: {
    position: 'absolute',
    right: -spacing.xs,
    bottom: -spacing.xs,
    width: spacing.md,
    height: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.pill,
    backgroundColor: colors.inkSoft,
  },
  cekiBadge: {
    position: 'absolute',
    right: -spacing.xs,
    bottom: -spacing.xs,
    width: spacing.md,
    height: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.pill,
    backgroundColor: colors.yellow,
    borderWidth: strokes.thin,
    borderColor: colors.ink,
  },
  nameGroup: {
    position: 'absolute',
    top: spacing.sm,
    left: spacing.sm + sizes.seat.avatarSize + spacing.xs,
    right: spacing.xs,
  },
  name: {
    color: colors.ink,
    fontFamily: fontFamily.body,
    fontSize: textSize.caption,
    fontWeight: '900',
  },
  status: {
    color: colors.inkSoft,
    fontFamily: fontFamily.body,
    fontSize: textSize.micro - 1,
    fontWeight: '800',
  },
  statusDanger: {
    color: colors.dangerInk,
  },
  statChip: {
    position: 'absolute',
    bottom: spacing.xs,
    width: sizes.seat.statChipWidth,
    height: sizes.seat.statChipHeight,
    paddingHorizontal: spacing.xs,
    borderRadius: radii.xs,
    borderWidth: strokes.thin,
    borderColor: colors.ink,
    backgroundColor: colors.white,
  },
  cardsChip: {
    left: spacing.xs + spacing.xxs,
  },
  scoreChip: {
    left: spacing.xs + sizes.seat.statChipWidth + spacing.xs,
  },
  statLabel: {
    color: colors.inkSoft,
    fontFamily: fontFamily.body,
    fontSize: textSize.micro - 1,
    fontWeight: '900',
  },
  statValue: {
    color: colors.ink,
    fontFamily: fontFamily.display,
    fontSize: textSize.caption,
    marginTop: -spacing.xxs,
  },
});
