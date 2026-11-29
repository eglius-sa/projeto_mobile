import { useState, useRef, useEffect, useCallback} from "react";
import {
  View,
  StatusBar,
  Text,
  FlatList,
  StyleSheet,
  Pressable,
  ActivityIndicator,
  RefreshControl,
  TextInput,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { SafeAreaView } from "react-native-safe-area-context";
import { api } from "../service/api";
import { mostrarAlerta, confirmar } from "../utils/alerts";
import LivroItem from "../components/LivroItem";

export default function LivroListScreen({ navigation }) {
  const [livros, setLivros] = useState([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const timeoutRef = useRef(null);
  const [busca, setBusca] = useState("");
  const [criterioFiltro, setCriterioFiltro] = useState("titulo");
  const [criterioOrdem, setCriterioOrdem] = useState("padrao");

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  function showSuccess(message) {
    setSuccessMessage(message);

    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    timeoutRef.current = setTimeout(() => {
      setSuccessMessage("");
    }, 5000);
  }

  async function carregarLivros(showLoading = true) {
    try {
      if (showLoading) setLoading(true);
      const response = await api.get("/Livros");
      setLivros(response.data);
    } catch (error) {
      mostrarAlerta("Erro", "Não foi possível carregar os livros.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useFocusEffect(
    useCallback(() => {
      carregarLivros();
    }, [])
  );

  const onRefresh = () => {
    setRefreshing(true);
    carregarLivros(false);
  };

  function alternarFiltro() {
    setCriterioFiltro((prev) => (prev === "titulo" ? "autor" : "titulo"));
  }

  function alternarOrdenacao() {
    setCriterioOrdem((prev) => {
      if (prev === "padrao") return "tituloAsc";
      if (prev === "tituloAsc") return "tituloDesc";
      if (prev === "tituloDesc") return "autorAsc";
      if (prev === "autorAsc") return "autorDesc";
      return "padrao";
    });
  }


 const livrosFiltradosEOrdenados = [...livros]
    .filter((item) => {
      if (busca.trim() === "") return true;
      const termo = busca.toLowerCase();
      const valorCampo =
        criterioFiltro === "titulo" ? item.titulo : item.autor;
      return valorCampo?.toLowerCase().includes(termo);
    })
    .sort((a, b) => {
      if (criterioOrdem === "tituloAsc") {
        return (a.titulo || "").localeCompare(b.titulo || "", "pt-BR", {
          sensitivity: "base",
        });
      }
      if (criterioOrdem === "tituloDesc") {
        return (b.titulo || "").localeCompare(a.titulo || "", "pt-BR", {
          sensitivity: "base",
        });
      }
      if (criterioOrdem === "autorAsc") {
        return (a.autor || "").localeCompare(b.autor || "", "pt-BR", {
          sensitivity: "base",
        });
      }
      if (criterioOrdem === "autorDesc") {
        return (b.autor || "").localeCompare(a.autor || "", "pt-BR", {
          sensitivity: "base",
        });
      }
      return 0;
    });
    

  function handleAdd() {
    navigation.navigate("LivroForm", {
      mode: "create",
      onSuccess: (msg) => showSuccess(msg),
    });
  }

  function handleEdit(livro) {
    navigation.navigate("LivroForm", {
      mode: "edit",
      livro,
      onSuccess: (msg) => showSuccess(msg),
    });
  }

  async function deletarLivro(livro) {
    try {
      await api.delete(`/Livros/${livro.id}`);
      setLivros((prev) => prev.filter((c) => c.id !== livro.id));
      showSuccess("Livro excluído com sucesso!");
    } catch (error) {
      mostrarAlerta("Erro", "Não foi possível excluir o livro.");
    }
  }

  function handleDelete(livro) {
    confirmar(
      "Confirmar exclusão",
      `Deseja realmente excluir o livro "${livro.titulo}"?`,
      "Excluir",
      () => deletarLivro(livro)
    );
  }

  function renderItem({ item }) {
    return (
      <LivroItem
        livro={item}
        onPress={() => handleEdit(item)}
        onDelete={() => handleDelete(item)}
      />
    );
  }
    const textoOrdenacao =
    criterioOrdem === "padrao"
      ? "Ordem: Padrão"
      : criterioOrdem === "tituloAsc"
      ? "Título (A-Z)"
      : criterioOrdem === "tituloDesc"
      ? "Título (Z-A)"
      : criterioOrdem === "autorAsc"
      ? "Autor (A-Z)"
      : "Autor (Z-A)";

  return (
    <SafeAreaView style={styles.safeArea} edges={["bottom", "top"]}>
      <View style={styles.container}>
        <StatusBar style={styles.statusBar} />
        <View style={styles.header}>
            <View style={styles.headerText}>
              <Text style={styles.title}>Minha Biblioteca</Text>
              <Text style={styles.subtitle}>Gerencie seus livros</Text>
            </View>
          <Pressable style={styles.addButton} onPress={handleAdd}>
            <Text style={styles.addButtonText}>Novo</Text>
          </Pressable>
        </View>

        
        <View style={styles.controlsContainer}>
          <View style={styles.searchRow}>
            <TextInput
              style={styles.searchInput}
              placeholder={`Buscar por ${
                criterioFiltro === "titulo" ? "título" : "autor"
              }...`}
              placeholderTextColor="#9CA3AF"
              value={busca}
              onChangeText={setBusca}
            />
            {busca.length > 0 && (
              <Pressable
                style={styles.clearButton}
                onPress={() => setBusca("")}
              >
                <Text style={styles.clearButtonText}>X</Text>
              </Pressable>
            )}
          </View>

          <View style={styles.buttonsRow}>
            <Pressable style={styles.controlButton} onPress={alternarFiltro}>
              <Text style={styles.controlButtonText}>
                Filtrar: {criterioFiltro === "titulo" ? "Título" : "Autor"}
              </Text>
            </Pressable>

            <Pressable style={styles.controlButton} onPress={alternarOrdenacao}>
              <Text style={styles.controlButtonText}>{textoOrdenacao}</Text>
            </Pressable>
          </View>
        </View>

        {successMessage ? (
          <View style={styles.successBanner}>
            <Text style={styles.successBannerText}>{successMessage}</Text>
          </View>
        ) : null}

        {loading ? (
          <ActivityIndicator size="large" style={styles.loading} />
        ) : (
          <FlatList
            data={livrosFiltradosEOrdenados}
            keyExtractor={(item) => String(item.id)}
            renderItem={renderItem}
            contentContainerStyle={
              livrosFiltradosEOrdenados.length === 0 && styles.emptyListContainer
            }
            ListEmptyComponent={
              <Text style={styles.emptyText}>Nenhum livro cadastrado.</Text>
            }
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
            }
          />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F3F4F6",
    marginBottom: 12,
  },
  container: {
    flex: 1,
    paddingHorizontal: 16,
    backgroundColor: "#F3F4F6",
  },
  statusBar: {
    barStyle: "light-content",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 0,
    marginBottom: 12,
  },
  headerText: {
    flex: 1,
  },
  title: {
    fontSize: 26,
    fontWeight: "800",
    color: "#1A237E",
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 14,
    color: "#6B7280",
    marginTop: 4,
  },
  successBanner: {
    backgroundColor: "#D1FAE5",
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#6EE7B7",
  },
  successBannerText: {
    color: "#065F46",
    fontSize: 14,
    fontWeight: "500",
  },
  addButton: {
    backgroundColor: "#1A237E",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    marginLeft: 12,
  },
  addButtonText: {
    color: "#FFF",
    fontWeight: "600",
    fontSize: 14,
  },
  loading: {
    marginTop: 32,
  },
  emptyListContainer: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyText: {
    color: "#6B7280",
  },

    controlsContainer: {
    marginBottom: 12,
    gap: 8,
  },
  searchRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFF",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#D1D5DB",
    paddingHorizontal: 12,
  },
  searchInput: {
    flex: 1,
    height: 40,
    fontSize: 14,
    color: "#111827",
  },
  clearButton: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  clearButtonText: {
    color: "#6B7280",
    fontWeight: "700",
    fontSize: 14,
  },
  buttonsRow: {
    flexDirection: "row",
    gap: 8,
  },
  controlButton: {
    flex: 1,
    backgroundColor: "#E5E7EB",
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 8,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#D1D5DB",
  },
  controlButtonText: {
    color: "#1F2937",
    fontSize: 13,
    fontWeight: "600",
  },
});
