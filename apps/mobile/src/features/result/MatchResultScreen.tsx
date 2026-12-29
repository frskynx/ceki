import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { ActionButton } from '../../components/ActionButton';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { GameIcon, type IconName } from '../../components/GameIcon';
import { Screen } from '../../components/Screen';
import { id } from '../../i18n/id';
import { colors, fontFamily, radii, sizes, spacing, strokes, textSize, touch } from '../../theme/tokens';
import type { ResultModel } from './model';
import { ResultDetail } from './ResultDetail';
import { ResultSummary } from './ResultSummary';

type ResultTab = 'summary' | 'detail';

export interface ResultReadySeat {
  seat: number;
  name: string;
  readyNext: boolean;
}

interface ResultPrimaryAction {
  label: string;
  onPress: () => void;
  disabled?: boolean;
}

interface MatchResultScreenProps {
  model: ResultModel;
  primaryAction?: ResultPrimaryAction | undefined;
  readySeats?: readonly ResultReadySeat[] | undefined;
  countdownSeconds?: number | null | undefined;
  onExit: () => void;
  exitLabel?: string | undefined;
  exitVariant?: 'secondary' | 'danger' | undefined;
  exitTitle?: string | undefined;
  exitBody?: string | undefined;
  errorMessage?: string | undefined;
  testID?: string | undefined;
}

function reasonDetails(model: ResultModel): { label: string; icon: IconName; background: string } {
  if (model.endReason === 'ceki') {
    return { label: id.result.reasonCeki, icon: 'check', background: colors.limeLight };
  }
  if (model.endReason === 'explosion') {
    return { label: id.result.reasonExplosion, icon: 'warning', background: colors.dangerBg };
  }
  return { label: id.result.reasonDeckEmpty, icon: 'crown', background: colors.yellowLight };
}

export function MatchResultScreen({
  model,
  primaryAction,
  readySeats,
  countdownSeconds,
  onExit,
  exitLabel,
  exitVariant,
  exitTitle,
  exitBody,
  errorMessage,
  testID = 'match-result',
}: MatchResultScreenProps) {
  const [tab, setTab] = useState<ResultTab>('summary');
  const [exitVisible, setExitVisible] = useState(false);
  const reason = reasonDetails(model);
  const resolvedExitLabel = exitLabel ?? (model.finished ? id.result.exitFinished : id.result.exitMatch);
  const resolvedExitVariant = exitVariant ?? (model.finished ? 'danger' : 'secondary');

  return (
    <Screen>
      <View testID={testID} style={styles.root}>
        <View style={styles.headerRow}>
          <Text accessibilityRole="header" style={styles.title}>{id.result.title}</Text>
          <View
            accessible
            accessibilityLabel={`${id.result.causeLabel}: ${reason.label}`}
            style={[styles.reasonPill, { backgroundColor: reason.background }]}
          >
            <GameIcon name={reason.icon} size={12} color={colors.ink} />
            <Text numberOfLines={1} style={styles.reasonText}>{reason.label}</Text>
          </View>
        </View>
        <Text style={styles.meta}>{id.result.matchMeta(model.matchIndex, model.targetScore)}</Text>

        <View accessibilityRole="tablist" style={styles.tabs}>
          <Pressable
            accessibilityRole="tab"
            accessibilityLabel={id.result.tabSummary}
            accessibilityState={{ selected: tab === 'summary' }}
            onPress={() => setTab('summary')}
            style={[styles.tab, tab === 'summary' ? styles.tabActive : styles.tabIdle]}
          >
            <Text style={styles.tabText}>{id.result.tabSummary}</Text>
          </Pressable>
          <Pressable
            accessibilityRole="tab"
            accessibilityLabel={id.result.tabDetail}
            accessibilityState={{ selected: tab === 'detail' }}
            onPress={() => setTab('detail')}
            style={[styles.tab, tab === 'detail' ? styles.tabActive : styles.tabIdle]}
          >
            <Text style={styles.tabText}>{id.result.tabDetail}</Text>
          </Pressable>
        </View>

        {tab === 'summary' ? <ResultSummary model={model} /> : <ResultDetail model={model} />}

        {!model.finished && readySeats !== undefined && readySeats.length > 0 && (
          <View style={styles.readyCard}>
            <Text style={styles.readyTitle}>{id.result.readyTitle}</Text>
            {readySeats.map((seat) => {
              const status = seat.readyNext ? id.result.ready : id.result.notReady;
              return (
                <View
                  key={seat.seat}
                  accessible
                  accessibilityLabel={id.result.readySeatA11y(seat.name, status)}
                  style={styles.readyRow}
                >
                  <Text numberOfLines={1} style={styles.readyName} accessibilityLabel={seat.name}>{seat.name}</Text>
                  <View style={[styles.readyPill, seat.readyNext ? styles.readyPillYes : styles.readyPillNo]}>
                    {seat.readyNext && <GameIcon name="check" size={10} color={colors.ink} />}
                    <Text style={styles.readyPillText}>{status}</Text>
                  </View>
                </View>
              );
            })}
          </View>
        )}

        {!model.finished && countdownSeconds !== null && countdownSeconds !== undefined && countdownSeconds > 0 && (
          <Text accessibilityLiveRegion="polite" style={styles.countdown}>
            {id.result.nextMatchCountdown(countdownSeconds)}
          </Text>
        )}

        {!!errorMessage && (
          <Text accessibilityRole="alert" accessibilityLiveRegion="assertive" style={styles.error}>
            {errorMessage}
          </Text>
        )}

        <View style={styles.actions}>
          {primaryAction !== undefined && (
            <ActionButton
              label={primaryAction.label}
              onPress={primaryAction.onPress}
              disabled={primaryAction.disabled ?? false}
            />
          )}
          <ActionButton
            label={resolvedExitLabel}
            onPress={() => setExitVisible(true)}
            variant={resolvedExitVariant}
          />
        </View>
      </View>
      <ConfirmDialog
        visible={exitVisible}
        title={exitTitle ?? id.result.exitTitle}
        body={exitBody ?? id.result.exitBody}
        confirmLabel={id.result.exitConfirm}
        onCancel={() => setExitVisible(false)}
        onConfirm={() => {
          setExitVisible(false);
          onExit();
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  root: {
    gap: spacing.md,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  title: {
    flex: 1,
    color: colors.ink,
    fontFamily: fontFamily.display,
    fontSize: textSize.title,
  },
  reasonPill: {
    minHeight: touch.minimum,
    minWidth: sizes.result.reasonPillMinWidth,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    borderWidth: strokes.control,
    borderColor: colors.ink,
    borderRadius: radii.pill,
  },
  reasonText: {
    color: colors.ink,
    fontFamily: fontFamily.body,
    fontSize: textSize.caption,
    fontWeight: '900',
  },
  meta: {
    color: colors.inkSoft,
    fontFamily: fontFamily.body,
    fontSize: textSize.caption,
    fontWeight: '800',
  },
  tabs: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  tab: {
    flex: 1,
    minHeight: touch.minimum,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.sm,
    borderWidth: strokes.control,
    borderColor: colors.ink,
    borderRadius: radii.tab,
  },
  tabActive: {
    backgroundColor: colors.yellow,
  },
  tabIdle: {
    backgroundColor: colors.tabIdle,
  },
  tabText: {
    color: colors.ink,
    fontFamily: fontFamily.display,
    fontSize: textSize.caption,
  },
  readyCard: {
    gap: spacing.xs,
    padding: spacing.md,
    borderWidth: strokes.control,
    borderColor: colors.ink,
    borderRadius: radii.resultCard,
    backgroundColor: colors.cream,
  },
  readyTitle: {
    color: colors.ink,
    fontFamily: fontFamily.display,
    fontSize: textSize.body,
  },
  readyRow: {
    minHeight: touch.minimum,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  readyName: {
    flex: 1,
    color: colors.ink,
    fontFamily: fontFamily.body,
    fontSize: textSize.caption,
    fontWeight: '800',
  },
  readyPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xxs,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderWidth: strokes.thin,
    borderColor: colors.ink,
    borderRadius: radii.pill,
  },
  readyPillYes: {
    backgroundColor: colors.limeLight,
  },
  readyPillNo: {
    backgroundColor: colors.disabledBg,
  },
  readyPillText: {
    color: colors.ink,
    fontFamily: fontFamily.body,
    fontSize: textSize.caption,
    fontWeight: '800',
  },
  countdown: {
    color: colors.ink,
    fontFamily: fontFamily.body,
    fontSize: textSize.caption,
    fontWeight: '900',
    textAlign: 'center',
  },
  error: {
    color: colors.dangerInk,
    fontFamily: fontFamily.body,
    fontSize: textSize.caption,
    fontWeight: '800',
    textAlign: 'center',
  },
  actions: {
    gap: spacing.sm,
  },
});
