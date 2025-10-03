import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  LayoutAnimation,
  Platform,
  UIManager,
  Modal,
  Alert,
  KeyboardAvoidingView,
} from "react-native";
import Slider from "@react-native-community/slider";
import { getAllToys, getCategories, deleteToyById } from "../api/toyService";
import apiClient from "../api/apiClient";

export default function ProductListScreen({ navigation }: any) {
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<any>(null);
  const [priceRange, setPriceRange] = useState({ min: 0, max: 100 });

  // Para el modal de eliminar
  const [modalVisible, setModalVisible] = useState(false);
  const [toyToDelete, setToyToDelete] = useState<any>(null);

  if (Platform.OS === "android" && UIManager.setLayoutAnimationEnabledExperimental) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
  }

  useEffect(() => {
    getCategories().then(setCategories).catch(console.error);
    loadAllToys();
  }, []);

  const loadAllToys = async () => {
    try {
      const toys = await getAllToys();
      setProducts(toys);
    } catch (error) {
      console.error(error);
    }
  };

  const loadToysByCategory = async (categoryId: number) => {
    try {
      const res = await apiClient.get("/Toys/toysByCategoryID", { params: { categoryId } });
      setProducts(res.data);
    } catch (error) {
      console.error(error);
    }
  };

  const handleSelectCategory = (cat: any) => {
    if (selectedCategory?.id === cat.id) {
      setSelectedCategory(null);
      loadAllToys();
    } else {
      setSelectedCategory(cat);
      loadToysByCategory(cat.id);
    }
  };

  const openDeleteModal = (toy: any) => {
    setToyToDelete(toy);
    setModalVisible(true);
  };

  const handleDelete = async () => {
    if (!toyToDelete) return;
    try {
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
      await deleteToyById(toyToDelete.id);
      setProducts(products.filter((p) => p.id !== toyToDelete.id));
      setModalVisible(false);
      setToyToDelete(null);
    } catch (error) {
      console.error("Error eliminando juguete:", error);
    }
  };

  const filteredProducts = products.filter((p) => {
    const name = typeof p.name === "string" ? p.name : "";
    const price = typeof p.price === "number" ? p.price : 0;
    const matchesName = name.toLowerCase().includes(search.toLowerCase());
    const matchesPrice = price >= priceRange.min && price <= priceRange.max;
    return matchesName && matchesPrice;
  });

  const renderItem = ({ item }: any) => {
    const name = typeof item.name === "string" ? item.name : "";
    const category =
      typeof item.categoryName === "string"
        ? item.categoryName
        : item.categoryName?.name || "";
    const price = typeof item.price === "number" ? item.price : 0;

    return (
      <View style={styles.card}>
        <Image source={require("../../assets/images/juguete.png")} style={styles.image} />
        <View style={styles.info}>
          <Text style={styles.name}>{name}</Text>
          <Text style={styles.price}>${price}</Text>
          <Text style={styles.category}>{category}</Text>
        </View>
        <View style={styles.actions}>
          <TouchableOpacity
            style={styles.editButton}
            onPress={() => navigation.navigate("UpdateToy", { toy: item })}
          >
            <Text style={styles.editText}>✏️ Editar</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.deleteButton} onPress={() => openDeleteModal(item)}>
            <Text style={styles.deleteText}>🗑️</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Catálogo de Juguetes</Text>

      <View style={styles.searchContainer}>
        <TextInput
          placeholder="🔍 Busca tu juguete..."
          value={search}
          onChangeText={setSearch}
          style={styles.searchInput}
        />
      </View>

      <View style={styles.filterContainer}>
        <View style={styles.categoryContainer}>
          {categories.map((cat) => (
            <TouchableOpacity
              key={cat.id}
              style={[
                styles.categoryChip,
                selectedCategory?.id === cat.id && styles.selectedChip,
              ]}
              onPress={() => handleSelectCategory(cat)}
            >
              <Text style={styles.categoryText}>{cat.name}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.priceSliderContainer}>
          <Text style={styles.sliderLabel}>
            Rango de precio: ${priceRange.min} - ${priceRange.max}
          </Text>
          <Slider
            style={{ width: "90%", height: 30 }}
            minimumValue={0}
            maximumValue={100}
            step={1}
            minimumTrackTintColor="#FFB6C1"
            maximumTrackTintColor="#B2EBF2"
            thumbTintColor="#FF69B4"
            value={priceRange.max}
            onValueChange={(value) => setPriceRange({ ...priceRange, max: value })}
          />
        </View>
      </View>

      <FlatList
        data={filteredProducts}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderItem}
        contentContainerStyle={{ paddingBottom: 50 }}
      />

      {/* Modal de eliminar */}
      <Modal animationType="fade" transparent={true} visible={modalVisible}>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={styles.centeredView}
        >
          <View style={styles.modalView}>
            <Text style={styles.modalTitle}>Eliminar Juguete</Text>
            <Text style={{ marginBottom: 20 }}>
              ¿Estás seguro que deseas eliminar "{toyToDelete?.name}"?
            </Text>
            <View style={styles.buttonContainer}>
              <TouchableOpacity style={[styles.button, styles.deleteConfirm]} onPress={handleDelete}>
                <Text style={styles.buttonText}>🗑️ Eliminar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.button, styles.cancelButton]}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.buttonText}>❌ Cancelar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 15, backgroundColor: "#FFF0F5" },
  title: { fontSize: 30, fontWeight: "700", color: "#FF69B4", textAlign: "center", marginBottom: 12 },
  searchContainer: { backgroundColor: "#FFE4E1", borderRadius: 30, paddingHorizontal: 15, paddingVertical: 8, marginBottom: 12, elevation: 2 },
  searchInput: { fontSize: 16, color: "#333" },
  filterContainer: { marginBottom: 12, padding: 10, backgroundColor: "#FFF5E1", borderRadius: 20, alignItems: "center" },
  categoryContainer: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", marginBottom: 10 },
  categoryChip: { backgroundColor: "#AEDFF7", paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, margin: 4 },
  selectedChip: { backgroundColor: "#FFA7C4" },
  categoryText: { color: "#333", fontWeight: "600" },
  priceSliderContainer: { width: "100%", paddingVertical: 6, alignItems: "center", borderRadius: 20, backgroundColor: "#FFE4E1" },
  sliderLabel: { fontSize: 14, fontWeight: "600", marginBottom: 4, color: "#333" },
  card: { flexDirection: "row", backgroundColor: "#FFF", borderRadius: 20, padding: 10, marginBottom: 10, alignItems: "center", elevation: 2 },
  image: { width: 70, height: 70, borderRadius: 15, marginRight: 10, backgroundColor: "#f2f2f2" },
  info: { flex: 1 },
  name: { fontSize: 18, fontWeight: "600", color: "#444" },
  price: { fontSize: 16, color: "#FF69B4" },
  category: { fontSize: 14, color: "#7B1FA2" },
  actions: { flexDirection: "row" },
  editButton: { padding: 8, borderRadius: 15, backgroundColor: "#AEDFF7", alignItems: "center", justifyContent: "center", marginRight: 5 },
  editText: { color: "#333", fontWeight: "600" },
  deleteButton: { padding: 8, borderRadius: 15, backgroundColor: "#FFB6C1", alignItems: "center", justifyContent: "center" },
  deleteText: { color: "#fff", fontSize: 18 },

  // Modal
  centeredView: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "rgba(0,0,0,0.4)" },
  modalView: { width: "85%", backgroundColor: "#FFF0F5", borderRadius: 20, padding: 20, alignItems: "center", elevation: 5 },
  modalTitle: { fontSize: 24, fontWeight: "700", marginBottom: 15, color: "#FF69B4" },
  buttonContainer: { flexDirection: "row", justifyContent: "space-between", width: "100%" },
  button: { flex: 1, paddingVertical: 10, borderRadius: 15, marginHorizontal: 5, alignItems: "center" },
  deleteConfirm: { backgroundColor: "#FFB6C1" },
  cancelButton: { backgroundColor: "#AEDFF7" },
  buttonText: { fontWeight: "600", color: "#333", fontSize: 16 },
});
