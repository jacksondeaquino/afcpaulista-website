import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React from "react";
import {
  Alert,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColors } from "@/hooks/useColors";

const WHATSAPP_NUMBER = "5511947408876";
const WHATSAPP_MESSAGE =
  "Olá, AFC Paulista! Gostaria de mais informações sobre o clube.";

const CBF_AGENT_NUMBER = "5511957716614";
const EMAIL = "afcpaulista@gmail.com";
const ADDRESS =
  "Estrada Municipal Bento Rodrigues Dos Santos, 193\nBom Jesus Dos Perdões - SP";

function openWhatsApp(phone: string, message: string) {
  const encoded = encodeURIComponent(message);
  const url =
    Platform.OS === "web"
      ? `https://wa.me/${phone}?text=${encoded}`
      : `whatsapp://send?phone=${phone}&text=${encoded}`;
  Linking.canOpenURL(url)
    .then((supported) => {
      if (supported || Platform.OS === "web") {
        return Linking.openURL(url);
      } else {
        return Linking.openURL(`https://wa.me/${phone}?text=${encoded}`);
      }
    })
    .catch(() => Alert.alert("Erro", "Não foi possível abrir o WhatsApp."));
}

function openEmail() {
  Linking.openURL(`mailto:${EMAIL}`).catch(() =>
    Alert.alert("Erro", "Não foi possível abrir o e-mail.")
  );
}

function openMaps() {
  const query = encodeURIComponent(ADDRESS.replace(/\n/g, ", "));
  const url =
    Platform.OS === "ios"
      ? `maps://?q=${query}`
      : `geo:0,0?q=${query}`;
  Linking.openURL(url).catch(() =>
    Linking.openURL(`https://maps.google.com/?q=${query}`)
  );
}

interface ContactButtonProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  onPress: () => void;
  primary?: boolean;
  testID?: string;
}

function ContactButton({
  icon,
  label,
  value,
  onPress,
  primary,
  testID,
}: ContactButtonProps) {
  const colors = useColors();
  return (
    <Pressable
      onPress={() => {
        Haptics.impactAsync(
          primary
            ? Haptics.ImpactFeedbackStyle.Heavy
            : Haptics.ImpactFeedbackStyle.Light
        );
        onPress();
      }}
      style={({ pressed }) => [
        styles.contactButton,
        {
          backgroundColor: primary ? colors.primary : colors.card,
          borderColor: primary ? colors.primary : colors.border,
          opacity: pressed ? 0.85 : 1,
        },
      ]}
      testID={testID}
    >
      <View
        style={[
          styles.iconWrap,
          {
            backgroundColor: primary
              ? "rgba(0,0,0,0.15)"
              : colors.secondary,
          },
        ]}
      >
        {icon}
      </View>
      <View style={styles.buttonText}>
        <Text
          style={[
            styles.buttonLabel,
            { color: primary ? colors.primaryForeground : colors.mutedForeground },
          ]}
        >
          {label}
        </Text>
        <Text
          style={[
            styles.buttonValue,
            {
              color: primary ? colors.primaryForeground : colors.foreground,
            },
          ]}
        >
          {value}
        </Text>
      </View>
      <Ionicons
        name="chevron-forward"
        size={18}
        color={primary ? colors.primaryForeground : colors.mutedForeground}
      />
    </Pressable>
  );
}

export default function ContatoScreen() {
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
          CONTATO
        </Text>
        <View style={[styles.titleBar, { backgroundColor: colors.primary }]} />
        <Text style={[styles.pageSubtitle, { color: colors.mutedForeground }]}>
          Fale diretamente com a diretoria do AFC Paulista
        </Text>
      </View>

      {/* WhatsApp CTA Hero */}
      <Pressable
        onPress={() => {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          openWhatsApp(WHATSAPP_NUMBER, WHATSAPP_MESSAGE);
        }}
        style={({ pressed }) => [
          styles.whatsappHero,
          {
            backgroundColor: colors.primary,
            opacity: pressed ? 0.9 : 1,
          },
        ]}
        testID="whatsapp-cta"
      >
        <View style={styles.whatsappIconContainer}>
          <MaterialCommunityIcons
            name="whatsapp"
            size={36}
            color={colors.primaryForeground}
          />
        </View>
        <View style={styles.whatsappText}>
          <Text
            style={[styles.whatsappLabel, { color: colors.primaryForeground }]}
          >
            FALAR NO WHATSAPP
          </Text>
          <Text
            style={[
              styles.whatsappNumber,
              { color: colors.primaryForeground },
            ]}
          >
            (11) 94740-8876
          </Text>
          <Text
            style={[
              styles.whatsappNames,
              { color: colors.primaryForeground, opacity: 0.75 },
            ]}
          >
            Flávia · Gabriel · Adilson
          </Text>
        </View>
        <Ionicons
          name="arrow-forward"
          size={22}
          color={colors.primaryForeground}
        />
      </Pressable>

      {/* Direct Contacts */}
      <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>
        OUTROS CONTATOS
      </Text>

      <View style={styles.contactList}>
        <ContactButton
          icon={
            <MaterialCommunityIcons
              name="whatsapp"
              size={20}
              color={colors.primary}
            />
          }
          label="Agente CBF (Reg. 4965)"
          value="(11) 95771-6614 · Hélio da Silva"
          onPress={() =>
            openWhatsApp(
              CBF_AGENT_NUMBER,
              "Olá, Hélio! Gostaria de informações sobre o AFC Paulista."
            )
          }
          testID="cbf-agent-whatsapp"
        />

        <ContactButton
          icon={<Ionicons name="mail" size={20} color={colors.primary} />}
          label="E-mail"
          value={EMAIL}
          onPress={openEmail}
          testID="email-contact"
        />
      </View>

      {/* Address */}
      <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>
        LOCALIZAÇÃO
      </Text>
      <Pressable
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          openMaps();
        }}
        style={({ pressed }) => [
          styles.addressCard,
          {
            backgroundColor: colors.card,
            borderColor: colors.border,
            opacity: pressed ? 0.85 : 1,
          },
        ]}
        testID="address-map"
      >
        <Ionicons name="location" size={24} color={colors.primary} />
        <View style={styles.addressText}>
          <Text style={[styles.addressMain, { color: colors.foreground }]}>
            CT AFC Paulista
          </Text>
          <Text style={[styles.addressDetail, { color: colors.mutedForeground }]}>
            {ADDRESS}
          </Text>
        </View>
        <Ionicons
          name="map-outline"
          size={18}
          color={colors.mutedForeground}
        />
      </Pressable>

      {/* Patrocínio */}
      <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>
        PATROCÍNIO
      </Text>
      <View
        style={[
          styles.sponsorCard,
          {
            backgroundColor: colors.card,
            borderColor: colors.primary,
            borderLeftWidth: 3,
          },
        ]}
      >
        <Text style={[styles.sponsorTitle, { color: colors.primary }]}>
          Apoie o projeto
        </Text>
        <Text style={[styles.sponsorText, { color: colors.mutedForeground }]}>
          O AFC Paulista tem um custo mensal de{" "}
          <Text style={{ color: colors.primary, fontFamily: "Inter_700Bold" }}>
            R$ 75.000
          </Text>{" "}
          para operar. Temos cotas de patrocínio de Lata a Diamante. Entre em
          contato pelo WhatsApp para saber mais.
        </Text>
        <Pressable
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            openWhatsApp(
              WHATSAPP_NUMBER,
              "Olá, AFC Paulista! Tenho interesse em patrocinar o projeto."
            );
          }}
          style={({ pressed }) => [
            styles.sponsorButton,
            {
              borderColor: colors.primary,
              opacity: pressed ? 0.8 : 1,
            },
          ]}
          testID="sponsor-cta"
        >
          <Text style={[styles.sponsorButtonText, { color: colors.primary }]}>
            Quero patrocinar
          </Text>
        </Pressable>
      </View>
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
  whatsappHero: {
    borderRadius: 16,
    padding: 20,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  whatsappIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "rgba(0,0,0,0.15)",
    alignItems: "center",
    justifyContent: "center",
  },
  whatsappText: { flex: 1, gap: 2 },
  whatsappLabel: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 2,
    fontFamily: "Inter_700Bold",
  },
  whatsappNumber: {
    fontSize: 20,
    fontWeight: "700",
    fontFamily: "Inter_700Bold",
    letterSpacing: 0.5,
  },
  whatsappNames: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  sectionLabel: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 2,
    fontFamily: "Inter_700Bold",
    marginBottom: -4,
  },
  contactList: { gap: 10 },
  contactButton: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  iconWrap: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonText: { flex: 1, gap: 2 },
  buttonLabel: { fontSize: 11, fontFamily: "Inter_400Regular" },
  buttonValue: {
    fontSize: 13,
    fontWeight: "500",
    fontFamily: "Inter_500Medium",
  },
  addressCard: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 16,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
  },
  addressText: { flex: 1, gap: 4 },
  addressMain: {
    fontSize: 15,
    fontWeight: "600",
    fontFamily: "Inter_600SemiBold",
  },
  addressDetail: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    lineHeight: 18,
  },
  sponsorCard: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 16,
    gap: 10,
  },
  sponsorTitle: {
    fontSize: 14,
    fontWeight: "700",
    letterSpacing: 0.5,
    fontFamily: "Inter_700Bold",
  },
  sponsorText: {
    fontSize: 13,
    lineHeight: 20,
    fontFamily: "Inter_400Regular",
  },
  sponsorButton: {
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: "center",
    marginTop: 4,
  },
  sponsorButtonText: {
    fontSize: 13,
    fontWeight: "600",
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 0.5,
  },
});
