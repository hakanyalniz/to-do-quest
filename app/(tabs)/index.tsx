import React from "react";
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  Alert,
  ScrollView,
} from "react-native";
import { useRouter } from "expo-router";

// Keep your original imports
import UserLogin from "@/components/UserLogin/UserLogin";
import PopUp from "@/components/PopUp/PopUp";
import LevelBar from "@/components/LevelBar/LevelBar";
import { exportLocalStorage, importLocalStorage } from "@/utility/helpers";
import { defaultStatus } from "@/utility/types";

import * as DocumentPicker from "expo-document-picker";
import { File } from "expo-file-system"; // Import the new File class

import { useLayoutContext } from "../_layout";

// Note: Replace this import with your chosen global state or Context hook.
// Since React Native doesn't use "Outlets" like React Router, standard React Context is used instead.
// import { useUser } from "../src/context/UserContext";

export default function Home() {
  const { userState, setUserState } = useLayoutContext();
  const router = useRouter();

  const deleteProfile = () => {
    Alert.alert(
      "Confirm Log Out",
      "Are you sure you want to log out (please save before doing this)?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Log Out",
          style: "destructive",
          onPress: () => {
            // Replace localStorage with your chosen mobile storage solution (e.g., AsyncStorage)
            // await AsyncStorage.removeItem(storageKey);
            setUserState(defaultStatus);
          },
        },
      ],
    );
  };

  const handleExportingLocalStorage = () => {
    Alert.alert("Save Profile", "Do you want to save your profile?", [
      { text: "Cancel", style: "cancel" },
      { text: "Save", onPress: () => exportLocalStorage() },
    ]);
  };

  const handleImportingLocalStorage = async () => {
    // On mobile, you can't use a hidden HTML file picker.
    // Instead, trigger the native OS file picker programmatically:
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: "application/json",
        copyToCacheDirectory: true, // Guarantees a local file URI we can read
      });

      // Handle user cancellation safely based on Expo's return type
      if (result.canceled || !result.assets || result.assets.length === 0) {
        return;
      }

      // Extract the local file URI from the selected asset
      const fileUri = result.assets[0].uri;

      const fileInstance = new File(fileUri);

      const fileContent = await fileInstance.text();

      const importedData = JSON.parse(fileContent);

      //  Basic runtime validation to ensure the JSON structure is correct
      if (
        importedData &&
        typeof importedData === "object" &&
        "skills" in importedData
      ) {
        setUserState(importedData);
      } else {
        console.warn("Imported file does not match the expected state schema.");
      }
    } catch (error) {
      console.error("Error reading file", error);
    }
  };

  const handleSkillPageNavigation = () => {
    router.push("/(tabs)/skills/index");
  };

  if (userState.name === "DEFAULT_NAME") {
    return <UserLogin updateUser={setUserState} />;
  }

  return (
    <ScrollView contentContainerStyle={styles.scrollContainer}>
      <View style={styles.gameScreenOverlay}>
        <View style={styles.gameStatusContainer}>
          <PopUp title="Help Menu" helpTextOption={1} />

          <View style={styles.gameTopBar}>
            <View style={styles.buttonGroup}>
              <TouchableOpacity
                style={styles.jrpgButton}
                onPress={handleExportingLocalStorage}
              >
                <Text style={styles.buttonText}>Save</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.jrpgButton}
                onPress={handleImportingLocalStorage}
              >
                <Text style={styles.buttonText}>Load</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.buttonGroup}>
              <TouchableOpacity
                style={[styles.buttonStyle, styles.defaultButton]}
              >
                <Text style={styles.buttonText}>?</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.buttonStyle, styles.exitButton]}
                onPress={deleteProfile}
              >
                <Text style={styles.buttonText}>X</Text>
              </TouchableOpacity>
            </View>
          </View>

          <Text style={styles.label}>Status</Text>
          <Text style={styles.statusText}>{userState.name}</Text>
          <Text style={styles.levelText}>Level {userState.level}</Text>

          <View style={styles.navigationContainer}>
            <TouchableOpacity
              style={styles.jrpgButton}
              onPress={handleSkillPageNavigation}
            >
              <Text style={styles.buttonText}>Show Skill Page</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.skillGridContainer}>
            {Object.entries(userState.skills).map(
              ([skillName, skillExperience], key) => {
                return (
                  userState.schedule?.[skillName] === 1 && (
                    <LevelBar
                      skillName={skillName}
                      skillExperience={skillExperience}
                      userState={userState}
                      setUserState={setUserState}
                      key={key}
                    />
                  )
                );
              },
            )}
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollContainer: {
    flexGrow: 1,
  },
  gameScreenOverlay: {
    flex: 1,
    backgroundColor: "#000",
    padding: 16,
  },
  gameStatusContainer: {
    flex: 1,
  },
  gameTopBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  buttonGroup: {
    flexDirection: "row",
    gap: 10,
  },
  jrpgButton: {
    backgroundColor: "#333",
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: "#fff",
  },
  buttonStyle: {
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 4,
    borderWidth: 2,
  },
  defaultButton: {
    backgroundColor: "#444",
    borderColor: "#fff",
  },
  exitButton: {
    backgroundColor: "#800",
    borderColor: "#f00",
  },
  buttonText: {
    color: "#fff",
    fontFamily: "vt323-regular", // Ensure you load this font in your root layout
    fontSize: 16,
    textAlign: "center",
  },
  label: {
    color: "#aaa",
    fontSize: 14,
    fontFamily: "vt323-regular",
  },
  statusText: {
    color: "#fff",
    fontSize: 24,
    fontFamily: "vt323-regular",
    marginBottom: 5,
  },
  levelText: {
    color: "#0f0",
    fontSize: 18,
    fontFamily: "vt323-regular",
    marginBottom: 15,
  },
  navigationContainer: {
    marginVertical: 15,
  },
  skillGridContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
});
