import React, { useState } from "react";
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  Pressable,
  FlatList,
} from "react-native";
import { useRouter, Href } from "expo-router";
// Adjust this path to wherever you placed your root layout's custom hook
import { useLayoutContext } from "@/app/_layout";
import LevelBar from "@/components/LevelBar/LevelBar";

function SkillPage() {
  // 1. Swap React Router context hook for our custom layout context hook
  const { userState, setUserState } = useLayoutContext();
  const router = useRouter();

  const [inputText, setInputText] = useState("");

  const addProficiency = () => {
    if (!inputText.trim()) return;

    const updatedState = {
      ...userState,
      skills: { ...userState.skills, [inputText]: 0 },
    };
    setUserState(updatedState);

    // Note: We removed localStorage.setItem here because the useEffect
    // hook inside your app/_layout.tsx handles auto-saving to AsyncStorage
    // whenever userState changes.

    setInputText("");
  };

  const handleHomeNavigation = () => {
    router.push("/" as Href);
  };

  return (
    <View style={styles.gameScreenOverlay}>
      <View style={styles.gameStatusContainer}>
        {/* Input & Controls Section */}
        <View style={styles.controlsRow}>
          <TextInput
            style={[styles.jrpgInput, styles.skillInput]}
            value={inputText}
            onChangeText={setInputText} // React Native passes the raw string directly
            placeholder="Type skill..."
            placeholderTextColor="#888"
          />

          <Pressable style={styles.jrpgButton} onPress={addProficiency}>
            <Text style={styles.buttonText}>Add</Text>
          </Pressable>

          <Pressable style={styles.jrpgButton} onPress={handleHomeNavigation}>
            <Text style={styles.buttonText}>Return</Text>
          </Pressable>
        </View>

        {/* 2. Swap <ul> map for FlatList (Optimized list rendering for mobile) */}
        <FlatList
          data={Object.entries(userState.skills)}
          keyExtractor={([skillName]) => skillName}
          contentContainerStyle={styles.skillGridContainer}
          renderItem={({ item: [skillName, skillExperience] }) => (
            <LevelBar
              skillName={skillName}
              skillExperience={skillExperience}
              userState={userState}
              setUserState={setUserState}
              className="skill-name" // Kept prop if LevelBar uses it internally
            />
          )}
        />
      </View>
    </View>
  );
}

// 3. Replaces SkillPage.css styling rules
const styles = StyleSheet.create({
  gameScreenOverlay: {
    flex: 1,
    backgroundColor: "#000", // Adapt based on your JRPG overlay theme
  },
  gameStatusContainer: {
    flex: 1,
    padding: 16,
    // Add font family styling here globally if your custom JRPG font (vt323) is loaded in Expo
  },
  controlsRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
  },
  jrpgInput: {
    flex: 1,
    borderWidth: 2,
    borderColor: "#fff",
    backgroundColor: "#111",
    color: "#fff",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 4,
    fontSize: 16,
  },
  skillInput: {
    marginRight: 8,
  },
  jrpgButton: {
    backgroundColor: "#222",
    borderWidth: 2,
    borderColor: "#fff",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 4,
    marginLeft: 6,
    justifyContent: "center",
    alignItems: "center",
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  skillGridContainer: {
    paddingVertical: 10,
  },
});

export default SkillPage;
