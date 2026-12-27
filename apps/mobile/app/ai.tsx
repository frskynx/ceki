import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { ActionButton } from '../src/components/ActionButton';
import { Panel, Screen } from '../src/components/Screen';
import { id } from '../src/i18n/id';
import { colors, elevation, fontFamily, radii, spacing, strokes, textSize, touch } from '../src/theme/tokens';

type PlayerCount = 3 | 4;
const playerCounts: readonly PlayerCount[] = [3, 4];

export default function AIRoute() {
  const [playerCount, setPlayerCount] = useState<PlayerCount>(3);

  return (
    <Screen>
      <Text accessibilityRole="header" style={styles.title}>{id.ai.title}</Text>
      <Panel>
        <Text style={styles.description}>{id.ai.description}</Text>
        <Text style={styles.label}>{id.ai.playerCount}</Text>
        <View style={styles.options}>
          {playerCounts.map((count) => {
            const selected = playerCount === count;
            return (
              <Pressable
                key={count}
                accessibilityRole="radio"
                accessibilityLabel={id.ai.players(count)}
                accessibilityState={{ checked: selected }}
                onPress={() => setPlayerCount(count)}
                style={({ pressed }) => [styles.option, selected && styles.selected, pressed && styles.pressed]}
              >
                <Text style={styles.optionText}>{id.ai.players(count)}</Text>
              </Pressable>
            );
          })}
        </View>
      </Panel>
      <ActionButton label={id.common.back} onPress={() => router.back()} variant="secondary" />
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: {
    color: colors.ink,
    fontFamily: fontFamily.display,
    fontSize: textSize.title,
    textAlign: 'center',
  },
  description: {
    color: colors.inkSoft,
    fontFamily: fontFamily.body,
    fontSize: textSize.body,
    textAlign: 'center',
  },
  label: {
    color: colors.ink,
    fontFamily: fontFamily.body,
    fontSize: textSize.body,
    fontWeight: '800',
  },
  options: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  option: {
    flex: 1,
    minHeight: touch.minimum,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    borderWidth: strokes.control,
    borderColor: colors.ink,
    borderRadius: radii.control,
    backgroundColor: colors.cream,
    elevation: elevation.control,
  },
  selected: {
    backgroundColor: colors.yellowLight,
  },
  optionText: {
    color: colors.ink,
    fontFamily: fontFamily.body,
    fontSize: textSize.button,
    fontWeight: '800',
  },
  pressed: {
    elevation: 0,
    transform: [{ translateY: spacing.xxs }],
  },
});
