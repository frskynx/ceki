import { render } from '@testing-library/react-native';
import { jest } from '@jest/globals';
import type { ReactNode } from 'react';
import { Stack } from 'expo-router';

import RootLayout from '../../app/_layout';

jest.mock('expo-font', () => ({ useFonts: () => [false, null] }));
jest.mock('expo-router', () => ({ Stack: jest.fn(() => null) }));
jest.mock('react-native-gesture-handler', () => ({
  GestureHandlerRootView: ({ children }: { children: ReactNode }) => <>{children}</>,
}));
jest.mock('react-native-safe-area-context', () => ({
  SafeAreaProvider: ({ children }: { children: ReactNode }) => <>{children}</>,
}));
jest.mock('./app-context', () => ({
  AppProvider: ({ children }: { children: ReactNode }) => <>{children}</>,
}));

describe('native root layout', () => {
  it('keeps navigation available while asynchronous font loading is incomplete', () => {
    render(<RootLayout />);

    expect(jest.mocked(Stack)).toHaveBeenCalled();
  });
});
