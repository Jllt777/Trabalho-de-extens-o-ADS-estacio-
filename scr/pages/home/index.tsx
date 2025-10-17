import React, { useState, useEffect } from "react";
import { View, Text, ScrollView, Platform, Alert, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import DateTimePicker from "@react-native-community/datetimepicker";
import { Picker } from "@react-native-picker/picker";
import { Button } from "../../components/Button";
import { supabase } from "../../lib/supabase";

type Aviao = { id: number; matricula: string };
type Inva = { id: number; nome: string };

export default function AgendarVooScreen() {
  const [avioes, setAvioes] = useState<Aviao[]>([]);
  const [invas, setInvas] = useState<Inva[]>([]);
  const [selectedPlane, setSelectedPlane] = useState<number | null>(null);
  const [selectedInstructor, setSelectedInstructor] = useState<number | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<string>("");
  const [date, setDate] = useState<Date>(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [loading, setLoading] = useState(true);
  const horarios = ["08:00", "13:00", "16:00"];


  useEffect(() => {
    const fetchData = async () => {
      try {
        const { data: avioesData, error: avioesError } = await supabase
          .from("avioes")
          .select("id, matricula")
          .order("matricula", { ascending: true });
        if (avioesError) throw avioesError;

        const { data: invasData, error: invasError } = await supabase
          .from("invas")
          .select("id, nome")
          .order("nome", { ascending: true });
        if (invasError) throw invasError;

        setAvioes((avioesData || []).map(a => ({ ...a, id: Number(a.id) })));
        setInvas((invasData || []).map(i => ({ ...i, id: Number(i.id) })));
      } catch (err) {
        console.error("Erro ao carregar dados:", err);
        Alert.alert("Erro", "Não foi possível carregar aviões ou instrutores.");
      }
       finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const hoje = new Date();
  const diaSemana = hoje.getDay();
  const inicioSemana = new Date(hoje);
  inicioSemana.setDate(hoje.getDate() - (diaSemana === 0 ? 6 : diaSemana - 1));
  inicioSemana.setHours(0, 0, 0, 0);
  const fimSemana = new Date(inicioSemana);
  fimSemana.setDate(inicioSemana.getDate() + 6);
  fimSemana.setHours(23, 59, 59, 999);

  const onChangeDate = (event: any, selectedDate?: Date) => {
    if (Platform.OS === "android") setShowDatePicker(false);
    if (!selectedDate) return;

    let clamped = new Date(selectedDate);
    if (clamped < inicioSemana) clamped = new Date(inicioSemana);
    if (clamped > fimSemana) clamped = new Date(fimSemana);
    setDate(clamped);
  };

  const handleAgendar = async () => {
  if (!selectedPlane || !selectedInstructor || !selectedSlot) {
    Alert.alert("Atenção", "Selecione avião, instrutor e horário antes de agendar.");
    return;
  }

  const aviaoSelecionado = avioes.find((a) => a.id === selectedPlane);
  const instrutorSelecionado = invas.find((i) => i.id === selectedInstructor);

  Alert.alert(
    "Confirmar Agendamento",
    `Avião: ${aviaoSelecionado?.matricula}\n` +
      `Instrutor: ${instrutorSelecionado?.nome}\n` +
      `Data: ${date.toLocaleDateString()}\nHorário: ${selectedSlot}`,
    [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Confirmar",
        onPress: async () => {
          try {
            const { data: userData, error: userError } = await supabase.auth.getUser();
            if (userError || !userData.user) {
              Alert.alert("Erro", "Usuário não autenticado.");
              return;
            }

            const userId = userData.user.id;
            const diaFormatado = date.toISOString().split("T")[0];

            const { data: conflito, error: conflitoError } = await supabase
              .from("escala")
              .select("*")
              .eq("dia", diaFormatado)
              .eq("horario", selectedSlot)
              .or(`aviao.eq.${selectedPlane},inva.eq.${selectedInstructor}`);

            if (conflitoError) {
              console.error("Erro ao verificar conflito:", conflitoError);
              Alert.alert("Erro", "Não foi possível verificar disponibilidade.");
              return;
            }

            if (conflito && conflito.length > 0) {
              Alert.alert(
                "Conflito",
                "Este avião ou instrutor já está agendado neste horário."
              );
              return;
            }

            const { error: insertError } = await supabase.from("escala").insert([
              {
                dia: diaFormatado,
                horario: selectedSlot,
                inva: selectedInstructor,
                aviao: selectedPlane,
                iduser: userId,
              },
            ]);

            if (insertError) {
              console.error("Erro ao agendar:", insertError);

              if (insertError.code === "23505") {
                Alert.alert(
                  "Conflito",
                  "Este avião ou instrutor já está agendado neste horário."
                );
                return;
              }

              Alert.alert("Erro", "Não foi possível salvar o agendamento.");
              return;
            }

            Alert.alert("Sucesso", "Agendamento realizado com sucesso!");
          } catch (err) {
            console.error("Erro inesperado:", err);
            Alert.alert("Erro", "Ocorreu um erro ao tentar agendar.");
          }
        },
      },
    ]
  );
};

  if (loading) {
    return (
      <SafeAreaView style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color="#0011c2" />
        <Text style={{ marginTop: 10 }}>Carregando dados...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ padding: 20 }}>
        <Text style={{ fontWeight: "bold", fontSize: 30, marginBottom: 20 }}>Agende seu voo</Text>

        <Text style={{ marginBottom: 5, fontSize: 16 }}>Selecione o Avião:</Text>
        <Picker
          selectedValue={selectedPlane ?? ""}
          onValueChange={(itemValue) =>
            setSelectedPlane(itemValue ? Number(itemValue) : null)
          }
          style={{ marginBottom: 20 }}
        >
          <Picker.Item label="Escolha um avião..." value="" />
          {avioes.map((plane) => (
            <Picker.Item key={plane.id} label={plane.matricula} value={plane.id} />
          ))}
        </Picker>

        <Text style={{ marginBottom: 5, fontSize: 16 }}>Selecione o Instrutor:</Text>
        <Picker
          selectedValue={selectedInstructor ?? ""}
          onValueChange={(itemValue) =>
            setSelectedInstructor(itemValue ? Number(itemValue) : null)
          }
          style={{ marginBottom: 20 }}
        >
          <Picker.Item label="Escolha um instrutor..." value="" />
          {invas.map((inva) => (
            <Picker.Item key={inva.id} label={inva.nome} value={inva.id} />
          ))}
        </Picker>

        <Text style={{ marginBottom: 5, fontSize: 16 }}>Selecione a Data:</Text>
        <Button text="Escolher Data" onPress={() => setShowDatePicker(true)} />
        {showDatePicker && (
          <DateTimePicker
            value={date}
            mode="date"
            display="calendar"
            onChange={onChangeDate}
            minimumDate={inicioSemana}
            maximumDate={fimSemana}
          />
        )}
        <Text style={{ marginTop: 12, fontSize: 16 }}>
          Data escolhida: {date.toLocaleDateString()}
        </Text>

        <Text style={{ marginTop: 20, marginBottom: 5, fontSize: 16 }}>Selecione o Horário:</Text>
        <Picker selectedValue={selectedSlot} onValueChange={setSelectedSlot}>
          <Picker.Item label="Escolha um horário..." value="" />
          {horarios.map((slot, idx) => (
            <Picker.Item key={idx} label={slot} value={slot} />
          ))}
        </Picker>

        <View
          style={{
            marginTop: 30,
            marginBottom: 30,
            borderWidth: 3,
            borderColor: "#0011c2",
            borderRadius: 12,
            padding: 12,
          }}
        >
          <Text style={{ fontSize: 16 }}>
            Avião: {avioes.find((a) => a.id === selectedPlane)?.matricula || "não selecionado"}
          </Text>
          <Text style={{ fontSize: 16 }}>
            Instrutor: {invas.find((i) => i.id === selectedInstructor)?.nome || "não selecionado"}
          </Text>
          <Text style={{ fontSize: 16 }}>Data: {date.toLocaleDateString()}</Text>
          <Text style={{ fontSize: 16 }}>
            Horário: {selectedSlot || "não selecionado"}
          </Text>
        </View>

        <Button text="Agendar Voo" onPress={handleAgendar} />
      </ScrollView>
    </SafeAreaView>
  );
}
