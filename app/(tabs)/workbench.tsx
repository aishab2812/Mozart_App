import { useWorkbenchCache } from "@/contexts/WorkBenchCacheContext";
import { apiClient } from "@/lib/api";
import { WorkbenchItem } from "@/types/api";
import { useQuery } from "@tanstack/react-query";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { Clock, Filter, Music, Search } from "lucide-react-native";
import React, { useEffect, useState } from "react";
import {
    ActivityIndicator,
    FlatList,
    RefreshControl,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

export default function WorkbenchScreen() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const { cachedItems, addToCache } = useWorkbenchCache();

  const { data, isLoading, error, refetch, isRefetching } = useQuery({
    queryKey: ["workbench", searchQuery],
    queryFn: async () => {
      const response = await apiClient.getWorkbenchItems(1, 20, searchQuery);
      return response;
    },
    staleTime: 30000,
  });

  useEffect(() => {
    if (data?.data && data.data.length > 0) {
      addToCache(data.data);
    }
  }, [data, addToCache]);

  const displayItems = data?.data || (isLoading ? cachedItems : []);

  const filteredItems = displayItems.filter((item) => {
    if (filterStatus === "all") return true;
    return item.status === filterStatus;
  });

  const renderItem = ({ item }: { item: WorkbenchItem }) => (
    <TouchableOpacity
      style={styles.itemCard}
      activeOpacity={0.7}
      onPress={() => router.push(`/workbench/${item.id}` as any)}
    >
      <View style={styles.itemHeader}>
        <View style={[styles.statusBadge, getStatusStyle(item.status)]}>
          <Text style={styles.statusText}>{item.status}</Text>
        </View>
        <View style={styles.timeContainer}>
          <Clock size={12} color="rgba(255, 255, 255, 0.4)" />
          <Text style={styles.timeText}>
            {new Date(item.createdAt).toLocaleDateString()}
          </Text>
        </View>
      </View>

      <Text style={styles.itemTitle} numberOfLines={2}>
        {item.prompt}
      </Text>

      {item.style && (
        <View style={styles.styleTag}>
          <Music size={14} color="#8B7BFF" />
          <Text style={styles.styleText}>{item.style}</Text>
        </View>
      )}
    </TouchableOpacity>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Music size={64} color="rgba(255, 255, 255, 0.2)" />
      <Text style={styles.emptyTitle}>No Compositions Yet</Text>
      <Text style={styles.emptyText}>
        Start creating beautiful music in the Compose tab
      </Text>
    </View>
  );

  const renderErrorState = () => (
    <View style={styles.emptyState}>
      <Text style={styles.errorTitle}>Failed to Load</Text>
      <Text style={styles.emptyText}>
        {(error as any)?.message || "An error occurred"}
      </Text>
      <TouchableOpacity style={styles.retryButton} onPress={() => refetch()}>
        <Text style={styles.retryButtonText}>Retry</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <LinearGradient colors={["#0F0C29", "#302B63", "#24243e"]} style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Workbench</Text>
        <Text style={styles.headerSubtitle}>Your compositions</Text>
      </View>

      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <Search size={20} color="rgba(255, 255, 255, 0.4)" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search compositions..."
            placeholderTextColor="rgba(255, 255, 255, 0.4)"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
      </View>

      <View style={styles.filterContainer}>
        <Filter size={16} color="rgba(255, 255, 255, 0.6)" />
        <View style={styles.filterChips}>
          {["all", "completed", "processing", "failed"].map((status) => (
            <TouchableOpacity
              key={status}
              style={[
                styles.filterChip,
                filterStatus === status && styles.filterChipActive,
              ]}
              onPress={() => setFilterStatus(status)}
            >
              <Text
                style={[
                  styles.filterChipText,
                  filterStatus === status && styles.filterChipTextActive,
                ]}
              >
                {status.charAt(0).toUpperCase() + status.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {isLoading && !cachedItems.length ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#8B7BFF" />
          <Text style={styles.loadingText}>Loading compositions...</Text>
        </View>
      ) : error && !cachedItems.length ? (
        renderErrorState()
      ) : filteredItems.length === 0 ? (
        renderEmptyState()
      ) : (
        <FlatList
          data={filteredItems}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={refetch}
              tintColor="#8B7BFF"
              colors={["#8B7BFF"]}
            />
          }
        />
      )}

      {!isLoading && cachedItems.length > 0 && !data?.data?.length && (
        <View style={styles.cacheIndicator}>
          <Text style={styles.cacheText}>Showing cached items</Text>
        </View>
      )}
    </LinearGradient>
  );
}

function getStatusStyle(status: string) {
  switch (status) {
    case "completed":
      return { backgroundColor: "rgba(76, 175, 80, 0.2)" };
    case "processing":
      return { backgroundColor: "rgba(255, 152, 0, 0.2)" };
    case "failed":
      return { backgroundColor: "rgba(244, 67, 54, 0.2)" };
    default:
      return { backgroundColor: "rgba(158, 158, 158, 0.2)" };
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    marginTop: 60,
    marginBottom: 20,
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: "700" as const,
    color: "#fff",
  },
  headerSubtitle: {
    fontSize: 14,
    color: "rgba(255, 255, 255, 0.6)",
    marginTop: 4,
  },
  searchContainer: {
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255, 255, 255, 0.08)",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.15)",
  },
  searchInput: {
    flex: 1,
    marginLeft: 12,
    fontSize: 15,
    color: "#fff",
  },
  filterContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    marginBottom: 16,
    gap: 12,
  },
  filterChips: {
    flexDirection: "row",
    gap: 8,
    flex: 1,
  },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: "rgba(255, 255, 255, 0.08)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.15)",
  },
  filterChipActive: {
    backgroundColor: "#8B7BFF",
    borderColor: "#8B7BFF",
  },
  filterChipText: {
    fontSize: 12,
    color: "rgba(255, 255, 255, 0.6)",
    fontWeight: "500" as const,
  },
  filterChipTextActive: {
    color: "#fff",
    fontWeight: "600" as const,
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
  listContainer: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  itemCard: {
    backgroundColor: "rgba(255, 255, 255, 0.05)",
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "rgba(139, 123, 255, 0.2)",
  },
  itemHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 11,
    color: "#fff",
    fontWeight: "600" as const,
    textTransform: "capitalize" as const,
  },
  timeContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  timeText: {
    fontSize: 11,
    color: "rgba(255, 255, 255, 0.4)",
  },
  itemTitle: {
    fontSize: 16,
    color: "#fff",
    fontWeight: "500" as const,
    marginBottom: 12,
    lineHeight: 22,
  },
  styleTag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  styleText: {
    fontSize: 13,
    color: "#8B7BFF",
    fontWeight: "500" as const,
  },
  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "600" as const,
    color: "#fff",
    marginTop: 20,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: "rgba(255, 255, 255, 0.5)",
    textAlign: "center",
    lineHeight: 20,
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: "600" as const,
    color: "#F44336",
    marginBottom: 8,
  },
  retryButton: {
    backgroundColor: "#8B7BFF",
    borderRadius: 12,
    paddingHorizontal: 24,
    paddingVertical: 12,
    marginTop: 16,
  },
  retryButtonText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "600" as const,
  },
  cacheIndicator: {
    position: "absolute",
    bottom: 80,
    alignSelf: "center",
    backgroundColor: "rgba(255, 152, 0, 0.9)",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  cacheText: {
    fontSize: 12,
    color: "#fff",
    fontWeight: "600" as const,
  },
});
