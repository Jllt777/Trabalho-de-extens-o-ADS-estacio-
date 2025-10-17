import React, { useState } from "react";
import { Text, View, FlatList, ActivityIndicator, Alert } from "react-native";
import { supabase } from "../../lib/supabase";
import { style } from "../user/styles";
import { useFocusEffect } from "@react-navigation/native";
import { Octicons } from "@expo/vector-icons";

type Voo = {
  id: number;
  horario: string;
  dia: string;
  aviao: { matricula: string };
  inva: { nome: string };
};

export default function List() {
  const [voos, setVoos] = useState<Voo[]>([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    React.useCallback(() => {
      const fetchVoos = async () => {
        try {
          setLoading(true);

          const { data: { user }, error: userError } = await supabase.auth.getUser();
          if (userError) throw userError;
          if (!user) {
            Alert.alert("Erro", "Usuário não autenticado.");
            return;
          }

          const { data, error } = await supabase
            .from("escala")
            .select(`
              id,
              dia,
              horario,
              avioes!inner(matricula),
              invas!inner(nome)
            `)
            .eq("iduser", user.id)
            .order("dia", { ascending: true });

          if (error) throw error;

          const voosFormatados = (data || []).map((item: any) => ({
            id: item.id,
            dia: item.dia,
            horario: item.horario,
            aviao: item.avioes || { matricula: "Desconhecido" },
            inva: item.invas || { nome: "Desconhecido" },
          }));

          setVoos(voosFormatados);
        } catch (err) {
          console.error("Erro ao buscar voos:", err);
          Alert.alert("Erro", "Não foi possível carregar os voos agendados.");
        } finally {
          setLoading(false);
        }
      };

      fetchVoos();
    }, [])
  );

  const handleCancelarVoo = (idVoo: number) => {
    Alert.alert(
      "Cancelar Voo",
      "Tem certeza que deseja cancelar este voo?",
      [
        { text: "Não", style: "cancel" },
        { 
          text: "Sim", 
          style: "destructive", 
          onPress: async () => {
            try {
              const { error } = await supabase
                .from("escala")
                .delete()
                .eq("id", idVoo);

              if (error) throw error;

              setVoos((prev) => prev.filter((v) => v.id !== idVoo));
              Alert.alert("Sucesso", "Voo cancelado com sucesso!");
            } catch (err) {
              console.error("Erro ao cancelar voo:", err);
              Alert.alert("Erro", "Não foi possível cancelar o voo.");
            }
          } 
        }
      ]
    );
  };

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color="#0011c2" />
        <Text style={{ marginTop: 10 }}>Carregando voos...</Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, padding: 20 }}>
      <View style={style.boxTop}>
        <Text style={style.titulo}>Olá, Aluno!</Text>
      </View>

      <View style={style.boxBottom}>
        <Text style={style.voosAgendados}>Seus voos agendados ✈️</Text>

        {voos.length === 0 ? (
          <Text style={{ marginTop: 20, fontSize: 16, color: "#555" }}>
            Você ainda não possui voos agendados.
          </Text>
        ) : (
          <FlatList
            data={voos}
            keyExtractor={(item) => item.id.toString()}
            renderItem={({ item }) => (
              <View
                style={{
                  backgroundColor: "#f1f1f1",
                  borderRadius: 10,
                  padding: 15,
                  marginBottom: 12,
                  borderLeftWidth: 5,
                  borderLeftColor: "#0011c2",
                  flexDirection: "row",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <View>
                  <Text style={{ fontSize: 16, fontWeight: "bold" }}>
                    Dia: {item.dia ? item.dia.split("-").reverse().join("/") : "Não informado"}
                  </Text>
                  <Text style={{ fontSize: 15 }}>Horário: {item.horario}</Text>
                  <Text style={{ fontSize: 15 }}>Avião: {item.aviao.matricula}</Text>
                  <Text style={{ fontSize: 15 }}>Instrutor: {item.inva.nome}</Text>
                </View>

                <Octicons 
                  name="trash" 
                  size={24} 
                  color="red" 
                  onPress={() => handleCancelarVoo(item.id)} 
                />
              </View>
            )}
          />
        )}
      </View>
    </View>
  );
}
