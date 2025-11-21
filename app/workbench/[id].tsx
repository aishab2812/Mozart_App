import { apiClient } from "@/lib/api";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ArrowLeft, Clock, Music, Trash2 } from "lucide-react-native";
import React from "react";
import {
    ActivityIndicator,
    Alert,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

export default function WorkbenchDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const queryClient = useQueryClient();

  const { data: item, isLoading, error } = useQuery({
    queryKey: ["composition", id],
    queryFn: () => apiClient.getComposition(id!),
    enabled: !!id,
  });

  const deleteMutation = useMutation({
    mutationFn: () => apiClient.deleteComposition(id!),
    onSuccess: () => {
      console.log("[Detail] Composition deleted:", id);
      queryClient.invalidateQueries({ queryKey: ["workbench"] });
      router.back();
    },
    onError: (error: any) => {
      console.error("[Detail] Delete failed:", error.message);
      Alert.alert("Error", "Failed to delete composition");
    },
  });

  const handleDelete = () => {
    Alert.alert(
      "Delete Composition",
      "Are you sure you want to delete this composition?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => deleteMutation.mutate(),
        },
      ]
    );
  };

  if (isLoading) {
    return (
      <LinearGradient colors={["#0F0C29", "#302B63", "#24243e"]} style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#8B7BFF" />
          <Text style={styles.loadingText}>Loading composition...</Text>
        </View>
      </LinearGradient>
    );
  }

  if (error || !item) {
    return (
      <LinearGradient colors={["#0F0C29", "#302B63", "#24243e"]} style={styles.container}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorTitle}>Failed to Load</Text>
          <Text style={styles.errorText}>
            {(error as any)?.message || "Composition not found"}
          </Text>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Text style={styles.backButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </LinearGradient>
    );
  }

  const statusColor =
    item.status === "completed"
      ? "#4CAF50"
      : item.status === "processing"
      ? "#FF9800"
      : item.status === "failed"
      ? "#F44336"
      : "#9E9E9E";

  return (
    <LinearGradient colors={["#0F0C29", "#302B63", "#24243e"]} style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.headerButton}>
            <ArrowLeft size={24} color="#fff" />
          </TouchableOpacity>
          <View style={styles.headerRight}>
            <TouchableOpacity
              onPress={handleDelete}
              style={styles.deleteButton}
              disabled={deleteMutation.isPending}
            >
              {deleteMutation.isPending ? (
                <ActivityIndicator size="small" color="#F44336" />
              ) : (
                <Trash2 size={20} color="#F44336" />
              )}
            </TouchableOpacity>
          </View>
        </View>

        <View style={[styles.statusBadge, { backgroundColor: `${statusColor}20` }]}>
          <Text style={[styles.statusText, { color: statusColor }]}>
            {item.status}
          </Text>
        </View>

        <Text style={styles.title}>{item.prompt}</Text>

        <View style={styles.metaContainer}>
          <View style={styles.metaItem}>
            <Clock size={16} color="rgba(255, 255, 255, 0.5)" />
            <Text style={styles.metaText}>
              {new Date(item.createdAt).toLocaleString()}
            </Text>
          </View>
          {item.style && (
            <View style={styles.metaItem}>
              <Music size={16} color="#8B7BFF" />
              <Text style={[styles.metaText, { color: "#8B7BFF" }]}>
                {item.style}
              </Text>
            </View>
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Details</Text>
          <View style={styles.detailsCard}>
            <DetailRow label="ID" value={item.id} />
            <DetailRow label="Status" value={item.status} />
            {item.duration && (
              <DetailRow label="Duration" value={`${item.duration}s`} />
            )}
            {item.instruments && item.instruments.length > 0 && (
              <DetailRow label="Instruments" value={item.instruments.join(", ")} />
            )}
            <DetailRow
              label="Created"
              value={new Date(item.createdAt).toLocaleString()}
            />
            <DetailRow
              label="Updated"
              value={new Date(item.updatedAt).toLocaleString()}
            />
          </View>
        </View>

        {item.result && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Result</Text>
            <View style={styles.resultCard}>
              <Text style={styles.resultText}>{item.result}</Text>
            </View>
          </View>
        )}

        {item.audioUrl && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Audio</Text>
            <View style={styles.audioCard}>
              <Music size={24} color="#8B7BFF" />
              <Text style={styles.audioText}>Audio available</Text>
            </View>
          </View>
        )}
      </ScrollView>
    </LinearGradient>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.detailRow}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue}>{value}</Text>
    </View>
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
  headerButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    justifyContent: "center",
    alignItems: "center",
  },
  headerRight: {
    flexDirection: "row",
    gap: 12,
  },
  deleteButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(244, 67, 54, 0.15)",
    justifyContent: "center",
    alignItems: "center",
  },
  statusBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginBottom: 16,
  },
  statusText: {
    fontSize: 13,
    fontWeight: "600" as const,
    textTransform: "capitalize" as const,
  },
  title: {
    fontSize: 28,
    fontWeight: "700" as const,
    color: "#fff",
    marginBottom: 20,
    lineHeight: 36,
  },
  metaContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 16,
    marginBottom: 32,
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  metaText: {
    fontSize: 14,
    color: "rgba(255, 255, 255, 0.6)",
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600" as const,
    color: "#fff",
    marginBottom: 12,
  },
  detailsCard: {
    backgroundColor: "rgba(255, 255, 255, 0.05)",
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "rgba(139, 123, 255, 0.2)",
  },
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255, 255, 255, 0.05)",
  },
  detailLabel: {
    fontSize: 14,
    color: "rgba(255, 255, 255, 0.5)",
  },
  detailValue: {
    fontSize: 14,
    color: "#fff",
    fontWeight: "500" as const,
    flex: 1,
    textAlign: "right",
  },
  resultCard: {
    backgroundColor: "rgba(76, 175, 80, 0.1)",
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "rgba(76, 175, 80, 0.3)",
  },
  resultText: {
    fontSize: 15,
    color: "#fff",
    lineHeight: 22,
  },
  audioCard: {
    backgroundColor: "rgba(139, 123, 255, 0.1)",
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: "rgba(139, 123, 255, 0.3)",
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  audioText: {
    fontSize: 15,
    color: "#8B7BFF",
    fontWeight: "500" as const,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    fontSize: 15,
    color: "rgba(255, 255, 255, 0.6)",
    marginTop: 16,
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 40,
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: "600" as const,
    color: "#F44336",
    marginBottom: 8,
  },
  errorText: {
    fontSize: 14,
    color: "rgba(255, 255, 255, 0.6)",
    textAlign: "center",
    marginBottom: 20,
  },
  backButton: {
    backgroundColor: "#8B7BFF",
    borderRadius: 12,
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  backButtonText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "600" as const,
  },
});
