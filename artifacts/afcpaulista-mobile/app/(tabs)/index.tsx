import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColors } from "@/hooks/useColors";

interface QuickActionProps {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  onPress: () => void;
}

function QuickAction({ icon, title, subtitle, onPress }: QuickActionProps) {
  const colors = useColors();
  return (
    <Pressable
      onPress={() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        onPress();
      }}
      style={({ pressed }) => [
        styles.quickAction,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
          opacity: pressed ? 0.8 : 1,
        },
      ]}
      testID={`quick-action-${title}`}
    >
      <View style={[styles.quickActionIcon, { borderColor: colors.primary }]}>
        {icon}
      </View>
      <Text style={[styles.quickActionTitle, { color: colors.foreground }]}>
        {title}
      </Text>
      <Text style={[styles.quickActionSubtitle, { color: colors.mutedForeground }]}>
        {subtitle}
      </Text>
    </Pressable>
  );
}

interface StatItemProps {
  value: string;
  label: string;
}

function StatItem({ value, label }: StatItemProps) {
  const colors = useColors();
  return (
    <View style={styles.statItem}>
      <Text style={[styles.statValue, { color: colors.primary }]}>{value}</Text>
      <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>{label}</Text>
    </View>
  );
}

export default function HomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();

  const topPadding = Platform.OS === "web" ? 67 : insets.top;
  const bottomPadding = Platform.OS === "web" ? 34 : 0;

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={[
        styles.contentContainer,
        { paddingTop: topPadding + 16, paddingBottom: bottomPadding + 100 },
      ]}
      showsVerticalScrollIndicator={false}
    >
      {/* Hero Section */}
      <View style={styles.hero}>
        <View style={[styles.crestContainer, { borderColor: colors.primary }]}>
          <MaterialCommunityIcons
            name="soccer"
            size={52}
            color={colors.primary}
          />
        </View>

        <Text style={[styles.clubBadge, { color: colors.mutedForeground }]}>
          FUTEBOL CLUBE FAMILIAR
        </Text>
        <Text style={[styles.clubName, { color: colors.primary }]}>
          AFC PAULISTA
        </Text>
        <Text style={[styles.clubLocation, { color: colors.mutedForeground }]}>
          Bom Jesus dos Perdões · SP
        </Text>

        <View style={[styles.goldDivider, { backgroundColor: colors.primary }]} />

        <Text style={[styles.openingBadge, { color: colors.primary, borderColor: colors.primary }]}>
          INAUGURAÇÃO JUNHO 2026
        </Text>
      </View>

      {/* Stats Row */}
      <View style={[styles.statsRow, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <StatItem value="Sub-7" label="Mais jovem" />
        <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
        <StatItem value="Sub-20" label="Mais velho" />
        <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
        <StatItem value="120" label="Atletas" />
      </View>

      {/* O Clube Section */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>O CLUBE</Text>
        <View style={[styles.sectionTitleBar, { backgroundColor: colors.primary }]} />

        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.cardText, { color: colors.mutedForeground }]}>
            O AFC Paulista é um projeto de futebol de base voltado para o
            desenvolvimento técnico, tático e humano de atletas de 7 a 20 anos.
            Com metodologia SSG (Small-Sided Games), formamos atletas e
            cidadãos.
          </Text>
        </View>
      </View>

      {/* Metodologia Section */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>METODOLOGIA</Text>
        <View style={[styles.sectionTitleBar, { backgroundColor: colors.primary }]} />

        <View style={[styles.methodRow]}>
          {[
            { icon: "soccer-field", label: "SSG" },
            { icon: "account-group", label: "Família" },
            { icon: "trophy-outline", label: "Alto Nível" },
          ].map((item) => (
            <View
              key={item.label}
              style={[styles.methodItem, { backgroundColor: colors.card, borderColor: colors.border }]}
            >
              <MaterialCommunityIcons
                name={item.icon as "soccer-field"}
                size={28}
                color={colors.primary}
              />
              <Text style={[styles.methodLabel, { color: colors.mutedForeground }]}>
                {item.label}
              </Text>
            </View>
          ))}
        </View>
      </View>

      {/* Quick Actions */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>NAVEGAÇÃO</Text>
        <View style={[styles.sectionTitleBar, { backgroundColor: colors.primary }]} />

        <View style={styles.quickActionsGrid}>
          <QuickAction
            icon={<Ionicons name="people" size={22} color={colors.primary} />}
            title="Categorias"
            subtitle="Sub-7 ao Sub-20"
            onPress={() => router.navigate("/(tabs)/categorias")}
          />
          <QuickAction
            icon={<Ionicons name="school" size={22} color={colors.primary} />}
            title="Escolinha"
            subtitle="Preços e inscrições"
            onPress={() => router.navigate("/(tabs)/escolinha")}
          />
          <QuickAction
            icon={<Ionicons name="chatbubble-ellipses" size={22} color={colors.primary} />}
            title="Contato"
            subtitle="WhatsApp direto"
            onPress={() => router.navigate("/(tabs)/contato")}
          />
          <QuickAction
            icon={<MaterialCommunityIcons name="home-city" size={22} color={colors.primary} />}
            title="Alojamento"
            subtitle="Estrutura completa"
            onPress={() => router.navigate("/(tabs)/categorias")}
          />
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  contentContainer: {
    paddingHorizontal: 20,
  },
  hero: {
    alignItems: "center",
    paddingVertical: 32,
    gap: 8,
  },
  crestContainer: {
    width: 96,
    height: 96,
    borderRadius: 48,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  clubBadge: {
    fontSize: 10,
    fontWeight: "600",
    letterSpacing: 3,
    fontFamily: "Inter_600SemiBold",
  },
  clubName: {
    fontSize: 36,
    fontWeight: "700",
    letterSpacing: 4,
    fontFamily: "Inter_700Bold",
  },
  clubLocation: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    letterSpacing: 1,
  },
  goldDivider: {
    width: 48,
    height: 2,
    marginVertical: 8,
  },
  openingBadge: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 2,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 4,
    fontFamily: "Inter_700Bold",
  },
  statsRow: {
    flexDirection: "row",
    borderRadius: 12,
    borderWidth: 1,
    paddingVertical: 18,
    marginBottom: 28,
    overflow: "hidden",
  },
  statItem: {
    flex: 1,
    alignItems: "center",
    gap: 4,
  },
  statDivider: {
    width: 1,
  },
  statValue: {
    fontSize: 20,
    fontWeight: "700",
    fontFamily: "Inter_700Bold",
    letterSpacing: 1,
  },
  statLabel: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
  },
  section: {
    marginBottom: 28,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 3,
    fontFamily: "Inter_700Bold",
    marginBottom: 6,
  },
  sectionTitleBar: {
    width: 28,
    height: 2,
    marginBottom: 14,
  },
  card: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 16,
  },
  cardText: {
    fontSize: 14,
    lineHeight: 22,
    fontFamily: "Inter_400Regular",
  },
  methodRow: {
    flexDirection: "row",
    gap: 12,
  },
  methodItem: {
    flex: 1,
    borderRadius: 12,
    borderWidth: 1,
    paddingVertical: 18,
    alignItems: "center",
    gap: 8,
  },
  methodLabel: {
    fontSize: 11,
    fontWeight: "600",
    letterSpacing: 1,
    fontFamily: "Inter_600SemiBold",
  },
  quickActionsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  quickAction: {
    width: "47%",
    borderRadius: 12,
    borderWidth: 1,
    padding: 16,
    gap: 6,
  },
  quickActionIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  quickActionTitle: {
    fontSize: 14,
    fontWeight: "600",
    fontFamily: "Inter_600SemiBold",
  },
  quickActionSubtitle: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
});
