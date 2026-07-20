import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider,
} from "@react-navigation/native";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import "react-native-reanimated";
import AsyncStorage from "@react-native-async-storage/async-storage";

import { useState, useEffect, createContext, useContext } from "react";

import {
  type UserStatus,
  defaultStatus,
  type LayoutContextTypes,
} from "@/utility/types";
import { storageKey } from "@/utility/config";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { ActivityIndicator, View } from "react-native";

export const unstable_settings = {
  anchor: "(tabs)",
};

const LayoutContext = createContext<LayoutContextTypes | undefined>(undefined);

export default function RootLayout() {
  const [userState, setUserState] = useState<UserStatus>(defaultStatus);
  const [isLoading, setIsLoading] = useState(true);

  const colorScheme = useColorScheme();

  // Load saved data asynchronously on mount
  useEffect(() => {
    async function loadStoredData() {
      try {
        const savedData = await AsyncStorage.getItem(storageKey);
        if (savedData) {
          setUserState(JSON.parse(savedData));
        }
      } catch (error) {
        console.error("Failed to load storage", error);
      } finally {
        setIsLoading(false);
      }
    }
    loadStoredData();
  }, []);

  // Save data whenever userState changes (simulating localStorage behavior)
  useEffect(() => {
    if (!isLoading) {
      AsyncStorage.setItem(storageKey, JSON.stringify(userState)).catch((err) =>
        console.error("Failed to save storage", err),
      );
    }
  }, [userState, isLoading]);

  // Block rendering until the stored state is resolved
  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  // Wrap the Slot (which acts as your Router Outlet) in the Context Provider
  return (
    <LayoutContext.Provider value={{ userState, setUserState }}>
      <ThemeProvider value={colorScheme === "dark" ? DarkTheme : DefaultTheme}>
        <Stack>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen
            name="modal"
            options={{ presentation: "modal", title: "Modal" }}
          />
        </Stack>
        <StatusBar style="auto" />
      </ThemeProvider>
    </LayoutContext.Provider>
  );
}

// Custom hook to easily consume this state in child screens
export function useLayoutContext() {
  const context = useContext(LayoutContext);
  if (!context)
    throw new Error("useLayoutContext must be used within a RootLayout");
  return context;
}
