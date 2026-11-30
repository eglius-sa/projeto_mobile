import { useState, useEffect } from "react";
import * as ImagePicker from "expo-image-picker";
import {
  View,
  StatusBar,
  Text,
  TextInput,
  StyleSheet,
  Pressable,
  Image,
  ScrollView
} from "react-native";
import { api } from "../service/api";
import { SafeAreaView } from "react-native-safe-area-context";

const PLACEHOLDER_COLOR = "#9CA3AF";
const URL_IMAGENS = "http://192.168.3.85:8080/uploads/livros/";

export default function LivroFormScreen({ route, navigation }) {
  const { mode, livro, onSuccess } = route.params || {};

  const [titulo, setTitulo] = useState(livro?.titulo || "");
  const [autor, setAutor] = useState(livro?.autor || "");
  const [isbn, setIsbn] = useState(livro?.isbn|| "");
  const [edicao, setEdicao] = useState(livro?.edicao || "");
  const [ano, setAno] = useState(livro?.ano || "");
  const [exemplar, setExemplar] = useState(livro?.exemplar || "");
  const [imagem, setImagem] = useState(null);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
      setEdicao(String(livro?.edicao ?? ""));
      setAno(String(livro?.ano ?? ""));
  }, [livro?.id, livro?.edicao, livro?.ano])

  async function selecionarImagem(){
    const resultado = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [3, 4],
      quality: 0.8,
    })

    if (!resultado.canceled) {
      setImagem(resultado.assets[0]);
    }
  }

  async function handleSave() {
  const payload = {
    titulo: titulo.trim(),
    autor: autor.trim(),
    isbn: isbn.trim(),
    edicao: edicao.trim(),
    ano: Number(ano),
    exemplar: Number(exemplar),
  };

  try {
    setSaving(true);

    let livroSalvo;
    if (mode === "edit" && livro?.id) {
      const resposta = await api.put(`/Livros/${livro.id}`, payload);
      livroSalvo = resposta.data;
    } else {
      const resposta = await api.post("/Livros", payload);
      livroSalvo = resposta.data;
    }

    if(imagem){
      const formData = new FormData();
      formData.append("imagem", {
        uri: imagem.uri,
        name: imagem.fileName || "capa.jpg",
        type: imagem.mimeType || "image/jpeg",
      });

      await api.post (
        `/Livros/${livroSalvo.id}/imagem`,
        formData
      );
    }

    if (typeof onSuccess === "function") {
    onSuccess(
      mode === "edit"
        ? "Livro atualizado com sucesso!"
        : "Livro cadastrado com sucesso!"
    );
}


    navigation.goBack();
  } catch (error) {
    if (error.response?.data?.errors) {
      setErrors(error.response.data.errors);
    } else {
      setErrors({ general: "Não foi possível salvar o livro." });
    }
  } finally {
    setSaving(false);
  }

  
}

  const previewImagem = imagem
      ? { uri: imagem.uri }
      : livro?.imagem
        ? { uri: `${URL_IMAGENS}${livro.imagem}` }
        : null;
  return (
    <SafeAreaView style={styles.safeArea} edges={["bottom", "top"]}>
      <ScrollView style={styles.container}>
        <StatusBar style={styles.statusBar} />
        <View style={styles.header}>
          <Text style={styles.title}>
            {mode === "edit" ? "Editar Livro" : "Novo Livro"}
          </Text>
          <Text style={styles.subtitle}>
            {mode === "edit"
              ? "Atualize os dados do livro"
              : "Preencha os dados para cadastrar"}{"\nCampos com * são obrigatórios"}
          </Text>
        </View>
        
        {errors.general && (
          <View style={styles.errorBanner}>
            <Text style={styles.errorBannerText}>{errors.general}</Text>
          </View>
        )}

        <Text style={styles.label}>Capa do livro</Text>

        {previewImagem ? (
          <Image
            source={previewImagem}
            style={styles.capa}
            resizeMode="cover"
          />
        ) : (
          <Image
            source={require("../../../assets/sem_capa.jpg")}
            style={styles.capa}
            resizeMode="cover"
          />
        )}

        <Pressable
          style={styles.imageButton}
          onPress={selecionarImagem}
        >
          <Text style={styles.imageButtonText}>
            {previewImagem ? "Alterar imagem" : "Selecionar imagem"}
          </Text>
        </Pressable>

        <Text style={styles.label}>Título*</Text>
        <TextInput
          style={styles.input}
          value={titulo}
          onChangeText={setTitulo}
          placeholder="Título do livro"
          placeholderTextColor={PLACEHOLDER_COLOR}
        />
        {errors.titulo && <Text style={styles.errorText}>{errors.titulo}</Text>}

        <Text style={styles.label}>Autor*</Text>
        <TextInput
          style={styles.input}
          value={autor}
          onChangeText={setAutor}
          placeholder="Nome do autor"
          placeholderTextColor={PLACEHOLDER_COLOR}
        />
        {errors.autor && <Text style={styles.errorText}>{errors.autor}</Text>}

        <Text style={styles.label}>ISBN*</Text>
        <TextInput
          style={styles.input}
          value={isbn}
          onChangeText={setIsbn}
          placeholder="ISBN do livro"
          placeholderTextColor={PLACEHOLDER_COLOR}
        />
        {errors.isbn && <Text style={styles.errorText}>{errors.isbn}</Text>}

        <Text style={styles.label}>Edição</Text>
        <TextInput
          style={styles.input}
          value={edicao}
          onChangeText={setEdicao}
          placeholder="Edição"
          placeholderTextColor={PLACEHOLDER_COLOR}
        />
        {errors.edicao && <Text style={styles.errorText}>{errors.edicao}</Text>}

        <Text style={styles.label}>Ano*</Text>
        <TextInput
          style={styles.input}
          value={ano}
          onChangeText={setAno}
          placeholder="Ano de publicação"
          keyboardType="numeric"
          placeholderTextColor={PLACEHOLDER_COLOR}
        />
        {errors.ano && <Text style={styles.errorText}>{errors.ano}</Text>}


        <Text style={styles.label}>Exemplares*</Text>
        <TextInput
          style={styles.input}
          value={String(exemplar)}
          onChangeText={setExemplar}
          placeholder="Quantidade de exemplares"
          keyboardType="numeric"
          placeholderTextColor={PLACEHOLDER_COLOR}
        />
        {errors.exemplar && (<Text style={styles.errorText}>{errors.exemplar}</Text>)}
        <Pressable
          style={[styles.button, saving && styles.buttonDisabled]}
          onPress={handleSave}
          disabled={saving}
        >
          <Text style={styles.buttonText}>
            {saving ? "Salvando..." : "Salvar"}
          </Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F3F4F6",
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
    marginTop: 0,
    marginBottom: 20,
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
  capa: {
    width: 120,
    height: 160,
    borderRadius: 8,
    alignSelf: "center",
    marginVertical: 10,
    backgroundColor: "#E5E7EB",
  },
  placeholder: {
    width: 120,
    height: 160,
    borderRadius: 8,
    alignSelf: "center",
    marginVertical: 10,
    backgroundColor: "#E5E7EB",
    justifyContent: "center",
    alignItems: "center",
    padding: 8,
  },
  placeholderText: {
    color: "#6B7280",
    textAlign: "center",
    fontSize: 12,
  },
  imageButton: {
    backgroundColor: "#E5E7EB",
    padding: 10,
    borderRadius: 8,
    alignItems: "center",
  },
  imageButtonText: {
    color: "#2563EB",
    fontWeight: "600",
  },
  errorBanner: {
    backgroundColor: "#FEE2E2",
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginTop: 12,
    borderWidth: 1,
    borderColor: "#FCA5A5",
  },
  errorBannerText: {
    color: "#B91C1C",
    fontSize: 14,
    fontWeight: "500",
  },
  errorText: {
    color: "#B91C1C",
    fontSize: 12,
    marginTop: 4,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    marginTop: 12,
    marginBottom: 4,
  },
  input: {
    backgroundColor: "#FFF",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: "#D1D5DB",
  },
  button: {
    marginTop: 24,
    backgroundColor: "#2563EB",
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonText: {
    color: "#FFF",
    fontWeight: "600",
    fontSize: 16,
  },
});
