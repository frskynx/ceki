import type { CardId, PublicSeatView } from '@ceki/engine';
import type { RoomSeatView } from '@ceki/shared';
import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { id } from '../../i18n/id';
import { colors, elevation, fontFamily, radii, sizes, spacing, strokes, textSize, touch } from '../../theme/tokens';
import { useReducedMotion } from '../../hooks/use-reduced-motion';
import { GameIcon } from '../GameIcon';
import { PlayingCard } from './PlayingCard';

interface TableBarProps {
  seats: readonly RoomSeatView[];
  players: readonly PublicSeatView[];
  viewerSeat: number | null;
}

const SEAT_COLORS = [colors.seatYellow, colors.seatRed, colors.seatLime, colors.seatBlue];

function TableGroup({ cards }: { cards: readonly CardId[] }) {
  return (
    <View style={styles.group}>
      {cards.map((card) => (
        <PlayingCard key={card} card={card} size="table" />
      ))}
    </View>
  );
}

export function TableBar({ seats, players, viewerSeat }: TableBarProps) {
  const [open, setOpen] = useState(false);
  const reducedMotion = useReducedMotion();
  const ownPlayer = players.find((player) => player.seat === viewerSeat) ?? null;
  const ownPending = ownPlayer?.pending ?? [];
  const subtitle = ownPending.length > 0 ? id.game.comboActive : id.game.tableAllCombos(seats.length);

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${id.game.tableSheetTitle}. ${subtitle}`}
        onPress={() => setOpen(true)}
        style={({ pressed }) => [styles.bar, pressed && styles.pressed]}
      >
        <View style={styles.barHeading}>
          <Text style={styles.barLabel}>{id.game.tableBar}</Text>
          <Text style={styles.barSubtitle} numberOfLines={1}>{subtitle}</Text>
        </View>
        <View style={styles.seatPills}>
          {seats.map((seat) => {
            const player = players.find((candidate) => candidate.seat === seat.seat);
            const isSelf = seat.seat === viewerSeat;
            return (
              <View key={seat.seat} style={styles.seatPill}>
                <View style={[styles.pillAvatar, { backgroundColor: SEAT_COLORS[seat.seat % SEAT_COLORS.length] ?? colors.seatBlue }]}>
                  <Text style={styles.pillAvatarText}>{seat.name.slice(0, 1).toLocaleUpperCase()}</Text>
                </View>
                <Text numberOfLines={1} style={styles.pillName}>{isSelf ? id.game.you : seat.name}</Text>
                <Text style={styles.pillCount}>{player?.table.flat().length ?? 0}</Text>
              </View>
            );
          })}
        </View>
        <Text style={styles.viewLink}>{id.game.view}</Text>
      </Pressable>
      <Modal transparent animationType={reducedMotion ? 'none' : 'fade'} visible={open} onRequestClose={() => setOpen(false)}>
        <View style={styles.overlay} accessibilityViewIsModal>
          <Pressable
            accessibilityLabel={id.game.tableSheetClose}
            accessibilityRole="button"
            onPress={() => setOpen(false)}
            style={StyleSheet.absoluteFill}
          />
          <View style={styles.sheet}>
            <View style={styles.sheetHeader}>
              <View style={styles.sheetTitleGroup}>
                <Text accessibilityRole="header" style={styles.sheetTitle}>{id.game.tableSheetTitle}</Text>
                <Text style={styles.sheetCaption}>{id.game.tableSheetCaption}</Text>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={id.game.tableSheetClose}
                onPress={() => setOpen(false)}
                style={styles.closeButton}
              >
                <GameIcon name="chevron" size={16} color={colors.ink} />
              </Pressable>
            </View>
            <ScrollView style={styles.sheetList} contentContainerStyle={styles.sheetListContent} nestedScrollEnabled>
              {seats.map((seat) => {
                const player = players.find((candidate) => candidate.seat === seat.seat);
                const finalGroups = player?.table ?? [];
                const pending = seat.seat === viewerSeat ? player?.pending ?? [] : [];
                const noCombo = finalGroups.length === 0 && pending.length === 0;
                return (
                  <View key={seat.seat} style={styles.row}>
                    <View style={styles.rowTag}>
                      <View style={[styles.rowAvatar, { backgroundColor: SEAT_COLORS[seat.seat % SEAT_COLORS.length] ?? colors.seatBlue }]}>
                        <Text style={styles.rowAvatarText}>{seat.name.slice(0, 1).toLocaleUpperCase()}</Text>
                      </View>
                      <Text numberOfLines={1} style={styles.rowName}>
                        {seat.seat === viewerSeat ? id.game.you : seat.name}
                      </Text>
                    </View>
                    <View style={styles.rowContent}>
                      {noCombo && (
                        <Text style={styles.emptyCombo}>{id.game.tableEmptyCombo(seat.name)}</Text>
                      )}
                      {finalGroups.length > 0 && (
                        <View style={styles.groupWrap}>
                          {finalGroups.map((group, index) => (
                            <TableGroup key={`${seat.seat}-${index}`} cards={group} />
                          ))}
                        </View>
                      )}
                      {pending.length > 0 && (
                        <View style={styles.pendingBox}>
                          <Text style={styles.pendingLabel}>{id.game.pendingLabel}</Text>
                          <View style={styles.groupWrap}>
                            {pending.map((group, index) => (
                              <TableGroup key={`pending-${index}`} cards={group} />
                            ))}
                          </View>
                        </View>
                      )}
                    </View>
                  </View>
                );
              })}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  bar: {
    minHeight: spacing.sixty,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderWidth: strokes.control,
    borderColor: colors.ink,
    borderRadius: radii.control,
    backgroundColor: colors.cream,
    elevation: elevation.control,
    gap: spacing.xxs,
  },
  pressed: {
    transform: [{ translateY: spacing.xxs }],
  },
  barHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  barLabel: {
    color: colors.ink,
    fontFamily: fontFamily.display,
    fontSize: textSize.micro,
  },
  barSubtitle: {
    flex: 1,
    color: colors.inkSoft,
    fontFamily: fontFamily.body,
    fontSize: textSize.micro,
    fontWeight: '800',
  },
  seatPills: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  seatPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xxs,
    paddingHorizontal: spacing.xxs,
    borderRadius: radii.pill,
    backgroundColor: colors.yellowPale,
  },
  pillAvatar: {
    width: spacing.lg,
    height: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.pill,
  },
  pillAvatarText: {
    color: colors.ink,
    fontFamily: fontFamily.display,
    fontSize: textSize.micro - 2,
  },
  pillName: {
    flex: 1,
    color: colors.ink,
    fontFamily: fontFamily.body,
    fontSize: textSize.micro - 1,
    fontWeight: '800',
  },
  pillCount: {
    color: colors.ink,
    fontFamily: fontFamily.display,
    fontSize: textSize.caption,
  },
  viewLink: {
    position: 'absolute',
    top: spacing.xs,
    right: spacing.sm,
    color: colors.royalDeep,
    fontFamily: fontFamily.body,
    fontSize: textSize.micro,
    fontWeight: '900',
  },
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: colors.scrim,
  },
  sheet: {
    marginHorizontal: spacing.sm,
    marginBottom: spacing.lg,
    padding: spacing.md,
    maxHeight: '60%',
    borderWidth: strokes.panel,
    borderColor: colors.ink,
    borderRadius: radii.panel,
    backgroundColor: colors.cream,
    elevation: elevation.panel,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  sheetTitleGroup: {
    flex: 1,
  },
  sheetTitle: {
    color: colors.ink,
    fontFamily: fontFamily.display,
    fontSize: textSize.section,
  },
  sheetCaption: {
    color: colors.inkSoft,
    fontFamily: fontFamily.body,
    fontSize: textSize.micro,
    fontWeight: '700',
  },
  closeButton: {
    width: touch.minimum,
    height: touch.minimum,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: strokes.control,
    borderColor: colors.ink,
    borderRadius: radii.pill,
    backgroundColor: colors.creamDeep,
  },
  sheetList: {
    maxHeight: sizes.tableSheet.listHeight + spacing.xl,
  },
  sheetListContent: {
    gap: spacing.sm,
    paddingBottom: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingVertical: spacing.xs,
    borderTopWidth: strokes.thin,
    borderColor: colors.line,
  },
  rowTag: {
    width: 52,
    alignItems: 'center',
    gap: spacing.xxs,
  },
  rowAvatar: {
    width: spacing.xl,
    height: spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.pill,
    borderWidth: strokes.thin,
    borderColor: colors.ink,
  },
  rowAvatarText: {
    color: colors.ink,
    fontFamily: fontFamily.display,
    fontSize: textSize.caption,
  },
  rowName: {
    color: colors.ink,
    fontFamily: fontFamily.body,
    fontSize: textSize.micro,
    fontWeight: '900',
    textAlign: 'center',
  },
  rowContent: {
    flex: 1,
    gap: spacing.xs,
  },
  emptyCombo: {
    color: colors.inkSoft,
    fontFamily: fontFamily.body,
    fontSize: textSize.micro,
    fontWeight: '700',
  },
  groupWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  group: {
    flexDirection: 'row',
    gap: spacing.xxs,
  },
  pendingBox: {
    padding: spacing.xs,
    borderWidth: strokes.thin,
    borderStyle: 'dashed',
    borderColor: colors.orangeDeep,
    borderRadius: radii.xs,
    backgroundColor: colors.pendingFill,
  },
  pendingLabel: {
    color: colors.orangeDeep,
    fontFamily: fontFamily.body,
    fontSize: textSize.micro - 1,
    fontWeight: '900',
    marginBottom: spacing.xxs,
  },
});
