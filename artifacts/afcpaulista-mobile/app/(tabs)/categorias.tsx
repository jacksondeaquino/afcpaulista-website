import { MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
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

type CategorySection = "escolinha" | "base" | "alojamento";

const ESCOLINHA_CATEGORIES = [
  { sub: "Sub-7", age: "6 anos", icon: "soccer" },
  { sub: "Sub-8", age: "7 anos", icon: "soccer" },
  { sub: "Sub-9", age: "8 anos", icon: "soccer" },
  { sub: "Sub-10", age: "9 anos", icon: "soccer" },
  { sub: "Sub-11", age: "10 anos", icon: "soccer" },
  { sub: "Sub-12", age: "11 anos", icon: "soccer" },
  { sub: "Sub-13", age: "12 anos", icon: "soccer" },
];

const BASE_CATEGORIES = [
  {
    sub: "Sub-15",
    age: "14 anos",
    description: "Iniciação competitiva. Foco em técnica e tática.",
    avaliacao: "R$ 750",
    avaliacaoBJ: "R$ 375",
  },
  {
    sub: "Sub-17",
    age: "16 anos",
    description: "Desenvolvimento avançado. Competições regionais.",
    avaliacao: "R$ 750",
    avaliacaoBJ: "R$ 375",
  },
  {
    sub: "Sub-20",
    age: "19 anos",
    description: "Categoria profissionalizante. Alto rendimento.",
    avaliacao: "R$ 750",
    avaliacaoBJ: "R$ 375",
  },
];

const HOUSING_PACKAGES = [
  { name: "Essencial", price: "R$ 1.100", color: "#888888" },
  { name: "Performance", price: "R$ 1.250", color: "#aaaaaa" },
  { name: "Elite", price: "R$ 1.500", color: "#d4a017" },
  { name: "Premium", price: "R$ 1.800", color: "#ffd700" },
];

export default function CategoriasScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [active, setActive] = useState<CategorySection>("escolinha");

  const topPadding = Platform.OS === "web" ? 67 : insets.top;
  const bottomPadding = Platform.OS === "web" ? 34 : 0;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Section Tabs */}
      <View
        style={[
          styles.tabBar,
          {
            backgroundColor: colors.card,
            borderBottomColor: colors.border,
            paddingTop: topPadding + 8,
          },
        ]}
      >
        {(
          [
            { id: "escolinha", label: "Escolinha" },
            { id: "base", label: "Base" },
            { id: "alojamento", label: "Alojamento" },
          ] as { id: CategorySection; label: string }[]
        ).map((tab) => (
          <Pressable
            key={tab.id}
            onPress={() => {
              Haptics.selectionAsync();
              setActive(tab.id);
            }}
            style={[
              styles.tab,
              active === tab.id && {
                borderBottomColor: colors.primary,
                borderBottomWidth: 2,
              },
            ]}
            testID={`tab-${tab.id}`}
          >
            <Text
              style={[
                styles.tabText,
                {
                  color:
                    active === tab.id ? colors.primary : colors.mutedForeground,
                  fontFamily:
                    active === tab.id ? "Inter_600SemiBold" : "Inter_400Regular",
                },
              ]}
            >
              {tab.label}
            </Text>
          </Pressable>
        ))}
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.content,
          { paddingBottom: bottomPadding + 100 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {active === "escolinha" && (
          <>
            <Text style={[styles.pageTitle, { color: colors.foreground }]}>
              ESCOLINHA
            </Text>
            <View style={[styles.titleBar, { backgroundColor: colors.primary }]} />
            <Text style={[styles.pageSubtitle, { color: colors.mutedForeground }]}>
              Formação de base para jogadores de 6 a 13 anos
            </Text>
            <View style={styles.grid}>
              {ESCOLINHA_CATEGORIES.map((cat) => (
                <View
                  key={cat.sub}
                  style={[
                    styles.categoryCard,
                    {
                      backgroundColor: colors.card,
                      borderColor: colors.border,
                    },
                  ]}
                >
                  <MaterialCommunityIcons
                    name="soccer"
                    size={20}
                    color={colors.primary}
                  />
                  <Text
                    style={[styles.categoryName, { color: colors.foreground }]}
                  >
                    {cat.sub}
                  </Text>
                  <Text
                    style={[
                      styles.categoryAge,
                      { color: colors.mutedForeground },
                    ]}
                  >
                    {cat.age}
                  </Text>
                </View>
              ))}
            </View>

            <View
              style={[
                styles.infoCard,
                {
                  backgroundColor: colors.card,
                  borderColor: colors.primary,
                  borderLeftWidth: 3,
                },
              ]}
            >
              <Text style={[styles.infoTitle, { color: colors.primary }]}>
                Metodologia SSG
              </Text>
              <Text style={[styles.infoText, { color: colors.mutedForeground }]}>
                Small-Sided Games — jogos em espaços reduzidos que multiplicam
                os contatos com a bola e aceleram o desenvolvimento técnico e
                decisional dos atletas.
              </Text>
            </View>
          </>
        )}

        {active === "base" && (
          <>
            <Text style={[styles.pageTitle, { color: colors.foreground }]}>
              CATEGORIAS DE BASE
            </Text>
            <View style={[styles.titleBar, { backgroundColor: colors.primary }]} />
            <Text style={[styles.pageSubtitle, { color: colors.mutedForeground }]}>
              Avaliação semanal para atletas competitivos
            </Text>

            {BASE_CATEGORIES.map((cat) => (
              <View
                key={cat.sub}
                style={[
                  styles.baseCard,
                  { backgroundColor: colors.card, borderColor: colors.border },
                ]}
              >
                <View style={styles.baseCardHeader}>
                  <View>
                    <Text
                      style={[styles.baseSub, { color: colors.primary }]}
                    >
                      {cat.sub}
                    </Text>
                    <Text
                      style={[
                        styles.baseAge,
                        { color: colors.mutedForeground },
                      ]}
                    >
                      Até {cat.age}
                    </Text>
                  </View>
                  <View style={[styles.basePriceBadge, { borderColor: colors.border }]}>
                    <Text
                      style={[
                        styles.basePriceLabel,
                        { color: colors.mutedForeground },
                      ]}
                    >
                      Avaliação
                    </Text>
                    <Text
                      style={[styles.basePrice, { color: colors.primary }]}
                    >
                      {cat.avaliacao}
                    </Text>
                    <Text
                      style={[
                        styles.basePriceBJ,
                        { color: colors.mutedForeground },
                      ]}
                    >
                      {cat.avaliacaoBJ} BJ
                    </Text>
                  </View>
                </View>
                <Text
                  style={[styles.baseDescription, { color: colors.mutedForeground }]}
                >
                  {cat.description}
                </Text>
              </View>
            ))}

            <View
              style={[
                styles.infoCard,
                {
                  backgroundColor: colors.card,
                  borderColor: colors.primary,
                  borderLeftWidth: 3,
                },
              ]}
            >
              <Text style={[styles.infoTitle, { color: colors.primary }]}>
                Agente CBF
              </Text>
              <Text style={[styles.infoText, { color: colors.mutedForeground }]}>
                Contamos com agente CBF credenciado (Reg. 4965) para assessoria
                em transferências e registros profissionais.
              </Text>
            </View>

            <Pressable
              onPress={() => router.navigate("/avaliacao")}
              style={({ pressed }) => [
                styles.ctaButton,
                { backgroundColor: colors.primary, opacity: pressed ? 0.85 : 1 },
              ]}
              testID="cta-avaliacao"
            >
              <Text style={[styles.ctaButtonText, { color: colors.primaryForeground }]}>
                Inscrever-se para Avaliação
              </Text>
            </Pressable>
          </>
        )}

        {active === "alojamento" && (
          <>
            <Text style={[styles.pageTitle, { color: colors.foreground }]}>
              ALOJAMENTO
            </Text>
            <View style={[styles.titleBar, { backgroundColor: colors.primary }]} />
            <Text style={[styles.pageSubtitle, { color: colors.mutedForeground }]}>
              Estrutura para 120 atletas com refeições e área de estudo
            </Text>

            {HOUSING_PACKAGES.map((pkg) => (
              <View
                key={pkg.name}
                style={[
                  styles.housingCard,
                  {
                    backgroundColor: colors.card,
                    borderColor: colors.border,
                  },
                ]}
              >
                <View style={[styles.housingDot, { backgroundColor: pkg.color }]} />
                <View style={styles.housingInfo}>
                  <Text
                    style={[styles.housingName, { color: colors.foreground }]}
                  >
                    {pkg.name}
                  </Text>
                  <Text
                    style={[styles.housingFeatures, { color: colors.mutedForeground }]}
                  >
                    Hospedagem + Alimentação + Estudo
                  </Text>
                </View>
                <Text style={[styles.housingPrice, { color: pkg.color }]}>
                  {pkg.price}
                  <Text style={[styles.housingPriceSuffix, { color: colors.mutedForeground }]}>
                    {" "}/mês
                  </Text>
                </Text>
              </View>
            ))}

            <View
              style={[
                styles.infoCard,
                {
                  backgroundColor: colors.card,
                  borderColor: colors.primary,
                  borderLeftWidth: 3,
                },
              ]}
            >
              <Text style={[styles.infoTitle, { color: colors.primary }]}>
                Estrutura completa
              </Text>
              <Text style={[styles.infoText, { color: colors.mutedForeground }]}>
                Alojamento para atletas de fora da cidade, com refeitório,
                área de estudo e acompanhamento pedagógico incluídos em todos
                os pacotes.
              </Text>
            </View>
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  ctaButton: {
    borderRadius: 12,
    paddingVertical: 15,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 4,
  },
  ctaButtonText: {
    fontSize: 15,
    fontWeight: "700",
    fontFamily: "Inter_700Bold",
    letterSpacing: 0.3,
  },
  container: { flex: 1 },
  tabBar: {
    flexDirection: "row",
    borderBottomWidth: 1,
    paddingHorizontal: 20,
  },
  tab: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 14,
    borderBottomWidth: 2,
    borderBottomColor: "transparent",
  },
  tabText: {
    fontSize: 13,
    letterSpacing: 0.5,
  },
  scrollView: { flex: 1 },
  content: { padding: 20, gap: 16 },
  pageTitle: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 3,
    fontFamily: "Inter_700Bold",
    marginBottom: 2,
  },
  titleBar: { width: 28, height: 2, marginBottom: 4 },
  pageSubtitle: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    lineHeight: 20,
    marginBottom: 8,
  },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  categoryCard: {
    width: "22%",
    borderRadius: 10,
    borderWidth: 1,
    padding: 10,
    alignItems: "center",
    gap: 4,
  },
  categoryName: {
    fontSize: 12,
    fontWeight: "700",
    fontFamily: "Inter_700Bold",
  },
  categoryAge: { fontSize: 10, fontFamily: "Inter_400Regular" },
  infoCard: {
    borderRadius: 12,
    padding: 16,
    gap: 8,
    borderWidth: 1,
  },
  infoTitle: {
    fontSize: 13,
    fontWeight: "700",
    letterSpacing: 0.5,
    fontFamily: "Inter_700Bold",
  },
  infoText: {
    fontSize: 13,
    lineHeight: 20,
    fontFamily: "Inter_400Regular",
  },
  baseCard: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 16,
    gap: 10,
  },
  baseCardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  baseSub: {
    fontSize: 22,
    fontWeight: "700",
    fontFamily: "Inter_700Bold",
    letterSpacing: 1,
  },
  baseAge: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  basePriceBadge: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 10,
    alignItems: "flex-end",
  },
  basePriceLabel: { fontSize: 10, fontFamily: "Inter_400Regular" },
  basePrice: {
    fontSize: 18,
    fontWeight: "700",
    fontFamily: "Inter_700Bold",
  },
  basePriceBJ: { fontSize: 10, fontFamily: "Inter_400Regular", marginTop: 2 },
  baseDescription: {
    fontSize: 13,
    lineHeight: 20,
    fontFamily: "Inter_400Regular",
  },
  housingCard: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  housingDot: { width: 10, height: 10, borderRadius: 5 },
  housingInfo: { flex: 1, gap: 3 },
  housingName: {
    fontSize: 16,
    fontWeight: "600",
    fontFamily: "Inter_600SemiBold",
  },
  housingFeatures: { fontSize: 11, fontFamily: "Inter_400Regular" },
  housingPrice: {
    fontSize: 16,
    fontWeight: "700",
    fontFamily: "Inter_700Bold",
  },
  housingPriceSuffix: { fontSize: 12, fontWeight: "400" },
});
