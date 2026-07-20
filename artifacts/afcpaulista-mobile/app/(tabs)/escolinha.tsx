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

interface PriceCardProps {
  title: string;
  subtitle: string;
  monthlyPrice: string;
  kitPrice: string;
  highlight?: boolean;
}

function PriceCard({
  title,
  subtitle,
  monthlyPrice,
  kitPrice,
  highlight,
}: PriceCardProps) {
  const colors = useColors();
  return (
    <View
      style={[
        styles.priceCard,
        {
          backgroundColor: highlight ? colors.primary : colors.card,
          borderColor: highlight ? colors.primary : colors.border,
        },
      ]}
    >
      {highlight && (
        <View style={styles.badgeRow}>
          <Text style={[styles.badgeText, { color: colors.primaryForeground }]}>
            DESCONTO BJ
          </Text>
        </View>
      )}
      <Text
        style={[
          styles.cardTitle,
          { color: highlight ? colors.primaryForeground : colors.foreground },
        ]}
      >
        {title}
      </Text>
      <Text
        style={[
          styles.cardSubtitle,
          {
            color: highlight
              ? colors.primaryForeground
              : colors.mutedForeground,
            opacity: highlight ? 0.8 : 1,
          },
        ]}
      >
        {subtitle}
      </Text>

      <View style={[styles.divider, { backgroundColor: highlight ? "rgba(0,0,0,0.15)" : colors.border }]} />

      <View style={styles.priceRow}>
        <Text
          style={[
            styles.priceLabel,
            {
              color: highlight
                ? colors.primaryForeground
                : colors.mutedForeground,
              opacity: highlight ? 0.8 : 1,
            },
          ]}
        >
          Mensalidade
        </Text>
        <Text
          style={[
            styles.price,
            {
              color: highlight ? colors.primaryForeground : colors.primary,
            },
          ]}
        >
          {monthlyPrice}
        </Text>
      </View>

      <View style={styles.priceRow}>
        <Text
          style={[
            styles.priceLabel,
            {
              color: highlight
                ? colors.primaryForeground
                : colors.mutedForeground,
              opacity: highlight ? 0.8 : 1,
            },
          ]}
        >
          Kit obrigatório
        </Text>
        <Text
          style={[
            styles.kitPrice,
            {
              color: highlight ? colors.primaryForeground : colors.foreground,
              opacity: highlight ? 0.9 : 1,
            },
          ]}
        >
          {kitPrice}
        </Text>
      </View>
    </View>
  );
}

interface FeatureRowProps {
  icon: React.ReactNode;
  text: string;
}

function FeatureRow({ icon, text }: FeatureRowProps) {
  const colors = useColors();
  return (
    <View style={styles.featureRow}>
      {icon}
      <Text style={[styles.featureText, { color: colors.mutedForeground }]}>
        {text}
      </Text>
    </View>
  );
}

export default function EscolinhaScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();

  const topPadding = Platform.OS === "web" ? 67 : insets.top;
  const bottomPadding = Platform.OS === "web" ? 34 : 0;

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={[
        styles.content,
        { paddingTop: topPadding + 16, paddingBottom: bottomPadding + 100 },
      ]}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.pageTitle, { color: colors.foreground }]}>
          ESCOLINHA
        </Text>
        <View style={[styles.titleBar, { backgroundColor: colors.primary }]} />
        <Text style={[styles.pageSubtitle, { color: colors.mutedForeground }]}>
          Sub-7 a Sub-13 · Inscrições abertas
        </Text>
      </View>

      {/* Age Range Info */}
      <View style={[styles.ageCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <MaterialCommunityIcons name="calendar-range" size={20} color={colors.primary} />
        <Text style={[styles.ageText, { color: colors.mutedForeground }]}>
          Para jogadores de{" "}
          <Text style={{ color: colors.primary, fontFamily: "Inter_700Bold" }}>
            6 a 13 anos
          </Text>
          , com treinos regulares no CT AFC Paulista.
        </Text>
      </View>

      {/* Price Cards */}
      <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>
        PLANOS
      </Text>
      <View style={styles.priceCards}>
        <PriceCard
          title="Geral"
          subtitle="Todos os municípios"
          monthlyPrice="R$ 219"
          kitPrice="R$ 179"
        />
        <PriceCard
          title="BJ"
          subtitle="Bom Jesus dos Perdões"
          monthlyPrice="R$ 169"
          kitPrice="R$ 129"
          highlight
        />
      </View>

      {/* What's Included */}
      <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>
        INCLUÍDO
      </Text>
      <View style={[styles.featuresCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <FeatureRow
          icon={<MaterialCommunityIcons name="soccer-field" size={16} color={colors.primary} />}
          text="Treinos com metodologia SSG"
        />
        <FeatureRow
          icon={<Ionicons name="people" size={16} color={colors.primary} />}
          text="Grupos reduzidos por categoria"
        />
        <FeatureRow
          icon={<MaterialCommunityIcons name="trophy-outline" size={16} color={colors.primary} />}
          text="Participação em competições regionais"
        />
        <FeatureRow
          icon={<MaterialCommunityIcons name="account-supervisor" size={16} color={colors.primary} />}
          text="Acompanhamento pedagógico"
        />
        <FeatureRow
          icon={<MaterialCommunityIcons name="tshirt-crew" size={16} color={colors.primary} />}
          text="Kit oficial AFC Paulista (compra separada)"
        />
      </View>

      {/* Methodology Note */}
      <View
        style={[
          styles.methodCard,
          {
            backgroundColor: colors.card,
            borderColor: colors.primary,
            borderLeftWidth: 3,
          },
        ]}
      >
        <Text style={[styles.methodTitle, { color: colors.primary }]}>
          Por que SSG?
        </Text>
        <Text style={[styles.methodText, { color: colors.mutedForeground }]}>
          Jogos em espaços reduzidos aumentam em até 6x os contatos com a bola,
          desenvolvendo técnica, cognição e tomada de decisão muito mais rápido
          que o treino tradicional.
        </Text>
      </View>

      {/* Primary CTA — enroll */}
      <Pressable
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          router.navigate("/inscricao");
        }}
        style={({ pressed }) => [
          styles.ctaButton,
          {
            backgroundColor: colors.primary,
            opacity: pressed ? 0.85 : 1,
          },
        ]}
        testID="escolinha-inscrever"
      >
        <Ionicons name="clipboard" size={18} color={colors.primaryForeground} />
        <Text style={[styles.ctaText, { color: colors.primaryForeground }]}>
          Inscrever-se
        </Text>
      </Pressable>

      {/* Secondary CTA — WhatsApp */}
      <Pressable
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          router.navigate("/(tabs)/contato");
        }}
        style={({ pressed }) => [
          styles.ctaButtonOutline,
          {
            borderColor: colors.border,
            opacity: pressed ? 0.7 : 1,
          },
        ]}
        testID="escolinha-cta"
      >
        <Ionicons name="chatbubble-ellipses" size={18} color={colors.foreground} />
        <Text style={[styles.ctaText, { color: colors.foreground }]}>
          Falar pelo WhatsApp
        </Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingHorizontal: 20, gap: 16 },
  header: { gap: 6, marginBottom: 4 },
  pageTitle: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 3,
    fontFamily: "Inter_700Bold",
  },
  titleBar: { width: 28, height: 2 },
  pageSubtitle: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    lineHeight: 20,
  },
  ageCard: {
    flexDirection: "row",
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    gap: 10,
    alignItems: "flex-start",
  },
  ageText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 20,
    fontFamily: "Inter_400Regular",
  },
  sectionLabel: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 2,
    fontFamily: "Inter_700Bold",
    marginBottom: -4,
  },
  priceCards: { flexDirection: "row", gap: 12 },
  priceCard: {
    flex: 1,
    borderRadius: 12,
    borderWidth: 1,
    padding: 16,
    gap: 8,
  },
  badgeRow: { marginBottom: -2 },
  badgeText: {
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 1.5,
    fontFamily: "Inter_700Bold",
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "700",
    fontFamily: "Inter_700Bold",
    letterSpacing: 0.5,
  },
  cardSubtitle: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    marginBottom: 4,
  },
  divider: { height: 1, marginVertical: 2 },
  priceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  priceLabel: { fontSize: 11, fontFamily: "Inter_400Regular" },
  price: {
    fontSize: 20,
    fontWeight: "700",
    fontFamily: "Inter_700Bold",
  },
  kitPrice: {
    fontSize: 14,
    fontWeight: "600",
    fontFamily: "Inter_600SemiBold",
  },
  featuresCard: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 16,
    gap: 14,
  },
  featureRow: { flexDirection: "row", gap: 10, alignItems: "center" },
  featureText: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    flex: 1,
  },
  methodCard: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 16,
    gap: 8,
  },
  methodTitle: {
    fontSize: 13,
    fontWeight: "700",
    letterSpacing: 0.5,
    fontFamily: "Inter_700Bold",
  },
  methodText: {
    fontSize: 13,
    lineHeight: 20,
    fontFamily: "Inter_400Regular",
  },
  ctaButton: {
    borderRadius: 12,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: 4,
  },
  ctaButtonOutline: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  ctaText: {
    fontSize: 15,
    fontWeight: "700",
    fontFamily: "Inter_700Bold",
    letterSpacing: 0.5,
  },
});
