import { Ionicons } from "@expo/vector-icons";
import { useCreateTryout } from "@workspace/api-client-react";
import type { Tryout, TryoutInput } from "@workspace/api-client-react";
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

const CATEGORIAS = ["Sub 15", "Sub 17", "Sub 20"] as const;

const POSICOES = [
  "Goleiro",
  "Zagueiro",
  "Lateral",
  "Volante",
  "Meio-Campo",
  "Ponta",
  "Atacante",
];

const MIN_AGE = 12;
const MAX_AGE = 25;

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
  if (date > now || year < 1980) return null;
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

type TextField =
  | "nome"
  | "sobrenome"
  | "dataNascimento"
  | "nomeResponsavel"
  | "telefoneResponsavel"
  | "endereco"
  | "cidade"
  | "documento"
  | "telefone"
  | "email"
  | "experiencia"
  | "motivacao"
  | "videoLink";

type Step =
  | { kind: "categoria" }
  | {
      kind: "text";
      id: TextField;
      title: string;
      hint?: string;
      placeholder?: string;
      keyboardType?: "default" | "phone-pad" | "number-pad" | "email-address" | "url";
      autoCapitalize?: "none" | "words" | "sentences";
      multiline?: boolean;
      mask?: "date" | "phone";
    }
  | { kind: "posicao" }
  | { kind: "moradorBJ" }
  | { kind: "review" };

export default function AvaliacaoScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const createTryout = useCreateTryout();

  const [stepIndex, setStepIndex] = useState(0);
  const [result, setResult] = useState<Tryout | null>(null);

  const [form, setForm] = useState<Record<TextField, string>>({
    nome: "",
    sobrenome: "",
    dataNascimento: "",
    nomeResponsavel: "",
    telefoneResponsavel: "",
    endereco: "",
    cidade: "",
    documento: "",
    telefone: "",
    email: "",
    experiencia: "",
    motivacao: "",
    videoLink: "",
  });
  const [categoria, setCategoria] = useState("");
  const [posicao, setPosicao] = useState("");
  const [moradorBJ, setMoradorBJ] = useState<boolean | null>(null);

  const birthDate = useMemo(
    () => parseDate(form.dataNascimento),
    [form.dataNascimento],
  );
  const age = birthDate ? ageFrom(birthDate) : null;
  const isMinor = age !== null && age < 18;
  const ageInRange = age !== null && age >= MIN_AGE && age <= MAX_AGE;

  const steps: Step[] = useMemo(() => {
    const list: Step[] = [
      { kind: "categoria" },
      {
        kind: "text",
        id: "nome",
        title: "Qual é o seu nome?",
        hint: "Apenas o primeiro nome.",
        placeholder: "Ex.: João",
        autoCapitalize: "words",
      },
      {
        kind: "text",
        id: "sobrenome",
        title: "E o seu sobrenome?",
        hint: "Como está no documento.",
        placeholder: "Ex.: Silva",
        autoCapitalize: "words",
      },
      {
        kind: "text",
        id: "dataNascimento",
        title: "Qual a sua data de nascimento?",
        hint: "Usamos para confirmar sua categoria.",
        placeholder: "DD/MM/AAAA",
        keyboardType: "number-pad",
        mask: "date",
      },
    ];
    if (isMinor) {
      list.push(
        {
          kind: "text",
          id: "nomeResponsavel",
          title: "Qual o nome do seu responsável?",
          hint: "Obrigatório para menores de 18 anos.",
          placeholder: "Nome completo do responsável",
          autoCapitalize: "words",
        },
        {
          kind: "text",
          id: "telefoneResponsavel",
          title: "Qual o telefone do responsável?",
          hint: "Com DDD.",
          placeholder: "(11) 90000-0000",
          keyboardType: "phone-pad",
          mask: "phone",
        },
      );
    }
    list.push(
      {
        kind: "text",
        id: "endereco",
        title: "Qual o seu endereço?",
        hint: "Rua, número e bairro.",
        placeholder: "Ex.: Rua das Flores, 123 - Centro",
      },
      {
        kind: "text",
        id: "cidade",
        title: "Em qual cidade você mora?",
        placeholder: "Ex.: São Paulo / SP",
        autoCapitalize: "words",
      },
      {
        kind: "text",
        id: "documento",
        title: "Qual o número do seu documento?",
        hint: "CPF ou RG.",
        placeholder: "Ex.: 123.456.789-00",
      },
      {
        kind: "text",
        id: "telefone",
        title: "Qual o seu telefone?",
        hint: "Com DDD, de preferência WhatsApp.",
        placeholder: "(11) 90000-0000",
        keyboardType: "phone-pad",
        mask: "phone",
      },
      {
        kind: "text",
        id: "email",
        title: "Qual o seu e-mail?",
        hint: "Enviaremos a confirmação para ele.",
        placeholder: "voce@email.com",
        keyboardType: "email-address",
        autoCapitalize: "none",
      },
      { kind: "posicao" },
      {
        kind: "text",
        id: "experiencia",
        title: "Conte sua experiência no futebol.",
        hint: "Clubes anteriores, tempo de prática, competições.",
        placeholder: "Ex.: 3 anos no clube da minha cidade...",
        multiline: true,
      },
      {
        kind: "text",
        id: "motivacao",
        title: "Por que você quer jogar no AFC Paulista?",
        hint: "Conte seus sonhos e objetivos.",
        placeholder: "Escreva aqui...",
        multiline: true,
      },
      {
        kind: "text",
        id: "videoLink",
        title: "Cole o link do seu vídeo de avaliação.",
        hint: "YouTube, Google Drive ou outro link público.",
        placeholder: "https://...",
        keyboardType: "url",
        autoCapitalize: "none",
      },
      { kind: "moradorBJ" },
      { kind: "review" },
    );
    return list;
  }, [isMinor]);

  const step = steps[Math.min(stepIndex, steps.length - 1)];

  function currentValid(): boolean {
    if (step.kind === "categoria") return !!categoria;
    if (step.kind === "posicao") return !!posicao;
    if (step.kind === "moradorBJ") return moradorBJ !== null;
    if (step.kind === "review") return true;
    const value = form[step.id].trim();
    if (!value) return false;
    if (step.id === "dataNascimento") return birthDate !== null && ageInRange;
    if (step.id === "email") return /.+@.+\..+/.test(value);
    return true;
  }

  function next() {
    if (!currentValid()) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setStepIndex((s) => Math.min(s + 1, steps.length - 1));
  }

  function back() {
    if (stepIndex === 0) {
      router.back();
      return;
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setStepIndex((s) => Math.max(s - 1, 0));
  }

  async function submit() {
    if (!birthDate) return;

    const payload: TryoutInput = {
      nome: form.nome.trim(),
      sobrenome: form.sobrenome.trim(),
      dataNascimento: toISODate(birthDate),
      endereco: form.endereco.trim(),
      documento: form.documento.trim(),
      telefone: form.telefone.trim(),
      email: form.email.trim(),
      cidade: form.cidade.trim(),
      categoria: categoria as (typeof CATEGORIAS)[number],
      posicao,
      experiencia: form.experiencia.trim(),
      motivacao: form.motivacao.trim(),
      videoLink: form.videoLink.trim(),
      moradorBJ: moradorBJ === true,
      source: "app",
      ...(isMinor
        ? {
            nomeResponsavel: form.nomeResponsavel.trim(),
            telefoneResponsavel: form.telefoneResponsavel.trim(),
          }
        : {}),
    };

    let created: Tryout;
    try {
      created = await createTryout.mutateAsync({ data: payload });
    } catch {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert(
        "Erro ao enviar",
        "Não foi possível enviar sua inscrição. Tente novamente.",
      );
      return;
    }

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setResult(created);
  }

  const topPadding = Platform.OS === "web" ? 24 : insets.top;
  const feePreview = moradorBJ === true ? 375 : 750;

  if (result) {
    const whatsMessage = [
      `Olá! Fiz minha inscrição para a avaliação (${result.categoria}).`,
      `Número da inscrição: ${result.id}`,
      `Atleta: ${result.nome} ${result.sobrenome}`,
      "Quero confirmar minha vaga.",
    ].join("\n");

    return (
      <View
        style={[
          styles.container,
          styles.successWrap,
          { backgroundColor: colors.background, paddingTop: topPadding + 40 },
        ]}
      >
        <Stack.Screen options={{ title: "Avaliação", headerShown: false }} />
        <View style={[styles.successIcon, { backgroundColor: colors.secondary }]}>
          <Ionicons name="checkmark" size={44} color={colors.primary} />
        </View>
        <Text style={[styles.successTitle, { color: colors.foreground }]}>
          Inscrição confirmada!
        </Text>
        <View
          style={[
            styles.numberBadge,
            { backgroundColor: colors.secondary, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.numberBadgeText, { color: colors.primary }]}>
            Inscrição Nº {result.id}
          </Text>
        </View>
        <Text style={[styles.successText, { color: colors.mutedForeground }]}>
          Taxa de avaliação: R$ {result.valor}.{"\n"}
          Guarde seu número de inscrição. Para garantir sua vaga, realize o
          pagamento e confirme pelo WhatsApp.
        </Text>
        {result.paymentLink ? (
          <Pressable
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              Linking.openURL(result.paymentLink as string);
            }}
            style={({ pressed }) => [
              styles.primaryButton,
              styles.successButton,
              { backgroundColor: colors.primary, opacity: pressed ? 0.85 : 1 },
            ]}
            testID="avaliacao-pagar"
          >
            <Text
              style={[styles.primaryButtonText, { color: colors.primaryForeground }]}
            >
              Pagar com Mercado Pago
            </Text>
          </Pressable>
        ) : (
          <Text style={[styles.successText, { color: colors.mutedForeground }]}>
            O link de pagamento será enviado pelo WhatsApp.
          </Text>
        )}
        <Pressable
          onPress={() => openWhatsApp(WHATSAPP_NUMBER, whatsMessage)}
          style={({ pressed }) => [
            styles.secondaryButton,
            styles.successButton,
            { borderColor: colors.border, opacity: pressed ? 0.7 : 1 },
          ]}
          testID="avaliacao-whatsapp"
        >
          <Text style={[styles.secondaryButtonText, { color: colors.foreground }]}>
            Confirmar no WhatsApp
          </Text>
        </Pressable>
        <Pressable
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            router.back();
          }}
          testID="avaliacao-done"
        >
          <Text style={[styles.doneLink, { color: colors.mutedForeground }]}>
            Concluir
          </Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Stack.Screen options={{ title: "Avaliação" }} />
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
          <View
            style={[
              styles.progressTrack,
              { backgroundColor: colors.border },
            ]}
          >
            <View
              style={[
                styles.progressFill,
                {
                  backgroundColor: colors.primary,
                  width: `${Math.round(((stepIndex + 1) / steps.length) * 100)}%`,
                },
              ]}
            />
          </View>
        </View>
        <Text style={[styles.stepLabel, { color: colors.mutedForeground }]}>
          PASSO {stepIndex + 1} DE {steps.length}
        </Text>

        {step.kind === "categoria" && (
          <View style={styles.stepBlock}>
            <Text style={[styles.stepTitle, { color: colors.foreground }]}>
              Qual categoria você quer disputar?
            </Text>
            <View style={styles.chipsRow}>
              {CATEGORIAS.map((cat) => {
                const selected = categoria === cat;
                return (
                  <Pressable
                    key={cat}
                    onPress={() => {
                      Haptics.selectionAsync();
                      setCategoria(cat);
                    }}
                    style={[
                      styles.bigChip,
                      {
                        backgroundColor: selected ? colors.primary : colors.card,
                        borderColor: selected ? colors.primary : colors.border,
                      },
                    ]}
                    testID={`chip-${cat}`}
                  >
                    <Text
                      style={[
                        styles.bigChipText,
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
          </View>
        )}

        {step.kind === "text" && (
          <View style={styles.stepBlock}>
            <Text style={[styles.stepTitle, { color: colors.foreground }]}>
              {step.title}
            </Text>
            {step.hint ? (
              <Text style={[styles.hint, { color: colors.mutedForeground }]}>
                {step.hint}
              </Text>
            ) : null}
            <TextInput
              value={form[step.id]}
              onChangeText={(t) => {
                const masked =
                  step.mask === "date"
                    ? maskDate(t)
                    : step.mask === "phone"
                      ? maskPhone(t)
                      : t;
                setForm((p) => ({ ...p, [step.id]: masked }));
              }}
              placeholder={step.placeholder}
              placeholderTextColor={colors.mutedForeground}
              keyboardType={step.keyboardType === "url" ? "default" : step.keyboardType}
              autoCapitalize={step.autoCapitalize ?? "sentences"}
              multiline={step.multiline}
              maxLength={step.mask === "date" ? 10 : step.mask === "phone" ? 16 : undefined}
              autoFocus
              testID={`field-${step.id}`}
              style={[
                styles.input,
                step.multiline && styles.inputMultiline,
                {
                  backgroundColor: colors.input,
                  borderColor: colors.border,
                  color: colors.foreground,
                },
              ]}
            />
            {step.id === "dataNascimento" &&
              form.dataNascimento.length === 10 &&
              !birthDate && (
                <Text style={[styles.hintError, { color: colors.destructive }]}>
                  Data de nascimento inválida.
                </Text>
              )}
            {step.id === "dataNascimento" && birthDate !== null && !ageInRange && (
              <Text style={[styles.hintError, { color: colors.destructive }]}>
                A avaliação é para atletas de {MIN_AGE} a {MAX_AGE} anos.
              </Text>
            )}
          </View>
        )}

        {step.kind === "posicao" && (
          <View style={styles.stepBlock}>
            <Text style={[styles.stepTitle, { color: colors.foreground }]}>
              Em qual posição você joga?
            </Text>
            <View style={styles.chipsRow}>
              {POSICOES.map((p) => {
                const selected = posicao === p;
                return (
                  <Pressable
                    key={p}
                    onPress={() => {
                      Haptics.selectionAsync();
                      setPosicao(p);
                    }}
                    style={[
                      styles.chip,
                      {
                        backgroundColor: selected ? colors.primary : colors.card,
                        borderColor: selected ? colors.primary : colors.border,
                      },
                    ]}
                    testID={`chip-${p}`}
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
                      {p}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        )}

        {step.kind === "moradorBJ" && (
          <View style={styles.stepBlock}>
            <Text style={[styles.stepTitle, { color: colors.foreground }]}>
              Você mora em Bom Jesus dos Perdões?
            </Text>
            <Text style={[styles.hint, { color: colors.mutedForeground }]}>
              Moradores têm 50% de desconto na taxa de avaliação.
            </Text>
            {(
              [
                { value: true, label: "Sim, moro em BJ Perdões", fee: "R$ 375" },
                { value: false, label: "Não", fee: "R$ 750" },
              ] as const
            ).map((opt) => {
              const selected = moradorBJ === opt.value;
              return (
                <Pressable
                  key={String(opt.value)}
                  onPress={() => {
                    Haptics.selectionAsync();
                    setMoradorBJ(opt.value);
                  }}
                  style={[
                    styles.optionCard,
                    {
                      backgroundColor: selected ? colors.secondary : colors.card,
                      borderColor: selected ? colors.primary : colors.border,
                    },
                  ]}
                  testID={`morador-${String(opt.value)}`}
                >
                  <Text style={[styles.optionLabel, { color: colors.foreground }]}>
                    {opt.label}
                  </Text>
                  <Text style={[styles.optionFee, { color: colors.primary }]}>
                    {opt.fee}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        )}

        {step.kind === "review" && (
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
              <SummaryRow label="Categoria" value={categoria} />
              <SummaryRow
                label="Atleta"
                value={`${form.nome.trim()} ${form.sobrenome.trim()}`}
              />
              <SummaryRow label="Nascimento" value={form.dataNascimento} />
              {isMinor ? (
                <>
                  <SummaryRow
                    label="Responsável"
                    value={form.nomeResponsavel.trim()}
                  />
                  <SummaryRow
                    label="Tel. responsável"
                    value={form.telefoneResponsavel.trim()}
                  />
                </>
              ) : null}
              <SummaryRow label="Endereço" value={form.endereco.trim()} />
              <SummaryRow label="Cidade" value={form.cidade.trim()} />
              <SummaryRow label="Documento" value={form.documento.trim()} />
              <SummaryRow label="Telefone" value={form.telefone.trim()} />
              <SummaryRow label="E-mail" value={form.email.trim()} />
              <SummaryRow label="Posição" value={posicao} />
              <SummaryRow label="Vídeo" value={form.videoLink.trim()} last />
            </View>
            <View
              style={[
                styles.feeCard,
                { backgroundColor: colors.secondary, borderColor: colors.border },
              ]}
            >
              <Text style={[styles.feeLabel, { color: colors.mutedForeground }]}>
                Taxa de avaliação
              </Text>
              <Text style={[styles.feeValue, { color: colors.primary }]}>
                R$ {feePreview}
              </Text>
            </View>
            <Text style={[styles.disclaimer, { color: colors.mutedForeground }]}>
              Ao confirmar, geramos seu número de inscrição e o link de pagamento
              via Mercado Pago (PIX ou cartão).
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
          testID="avaliacao-back"
        >
          <Text style={[styles.secondaryButtonText, { color: colors.foreground }]}>
            {stepIndex === 0 ? "Cancelar" : "Voltar"}
          </Text>
        </Pressable>

        {step.kind === "review" ? (
          <Pressable
            disabled={createTryout.isPending}
            onPress={submit}
            style={({ pressed }) => [
              styles.primaryButton,
              styles.footerPrimary,
              {
                backgroundColor: colors.primary,
                opacity: createTryout.isPending ? 0.6 : pressed ? 0.85 : 1,
              },
            ]}
            testID="avaliacao-submit"
          >
            <Text
              style={[styles.primaryButtonText, { color: colors.primaryForeground }]}
            >
              {createTryout.isPending ? "Enviando..." : "Confirmar inscrição"}
            </Text>
          </Pressable>
        ) : (
          <Pressable
            disabled={!currentValid()}
            onPress={next}
            style={({ pressed }) => [
              styles.primaryButton,
              styles.footerPrimary,
              {
                backgroundColor: colors.primary,
                opacity: !currentValid() ? 0.4 : pressed ? 0.85 : 1,
              },
            ]}
            testID="avaliacao-next"
          >
            <Text
              style={[styles.primaryButtonText, { color: colors.primaryForeground }]}
            >
              Avançar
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
  progressRow: { marginBottom: 10 },
  progressTrack: { height: 4, borderRadius: 2, overflow: "hidden" },
  progressFill: { height: 4, borderRadius: 2 },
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
  hint: {
    fontSize: 13,
    lineHeight: 19,
    fontFamily: "Inter_400Regular",
    marginTop: -8,
  },
  input: {
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: Platform.OS === "ios" ? 14 : 10,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
  },
  inputMultiline: {
    minHeight: 110,
    textAlignVertical: "top",
  },
  hintError: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    marginTop: -6,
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
  bigChip: {
    borderRadius: 14,
    borderWidth: 1,
    paddingVertical: 18,
    paddingHorizontal: 22,
    minWidth: 96,
    alignItems: "center",
  },
  bigChipText: {
    fontSize: 16,
    fontWeight: "700",
    fontFamily: "Inter_700Bold",
  },
  optionCard: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  optionLabel: {
    fontSize: 14,
    fontWeight: "600",
    fontFamily: "Inter_600SemiBold",
    flexShrink: 1,
  },
  optionFee: {
    fontSize: 16,
    fontWeight: "700",
    fontFamily: "Inter_700Bold",
  },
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
  feeCard: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  feeLabel: { fontSize: 13, fontFamily: "Inter_500Medium" },
  feeValue: {
    fontSize: 20,
    fontWeight: "700",
    fontFamily: "Inter_700Bold",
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
  numberBadge: {
    borderRadius: 999,
    borderWidth: 1,
    paddingVertical: 6,
    paddingHorizontal: 16,
  },
  numberBadgeText: {
    fontSize: 13,
    fontWeight: "700",
    fontFamily: "Inter_700Bold",
    letterSpacing: 0.5,
  },
  successText: {
    fontSize: 14,
    lineHeight: 21,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
  },
  successButton: {
    alignSelf: "stretch",
  },
  doneLink: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    marginTop: 4,
  },
});
