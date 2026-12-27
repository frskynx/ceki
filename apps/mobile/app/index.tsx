import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { AccessibilityInfo, StyleSheet, Text, View } from 'react-native';

import { ActionButton } from '../src/components/ActionButton';
import { Panel, Screen } from '../src/components/Screen';
import { id } from '../src/i18n/id';
import { useApp } from '../src/state/app-context';
import { colors, fontFamily, motion, radii, spacing, textSize } from '../src/theme/tokens';

type StartupStage = 'intro' | 'connecting' | 'failed';

export default function StartupRoute() {
  const [stage, setStage] = useState<StartupStage>('intro');
  const { initialized, connected, retryConnection } = useApp();

  useEffect(() => {
    let mounted = true;
    let timer: ReturnType<typeof setTimeout> | null = null;
    AccessibilityInfo.isReduceMotionEnabled().then((reducedMotion) => {
      if (!mounted) return;
      if (reducedMotion) {
        setStage('connecting');
      } else {
        timer = setTimeout(() => setStage('connecting'), motion.intro);
      }
    }).catch(() => {
      if (mounted) timer = setTimeout(() => setStage('connecting'), motion.intro);
    });
    return () => {
      mounted = false;
      if (timer !== null) clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    if (stage !== 'connecting' || !initialized) return;
    if (connected) router.replace('/menu');
    else setStage('failed');
  }, [connected, initialized, stage]);

  if (stage === 'intro') {
    return (
      <Screen>
        <View style={styles.skip}>
          <ActionButton label={id.startup.skip} onPress={() => setStage('connecting')} variant="secondary" />
        </View>
        <Panel style={styles.introPanel}>
          <Text accessibilityRole="header" style={styles.wordmark}>CEKI!</Text>
          <Text style={styles.cards}>A♠　7♥　K♦</Text>
          <Text style={styles.tagline}>{id.startup.tagline}</Text>
        </Panel>
      </Screen>
    );
  }

  if (stage === 'connecting') {
    return (
      <Screen>
        <Panel>
          <Text accessibilityRole="header" style={styles.title}>{id.startup.connecting}</Text>
          <Text style={styles.body}>{id.startup.checkingSession}</Text>
          <View accessibilityRole="progressbar" accessibilityLabel={id.startup.checkingSession} style={styles.progressTrack}>
            <View style={styles.progressFill} />
          </View>
        </Panel>
      </Screen>
    );
  }

  return (
    <Screen>
      <Panel>
        <Text accessibilityRole="header" style={styles.title}>{id.startup.failedTitle}</Text>
        <Text style={styles.body}>{id.startup.failedBody}</Text>
        <ActionButton label={id.common.retry} onPress={() => {
          setStage('connecting');
          void retryConnection();
        }} variant="secondary" />
        <ActionButton label={id.startup.enterMenu} onPress={() => router.replace('/menu')} />
      </Panel>
    </Screen>
  );
}

const styles = StyleSheet.create({
  skip: {
    alignSelf: 'flex-end',
  },
  introPanel: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '58%',
    backgroundColor: colors.creamDeep,
  },
  wordmark: {
    color: colors.royal,
    fontFamily: fontFamily.display,
    fontSize: textSize.display,
    textShadowColor: colors.ink,
    textShadowOffset: { width: spacing.xxs, height: spacing.xs },
    textShadowRadius: spacing.xxs,
  },
  cards: {
    marginVertical: spacing.xl,
    color: colors.ink,
    fontFamily: fontFamily.mono,
    fontSize: textSize.title,
  },
  tagline: {
    color: colors.ink,
    fontFamily: fontFamily.body,
    fontSize: textSize.body,
    fontWeight: '800',
    textAlign: 'center',
  },
  title: {
    color: colors.ink,
    fontFamily: fontFamily.display,
    fontSize: textSize.title,
    textAlign: 'center',
  },
  body: {
    color: colors.inkSoft,
    fontFamily: fontFamily.body,
    fontSize: textSize.body,
    textAlign: 'center',
  },
  progressTrack: {
    height: spacing.md,
    overflow: 'hidden',
    borderRadius: radii.pill,
    backgroundColor: colors.cloudShade,
  },
  progressFill: {
    width: '62%',
    height: '100%',
    borderRadius: radii.pill,
    backgroundColor: colors.royal,
  },
});
