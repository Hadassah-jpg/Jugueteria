// UpdateToyModal.tsx
import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, KeyboardAvoidingView, Platform } from "react-native";
import { updateToy } from "../api/toyService";

export default function UpdateToyModal({ toy, onClose, onUpdate }: any) {
  const [name, setName] = useState(toy.name);
  const [price, setPrice] = useState(String(toy.price));
  const [categoryId, setCategoryId] = useState(String(toy.categoryId || ""));

  const handleUpdate = async () => {
    try {
      const updatedToy = { id: toy.id, name, price: parseFloat(price), categoryId: Number(categoryId) };
      await updateToy(updatedToy);
      onUpdate(updatedToy);
      Alert.alert("✅ Éxito", "El juguete se actualizó correctamente");
    } catch (err: any) {
      Alert.alert("❌ Error", "No se pudo actualizar el juguete");
      console.error(err);
    }
  };

  return (
    <View style={styles.overlay}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={styles.modal}>
        <Text style={styles.title}>Editar Juguete</Text>
        <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="Nombre" />
        <TextInput style={styles.input} value={price} onChangeText={setPrice} keyboardType="numeric" placeholder="Precio" />
        <TextInput style={styles.input} value={categoryId} onChangeText={setCategoryId} keyboardType="numeric" placeholder="Categoría (ID)" />
        <View style={styles.buttonRow}>
          <TouchableOpacity style={[styles.button, styles.save]} onPress={handleUpdate}>
            <Text style={styles.buttonText}>💾 Guardar</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.button, styles.cancel]} onPress={onClose}>
            <Text style={styles.buttonText}>❌ Cancelar</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(0,0,0,0.4)", justifyContent: "center", alignItems: "center" },
  modal: { width: "85%", backgroundColor: "#FFF0F5", borderRadius: 20, padding: 20 },
  title: { fontSize: 22, fontWeight: "700", color: "#FF69B4", marginBottom: 15, textAlign: "center" },
  input: { backgroundColor: "#FFE4E1", borderRadius: 15, padding: 10, marginBottom: 12 },
  buttonRow: { flexDirection: "row", justifyContent: "space-between" },
  button: { flex: 1, padding: 12, borderRadius: 15, marginHorizontal: 5, alignItems: "center" },
  save: { backgroundColor: "#AEDFF7" },
  cancel: { backgroundColor: "#FFB6C1" },
  buttonText: { fontWeight: "600", color: "#333" },
});
