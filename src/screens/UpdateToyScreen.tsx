// src/screens/UpdateToyScreen.tsx
import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { updateToy } from "../api/toyService";

export default function UpdateToyScreen({ route, navigation }: any) {
  const toy = route.params?.toy;

  if (!toy) {
    return (
      <View style={styles.centeredView}>
        <Text>❌ No se recibió el juguete a editar</Text>
      </View>
    );
  }

  const [name, setName] = useState(toy.name);
  const [price, setPrice] = useState(String(toy.price));
  const [categoryId, setCategoryId] = useState(String(toy.categoryId || ""));

  const handleUpdate = async () => {
    if (!name || !price || !categoryId) {
      Alert.alert("❌ Error", "Todos los campos son obligatorios");
      return;
    }

    try {
      await updateToy({
        id: toy.id,
        name,
        price: parseFloat(price),
        categoryId: Number(categoryId),
      });
      Alert.alert("✅ Éxito", "El juguete se actualizó correctamente");
      navigation.goBack();
    } catch (err: any) {
      console.error(err);
      Alert.alert("❌ Error", "No se pudo actualizar el juguete");
    }
  };

  return (
    <Modal animationType="fade" transparent={true} visible={true}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={styles.centeredView}
      >
        <View style={styles.modalView}>
          <Text style={styles.modalTitle}>Editar Juguete</Text>

          <TextInput
            style={styles.input}
            placeholder="Nombre"
            value={name}
            onChangeText={setName}
          />

          <TextInput
            style={styles.input}
            placeholder="Precio"
            value={price}
            onChangeText={setPrice}
            keyboardType="numeric"
          />

          <TextInput
            style={styles.input}
            placeholder="Categoría (Id)"
            value={categoryId}
            onChangeText={setCategoryId}
            keyboardType="numeric"
          />

          <View style={styles.buttonContainer}>
            <TouchableOpacity style={[styles.button, styles.updateButton]} onPress={handleUpdate}>
              <Text style={styles.buttonText}>💾 Actualizar</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.button, styles.cancelButton]}
              onPress={() => navigation.goBack()}
            >
              <Text style={styles.buttonText}>❌ Cancelar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  centeredView: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.4)",
  },
  modalView: {
    width: "85%",
    backgroundColor: "#FFF0F5",
    borderRadius: 20,
    padding: 20,
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.25,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 5,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: "700",
    marginBottom: 15,
    color: "#FF69B4",
  },
  input: {
    width: "100%",
    backgroundColor: "#FFE4E1",
    borderRadius: 15,
    paddingHorizontal: 15,
    paddingVertical: 10,
    fontSize: 16,
    marginBottom: 12,
    color: "#333",
  },
  buttonContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
    marginTop: 10,
  },
  button: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 15,
    marginHorizontal: 5,
    alignItems: "center",
  },
  updateButton: { backgroundColor: "#AEDFF7" },
  cancelButton: { backgroundColor: "#FFB6C1" },
  buttonText: { fontWeight: "600", color: "#333", fontSize: 16 },
});
