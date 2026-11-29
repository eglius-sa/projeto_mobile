import { View, Text, StyleSheet, Pressable, Image } from "react-native";

export default function LivroItem({ livro, onPress, onDelete }) {
  return (
    <View style={styles.itemContainer}>
      <Image
        source={
          livro.imagem
                      //`http://IP_DO_SERVIDOR:8080/uploads/livros/${livro.imagem}`
            ? { uri: `http://192.168.1.19:8080/uploads/livros/${livro.imagem}` }
            : require("../../../assets/sem_capa.jpg")
        }
        style={styles.capa}
        resizeMode="cover"
      />

      <View style={styles.itemContainer}>
        <View style={styles.itemHeader}>
          <Text style={styles.itemTitulo}>{livro.titulo}</Text>

          <View style={styles.buttonsContainer}>
            <Pressable onPress={onPress} style={styles.editButton}>
              <Text style={styles.editText}>Editar</Text>
            </Pressable>
            <Pressable onPress={onDelete} style={styles.deleteButton}>
              <Text style={styles.deleteText}>Excluir</Text>
            </Pressable>
          </View>
        </View>

        <Text style={styles.itemISBN}>ISBN: {livro.isbn}</Text>
        <Text style={styles.itemAutor}>Autor: {livro.autor}</Text>
        <Text style={styles.itemAutor}>Edição: {livro.edicao}</Text>
        <Text style={styles.itemAutor}>Ano: {livro.ano}</Text>
        <Text style={styles.itemAutor}>Exemplar: {livro.exemplar}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  itemContainer: {
    backgroundColor: "#FFF",
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
    elevation: 1,
  },
  capa: {
    width: 85,
    height: 120,
    borderRadius: 6,
    backgroundColor: "#E5E7EB",
  },
  itemHeader: {
    flexDirection: "row",
    justifyContent: "space-between", // nome à esquerda, grupo de botões à direita
    alignItems: "center",
  },
  itemTitulo: {
    fontSize: 18,
    fontWeight: "600",
  },
  buttonsContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  itemISBN: {
    color: "#4B5563",
    marginTop: 4,
  },
  itemAutor: {
    color: "#6B7280",
    marginTop: 2,
  },
  editButton: {
    paddingHorizontal: 4,
    paddingVertical: 4,
  },
  deleteButton: {
    paddingHorizontal: 4,
    paddingVertical: 4,
  },
  editText: {
    color: "#2563EB",
    fontWeight: "500",
  },
  deleteText: {
    color: "#DC2626",
    fontWeight: "500",
  },
});
