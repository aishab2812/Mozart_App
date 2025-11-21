import { useAuth } from "@/contexts/AuthContext";
import { apiClient } from "@/lib/api";
import { Composition, CompositionRequest } from "@/types/api";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { LogOut, Music, Sparkles } from "lucide-react-native";
import React, { useState } from "react";
import {
    ActivityIndicator,
    Alert,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

const STYLES = ["Classical", "Jazz", "Electronic", "Rock", "Ambient", "Hip-Hop"];

export default function ComposeScreen() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const queryClient = useQueryClient();
  const [prompt, setPrompt] = useState("");
  const [selectedStyle, setSelectedStyle] = useState("Classical");
  const [response, setResponse] = useState<Composition | null>(null);

  const composeMutation = useMutation({
    mutationFn: (request: CompositionRequest) => apiClient.createComposition(request),
    onSuccess: (data) => {
      console.log("[Compose] Composition created:", data.id);
      setResponse(data);
      queryClient.invalidateQueries({ queryKey: ["workbench"] });
    },
    onError: (error: any) => {
      console.error("[Compose] Failed:", error.message);
      Alert.alert("Error", error.message || "Failed to create composition");
    },
  });

  const handleCompose = () => {
    if (!prompt.trim()) {
      Alert.alert("Error", "Please enter a prompt");
      return;
    }

    setResponse(null);
    composeMutation.mutate({
      prompt: prompt.trim(),
      style: selectedStyle,
    });
  };

  const handleLogout = async () => {
    Alert.alert("Logout", "Are you sure you want to logout?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Logout",
        style: "destructive",
        onPress: async () => {
          await logout();
          router.replace("/" as any);
        },
      },
    ]);
  };

  return (
    <LinearGradient colors={["#0F0C29", "#302B63", "#24243e"]} style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Hello, {user?.name || "Composer"}</Text>
            <Text style={styles.headerSubtitle}>Create something beautiful</Text>
          </View>
          <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
            <LogOut size={20} color="#fff" />
          </TouchableOpacity>
        </View>

        <View style={styles.composerCard}>
          <View style={styles.cardHeader}>
            <Sparkles size={24} color="#8B7BFF" />
            <Text style={styles.cardTitle}>Compose</Text>
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Describe your composition</Text>
            <TextInput
              style={styles.textArea}
              placeholder="e.g., A peaceful piano melody in the style of Chopin..."
              placeholderTextColor="rgba(255, 255, 255, 0.3)"
              value={prompt}
              onChangeText={setPrompt}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
              editable={!composeMutation.isPending}
            />
          </View>

          <View style={styles.stylesContainer}>
            <Text style={styles.label}>Style</Text>
            <View style={styles.styleChips}>
              {STYLES.map((style) => (
                <TouchableOpacity
                  key={style}
                  style={[
                    styles.styleChip,
                    selectedStyle === style && styles.styleChipActive,
                  ]}
                  onPress={() => setSelectedStyle(style)}
                  disabled={composeMutation.isPending}
                >
                  <Text
                    style={[
                      styles.styleChipText,
                      selectedStyle === style && styles.styleChipTextActive,
                    ]}
                  >
                    {style}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <TouchableOpacity
            style={[
              styles.composeButton,
              composeMutation.isPending && styles.composeButtonDisabled,
            ]}
            onPress={handleCompose}
            disabled={composeMutation.isPending}
            activeOpacity={0.8}
          >
            {composeMutation.isPending ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <>
                <Music size={20} color="#fff" />
                <Text style={styles.composeButtonText}>Compose</Text>
              </>
            )}
          </TouchableOpacity>
        </View>

        {composeMutation.isPending && (
          <View style={styles.loadingCard}>
            <ActivityIndicator size="large" color="#8B7BFF" />
            <Text style={styles.loadingText}>Creating your composition...</Text>
          </View>
        )}

        {response && (
          <View style={styles.responseCard}>
            <View style={styles.responseHeader}>
              <Music size={24} color="#4CAF50" />
              <Text style={styles.responseTitle}>Composition Complete</Text>
            </View>

            <View style={styles.responseContent}>
              <Text style={styles.responseLabel}>Status</Text>
              <Text style={styles.responseValue}>{response.status}</Text>
            </View>

            <View style={styles.responseContent}>
              <Text style={styles.responseLabel}>Style</Text>
              <Text style={styles.responseValue}>{response.style || "N/A"}</Text>
            </View>

            {response.result && (
              <View style={styles.responseContent}>
                <Text style={styles.responseLabel}>Result</Text>
                <Text style={styles.responseValue}>{response.result}</Text>
              </View>
            )}

            <View style={styles.responseFooter}>
              <Text style={styles.responseId}>ID: {response.id.slice(0, 8)}</Text>
              <Text style={styles.responseTime}>
                {new Date(response.createdAt).toLocaleString()}
              </Text>
            </View>
          </View>
        )}
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
    paddingHorizontal: 20,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 60,
    marginBottom: 24,
  },
  greeting: {
    fontSize: 28,
    fontWeight: "700" as const,
    color: "#fff",
  },
  headerSubtitle: {
    fontSize: 14,
    color: "rgba(255, 255, 255, 0.6)",
    marginTop: 4,
  },
  logoutButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    justifyContent: "center",
    alignItems: "center",
  },
  composerCard: {
    backgroundColor: "rgba(255, 255, 255, 0.05)",
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: "rgba(139, 123, 255, 0.2)",
    marginBottom: 20,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: "600" as const,
    color: "#fff",
    marginLeft: 12,
  },
  inputContainer: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: "600" as const,
    color: "rgba(255, 255, 255, 0.8)",
    marginBottom: 12,
  },
  textArea: {
    backgroundColor: "rgba(255, 255, 255, 0.08)",
    borderRadius: 12,
    padding: 16,
    fontSize: 15,
    color: "#fff",
    minHeight: 120,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.15)",
  },
  stylesContainer: {
    marginBottom: 20,
  },
  styleChips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  styleChip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: "rgba(255, 255, 255, 0.08)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.15)",
  },
  styleChipActive: {
    backgroundColor: "#8B7BFF",
    borderColor: "#8B7BFF",
  },
  styleChipText: {
    fontSize: 14,
    color: "rgba(255, 255, 255, 0.7)",
    fontWeight: "500" as const,
  },
  styleChipTextActive: {
    color: "#fff",
    fontWeight: "600" as const,
  },
  composeButton: {
    backgroundColor: "#8B7BFF",
    borderRadius: 12,
    paddingVertical: 16,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    shadowColor: "#8B7BFF",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  composeButtonDisabled: {
    opacity: 0.6,
  },
  composeButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600" as const,
  },
  loadingCard: {
    backgroundColor: "rgba(255, 255, 255, 0.05)",
    borderRadius: 20,
    padding: 30,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(139, 123, 255, 0.2)",
    marginBottom: 20,
  },
  loadingText: {
    fontSize: 15,
    color: "rgba(255, 255, 255, 0.7)",
    marginTop: 16,
  },
  responseCard: {
    backgroundColor: "rgba(76, 175, 80, 0.1)",
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: "rgba(76, 175, 80, 0.3)",
    marginBottom: 40,
  },
  responseHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  responseTitle: {
    fontSize: 18,
    fontWeight: "600" as const,
    color: "#4CAF50",
    marginLeft: 12,
  },
  responseContent: {
    marginBottom: 12,
  },
  responseLabel: {
    fontSize: 12,
    color: "rgba(255, 255, 255, 0.5)",
    marginBottom: 4,
    textTransform: "uppercase" as const,
    letterSpacing: 0.5,
  },
  responseValue: {
    fontSize: 15,
    color: "#fff",
    fontWeight: "500" as const,
  },
  responseFooter: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "rgba(255, 255, 255, 0.1)",
  },
  responseId: {
    fontSize: 12,
    color: "rgba(255, 255, 255, 0.4)",
  },
  responseTime: {
    fontSize: 12,
    color: "rgba(255, 255, 255, 0.4)",
    marginTop: 4,
  },
});
s