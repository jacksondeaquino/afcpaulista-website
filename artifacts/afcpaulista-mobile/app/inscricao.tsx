import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useCreateRegistration } from "@workspace/api-client-react";
import type { RegistrationInput } from "@workspace/api-client-react";
import * as Haptics from "expo-haptics";
import { router, Stack } from "expo-router";
import React, { useMemo, useState } from "react";
import {
  Alert,
  Linking,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColors } from "@/hooks/useColors";

const WHATSAPP_NUMBER = "5511947408876";

const CATEGORIES = [
  "Sub-7",
  "Sub-8",
  "Sub-9",
  "Sub-10",
  "Sub-11",
  "Sub-12",
  "Sub-13",
  "Sub-14",
];

const TOTAL_STEPS = 3;

// Escolinha is aimed at roughly 6–13 year-olds; allow a small margin.
const MIN_AGE = 5;
const MAX_AGE = 15;

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

// Keeps only digits and formats as DD/MM/AAAA while typing.
function maskDate(text: string) {
  const digits = text.replace(/\D/g, "").slice(0, 8);
  const parts = [digits.slice(0, 2), digits.slice(2, 4), digits.slice(4, 8)];
  return parts.filter(Boolean).join("/");
}

// Keeps only digits and formats as (XX) XXXXX-XXXX while typing.
function maskPhone(text: string) {
  const d = text.replace(/\D/g, "").slice(0, 11);
  if (d.length <= 2) return d.length ? `(${d}` : "";
  if (d.length <= 7) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

// Parses a DD/MM/AAAA string into a real Date, or null when invalid.
function parseDate(ddmmyyyy: string): Date | null {
  const m = ddmmyyyy.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (!m) return null;
  const day = Number(m[1]);
  const month = Number(m[2]);
  const year = Number(m[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  const date = new Date(year, month - 1, day);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }
  const now = new Date();
  if (date > now || year < 1990) return null;
  return date;
}

function toISODate(date: Date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function ageFrom(date: Date) {
  const now = new Date();
  let age = now.getFullYear() - date.getFullYear();
  const before =
    now.getMonth() < date.getMonth() ||
    (now.getMonth() === date.getMonth() && now.getDate() < date.getDate());
  if (before) age -= 1;
  return age;
}

function suggestCategoria(age: number) {
  return `Sub-${clamp(age + 1, 7, 14)}`;
}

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
      }
      return Linking.openURL(`https://wa.me/${phone}?text=${encoded}`);
    })
    .catch(() => Alert.alert("Erro", "Não foi possível abrir o WhatsApp."));
}

interface FieldProps {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  keyboardType?: "default" | "phone-pad" | "number-pad" | "email-address";
  autoCapitalize?: "none" | "words" | "sentences";
  maxLength?: number;
  testID?: string;
}

function Field({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType = "default",
  autoCapitalize = "sentences",
  maxLength,
  testID,
}: FieldProps) {
  const colors = useColors();
  return (
    <View style={styles.field}>
      <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>
        {label}
      </Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.mutedForeground}
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize}
        maxLength={maxLength}
        testID={testID}
        style={[
          styles.input,
          {
            backgroundColor: colors.input,
            borderColor: colors.border,
            color: colors.foreground,
          },
        ]}
      />
    </View>
  );
}

export default function InscricaoScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const createRegistration = useCreateRegistration();

  const [step, setStep] = useState(1);
  const [done, setDone] = useState(false);

  const [nomeAtleta, setNomeAtleta] = useState("");
  const [dataNascimento, setDataNascimento] = useState("");
  const [categoria, setCategoria] = useState("");
  const [categoriaTouched, setCategoriaTouched] = useState(false);
  const [nomeResponsavel, setNomeResponsavel] = useState("");
  const [telefone, setTelefone] = useState("");
  const [cidade, setCidade] = useState("");
  const [email, setEmail] = useState("");

  const birthDate = useMemo(() => parseDate(dataNascimento), [dataNascimento]);
  const age = birthDate ? ageFrom(birthDate) : null;
  const suggested = age !== null ? suggestCategoria(age) : null;

  // Auto-fill the category from the birth date until the user picks manually.
  const effectiveCategoria =
    categoriaTouched && categoria ? categoria : suggested ?? categoria;

  const phoneDigits = telefone.replace(/\D/g, "");
  const ageInRange = age !== null && age >= MIN_AGE && age <= MAX_AGE;

  const step1Valid =
    nomeAtleta.trim().length >= 2 && birthDate !== null && ageInRange;
  const step2Valid =
    !!effectiveCategoria &&
    nomeResponsavel.trim().length >= 2 &&
    phoneDigits.length >= 10 &&
    cidade.trim().length >= 2;

  function next() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setStep((s) => Math.min(s + 1, TOTAL_STEPS));
  }

  function back() {
    if (step === 1) {
      router.back();
      return;
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setStep((s) => Math.max(s - 1, 1));
  }

  async function submit() {
    if (!birthDate) return;

    const payload: RegistrationInput = {
      tipo: "escolinha",
      nomeAtleta: nomeAtleta.trim(),
      dataNascimento: toISODate(birthDate),
      nomeResponsavel: nomeResponsavel.trim(),
      telefone: telefone.trim(),
      cidade: cidade.trim(),
      categoria: effectiveCategoria,
      ...(email.trim() ? { email: email.trim() } : {}),
    };

    try {
      await createRegistration.mutateAsync({ data: payload });
    } catch {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert(
        "Erro ao enviar",
        "Não foi possível salvar a inscrição. Tente novamente."
      );
      return;
    }

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    const lines = [
      "Olá, AFC Paulista! Quero inscrever na Escolinha:",
      `Atleta: ${payload.nomeAtleta}`,
      `Nascimento: ${dataNascimento}`,
      `Categoria: ${payload.categoria}`,
      `Responsável: ${payload.nomeResponsavel}`,
      `Telefone: ${payload.telefone}`,
      `Cidade: ${payload.cidade}`,
      ...(payload.email ? [`E-mail: ${payload.email}`] : []),
    ];
    openWhatsApp(WHATSAPP_NUMBER, lines.join("\n"));
    setDone(true);
  }

  const topPadding = Platform.OS === "web" ? 24 : insets.top;

  if (done) {
    return (
      <View
        style={[
          styles.container,
          styles.successWrap,
          { backgroundColor: colors.background, paddingTop: topPadding + 40 },
        ]}
      >
        <Stack.Screen options={{ title: "Inscrição", headerShown: false }} />
        <View
          style={[styles.successIcon, { backgroundColor: colors.secondary }]}
        >
          <Ionicons name="checkmark" size={44} color={colors.primary} />
        </View>
        <Text style={[styles.successTitle, { color: colors.foreground }]}>
          Inscrição enviada!
        </Text>
        <Text style={[styles.successText, { color: colors.mutedForeground }]}>
          Recebemos os dados de {nomeAtleta.trim()}. Abrimos o WhatsApp para você
          confirmar com a nossa equipe. Em breve entraremos em contato.
        </Text>
        <Pressable
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            router.back();
          }}
          style={({ pressed }) => [
            styles.primaryButton,
            { backgroundColor: colors.primary, opacity: pressed ? 0.85 : 1 },
          ]}
          testID="inscricao-done"
        >
          <Text
            style={[styles.primaryButtonText, { color: colors.primaryForeground }]}
          >
            Concluir
          </Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Stack.Screen options={{ title: "Inscrição" }} />
      <KeyboardAwareScrollView
        style={styles.flex}
        contentContainerStyle={[
          styles.content,
          { paddingTop: 16, paddingBottom: insets.bottom + 120 },
        ]}
        showsVerticalScrollIndicator={false}
        bottomOffset={20}
      >
        {/* Progress */}
        <View style={styles.progressRow}>
          {Array.from({ length: TOTAL_STEPS }).map((_, i) => (
            <View
              key={i}
              style={[
                styles.progressDot,
                {
                  backgroundColor:
                    i < step ? colors.primary : colors.border,
                },
              ]}
            />
          ))}
        </View>
        <Text style={[styles.stepLabel, { color: colors.mutedForeground }]}>
          PASSO {step} DE {TOTAL_STEPS}
        </Text>

        {step === 1 && (
          <View style={styles.stepBlock}>
            <Text style={[styles.stepTitle, { color: colors.foreground }]}>
              Dados do atleta
            </Text>
            <Field
              label="Nome completo do atleta"
              value={nomeAtleta}
              onChangeText={setNomeAtleta}
              placeholder="Ex.: João da Silva"
              autoCapitalize="words"
              testID="field-nome-atleta"
            />
            <Field
              label="Data de nascimento"
              value={dataNascimento}
              onChangeText={(t) => setDataNascimento(maskDate(t))}
              placeholder="DD/MM/AAAA"
              keyboardType="number-pad"
              maxLength={10}
              testID="field-data-nascimento"
            />
            {dataNascimento.length === 10 && !birthDate && (
              <Text style={[styles.hintError, { color: colors.destructive }]}>
                Data de nascimento inválida.
              </Text>
            )}
            {birthDate !== null && !ageInRange && (
              <Text style={[styles.hintError, { color: colors.destructive }]}>
                A escolinha atende atletas de {MIN_AGE} a {MAX_AGE} anos. Fale com
                a equipe pelo WhatsApp para outras categorias.
              </Text>
            )}
            {ageInRange && suggested && (
              <View
                style={[
                  styles.suggestCard,
                  { backgroundColor: colors.secondary, borderColor: colors.border },
                ]}
              >
                <MaterialCommunityIcons
                  name="lightbulb-on-outline"
                  size={18}
                  color={colors.primary}
                />
                <Text
                  style={[styles.suggestText, { color: colors.mutedForeground }]}
                >
                  {age} anos · categoria sugerida{" "}
                  <Text
                    style={{ color: colors.primary, fontFamily: "Inter_700Bold" }}
                  >
                    {suggested}
                  </Text>
                  . Você confirma no próximo passo.
                </Text>
              </View>
            )}
          </View>
        )}

        {step === 2 && (
          <View style={styles.stepBlock}>
            <Text style={[styles.stepTitle, { color: colors.foreground }]}>
              Categoria e responsável
            </Text>
            <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>
              Categoria
            </Text>
            <View style={styles.chipsRow}>
              {CATEGORIES.map((cat) => {
                const selected = effectiveCategoria === cat;
                return (
                  <Pressable
                    key={cat}
                    onPress={() => {
                      Haptics.selectionAsync();
                      setCategoria(cat);
                      setCategoriaTouched(true);
                    }}
                    style={[
                      styles.chip,
                      {
                        backgroundColor: selected
                          ? colors.primary
                          : colors.card,
                        borderColor: selected ? colors.primary : colors.border,
                      },
                    ]}
                    testID={`chip-${cat}`}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        {
                          color: selected
                            ? colors.primaryForeground
                            : colors.foreground,
                        },
                      ]}
                    >
                      {cat}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <View style={styles.spacer} />
            <Field
              label="Nome do responsável"
              value={nomeResponsavel}
              onChangeText={setNomeResponsavel}
              placeholder="Ex.: Maria da Silva"
              autoCapitalize="words"
              testID="field-nome-responsavel"
            />
            <Field
              label="Telefone (WhatsApp)"
              value={telefone}
              onChangeText={(t) => setTelefone(maskPhone(t))}
              placeholder="(11) 90000-0000"
              keyboardType="phone-pad"
              maxLength={16}
              testID="field-telefone"
            />
            <Field
              label="Cidade"
              value={cidade}
              onChangeText={setCidade}
              placeholder="Ex.: Bom Jesus dos Perdões"
              autoCapitalize="words"
              testID="field-cidade"
            />
            <Field
              label="E-mail (opcional)"
              value={email}
              onChangeText={setEmail}
              placeholder="email@exemplo.com"
              keyboardType="email-address"
              autoCapitalize="none"
              testID="field-email"
            />
          </View>
        )}

        {step === 3 && (
          <View style={styles.stepBlock}>
            <Text style={[styles.stepTitle, { color: colors.foreground }]}>
              Confirmação
            </Text>
            <View
              style={[
                styles.summaryCard,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              <SummaryRow label="Modalidade" value="Escolinha" />
              <SummaryRow label="Atleta" value={nomeAtleta.trim()} />
              <SummaryRow label="Nascimento" value={dataNascimento} />
              <SummaryRow label="Categoria" value={effectiveCategoria} />
              <SummaryRow label="Responsável" value={nomeResponsavel.trim()} />
              <SummaryRow label="Telefone" value={telefone.trim()} />
              <SummaryRow label="Cidade" value={cidade.trim()} />
              {email.trim() ? (
                <SummaryRow label="E-mail" value={email.trim()} last />
              ) : null}
            </View>
            <Text style={[styles.disclaimer, { color: colors.mutedForeground }]}>
              Ao enviar, salvamos a sua inscrição e abrimos o WhatsApp para você
              confirmar com a equipe do AFC Paulista.
            </Text>
          </View>
        )}
      </KeyboardAwareScrollView>

      {/* Footer actions */}
      <View
        style={[
          styles.footer,
          {
            backgroundColor: colors.background,
            borderTopColor: colors.border,
            paddingBottom: insets.bottom + 12,
          },
        ]}
      >
        <Pressable
          onPress={back}
          style={({ pressed }) => [
            styles.secondaryButton,
            { borderColor: colors.border, opacity: pressed ? 0.7 : 1 },
          ]}
          testID="inscricao-back"
        >
          <Text style={[styles.secondaryButtonText, { color: colors.foreground }]}>
            {step === 1 ? "Cancelar" : "Voltar"}
          </Text>
        </Pressable>

        {step < TOTAL_STEPS ? (
          <Pressable
            disabled={step === 1 ? !step1Valid : !step2Valid}
            onPress={next}
            style={({ pressed }) => [
              styles.primaryButton,
              styles.footerPrimary,
              {
                backgroundColor: colors.primary,
                opacity:
                  (step === 1 ? !step1Valid : !step2Valid)
                    ? 0.4
                    : pressed
                      ? 0.85
                      : 1,
              },
            ]}
            testID="inscricao-next"
          >
            <Text
              style={[styles.primaryButtonText, { color: colors.primaryForeground }]}
            >
              Próximo
            </Text>
          </Pressable>
        ) : (
          <Pressable
            disabled={createRegistration.isPending}
            onPress={submit}
            style={({ pressed }) => [
              styles.primaryButton,
              styles.footerPrimary,
              {
                backgroundColor: colors.primary,
                opacity: createRegistration.isPending
                  ? 0.6
                  : pressed
                    ? 0.85
                    : 1,
              },
            ]}
            testID="inscricao-submit"
          >
            <Text
              style={[styles.primaryButtonText, { color: colors.primaryForeground }]}
            >
              {createRegistration.isPending ? "Enviando..." : "Enviar inscrição"}
            </Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

function SummaryRow({
  label,
  value,
  last,
}: {
  label: string;
  value: string;
  last?: boolean;
}) {
  const colors = useColors();
  return (
    <View
      style={[
        styles.summaryRow,
        !last && { borderBottomColor: colors.border, borderBottomWidth: 1 },
      ]}
    >
      <Text style={[styles.summaryLabel, { color: colors.mutedForeground }]}>
        {label}
      </Text>
      <Text style={[styles.summaryValue, { color: colors.foreground }]}>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  flex: { flex: 1 },
  content: { paddingHorizontal: 20 },
  progressRow: { flexDirection: "row", gap: 6, marginBottom: 10 },
  progressDot: { flex: 1, height: 4, borderRadius: 2 },
  stepLabel: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 2,
    fontFamily: "Inter_700Bold",
    marginBottom: 16,
  },
  stepBlock: { gap: 14 },
  stepTitle: {
    fontSize: 20,
    fontWeight: "700",
    fontFamily: "Inter_700Bold",
    letterSpacing: 0.3,
    marginBottom: 2,
  },
  field: { gap: 6 },
  fieldLabel: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    fontWeight: "500",
  },
  input: {
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: Platform.OS === "ios" ? 14 : 10,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
  },
  hintError: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    marginTop: -6,
  },
  suggestCard: {
    flexDirection: "row",
    gap: 10,
    alignItems: "flex-start",
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    marginTop: 2,
  },
  suggestText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 19,
    fontFamily: "Inter_400Regular",
  },
  chipsRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: {
    borderRadius: 999,
    borderWidth: 1,
    paddingVertical: 8,
    paddingHorizontal: 14,
  },
  chipText: {
    fontSize: 13,
    fontWeight: "600",
    fontFamily: "Inter_600SemiBold",
  },
  spacer: { height: 2 },
  summaryCard: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 16,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    gap: 12,
  },
  summaryLabel: { fontSize: 12, fontFamily: "Inter_400Regular" },
  summaryValue: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    fontWeight: "600",
    flexShrink: 1,
    textAlign: "right",
  },
  disclaimer: {
    fontSize: 12,
    lineHeight: 18,
    fontFamily: "Inter_400Regular",
  },
  footer: {
    flexDirection: "row",
    gap: 12,
    paddingHorizontal: 20,
    paddingTop: 12,
    borderTopWidth: 1,
  },
  secondaryButton: {
    borderRadius: 12,
    borderWidth: 1,
    paddingVertical: 15,
    paddingHorizontal: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  secondaryButtonText: {
    fontSize: 14,
    fontWeight: "600",
    fontFamily: "Inter_600SemiBold",
  },
  primaryButton: {
    borderRadius: 12,
    paddingVertical: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  footerPrimary: { flex: 1 },
  primaryButtonText: {
    fontSize: 15,
    fontWeight: "700",
    fontFamily: "Inter_700Bold",
    letterSpacing: 0.3,
  },
  successWrap: {
    alignItems: "center",
    paddingHorizontal: 32,
    gap: 16,
  },
  successIcon: {
    width: 88,
    height: 88,
    borderRadius: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  successTitle: {
    fontSize: 22,
    fontWeight: "700",
    fontFamily: "Inter_700Bold",
  },
  successText: {
    fontSize: 14,
    lineHeight: 21,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
  },
});
