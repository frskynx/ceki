import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, StyleSheet, Text, View } from 'react-native';

import { secondsRemainingFromDeadline } from '../../api/server-view';
import { id } from '../../i18n/id';
import { colors, fontFamily, radii, spacing, strokes, textSize, sizes, motion } from '../../theme/tokens';
import { GameIcon } from '../GameIcon';

interface TimerBadgeProps {
  deadlineAt: string | null;
  serverTime: string;
  receivedAt: number;
  compact?: boolean;
}

const ANNOUNCE_THRESHOLDS = [60, 30, 10, 5, 0];

export function TimerBadge({ deadlineAt, serverTime, receivedAt, compact = false }: TimerBadgeProps) {
  const [nowMs, setNowMs] = useState(() => Date.now());
  const previousSeconds = useRef<number | null>(null);

  useEffect(() => {
    setNowMs(Date.now());
  }, [deadlineAt, serverTime, receivedAt]);

  useEffect(() => {
    if (deadlineAt === null) return;
    const timer = setInterval(() => setNowMs(Date.now()), motion.timerTick);
    return () => clearInterval(timer);
  }, [deadlineAt]);

  const seconds = secondsRemainingFromDeadline(deadlineAt, serverTime, receivedAt, nowMs);

  useEffect(() => {
    if (deadlineAt === null) {
      previousSeconds.current = null;
      return;
    }
    const previous = previousSeconds.current;
    previousSeconds.current = seconds;
    if (previous === null || previous <= seconds) return;
    const crossed = ANNOUNCE_THRESHOLDS.find((threshold) => previous > threshold && seconds <= threshold);
    if (crossed !== undefined && typeof AccessibilityInfo.announceForAccessibility === 'function') {
      AccessibilityInfo.announceForAccessibility(id.game.timerAnnounce(seconds));
    }
  }, [deadlineAt, seconds]);

  if (deadlineAt === null) return null;
  const urgent = seconds <= 10;

  return (
    <View
      accessible
      accessibilityLabel={id.game.timerA11y(seconds)}
      style={[
        styles.badge,
        compact ? styles.badgeCompact : styles.badgeTop,
        urgent && styles.urgent,
      ]}
    >
      <GameIcon name="timer" size={compact ? 12 : 14} color={urgent ? colors.dangerInk : colors.ink} />
      <Text style={[styles.text, urgent && styles.urgentText]} numberOfLines={1}>
        {id.game.timerShort(seconds)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xxs,
    borderWidth: strokes.control,
    borderColor: colors.ink,
    borderRadius: radii.pill,
    backgroundColor: colors.cream,
  },
  badgeTop: {
    width: sizes.topBar.timerWidth,
    height: sizes.topBar.pillHeight,
  },
  badgeCompact: {
    height: sizes.sheet.comboCaptionHeight,
    paddingHorizontal: spacing.sm,
  },
  urgent: {
    backgroundColor: colors.dangerBg,
    borderColor: colors.dangerInk,
  },
  text: {
    color: colors.ink,
    fontFamily: fontFamily.mono,
    fontSize: textSize.micro,
    fontWeight: '700',
  },
  urgentText: {
    color: colors.dangerInk,
  },
});
