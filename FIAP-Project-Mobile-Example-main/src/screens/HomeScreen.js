import { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {
  createProduct,
  getProducts,
  deleteProduct,
  updateProduct,
} from '../firebase/productService';
import { colors, shadow } from '../theme';

function formatPriceBR(value) {
  const onlyNumbers = String(value || '').replace(/\D/g, '');

  if (!onlyNumbers) {
    return '';
  }

  const numericValue = Number(onlyNumbers) / 100;

  return numericValue.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
}

function ButtonApp({ title, onPress, variant = 'primary' }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        variant === 'secondary' && styles.secondaryButton,
        variant === 'danger' && styles.dangerButton,
        pressed && styles.buttonPressed,
      ]}
    >
      <Text style={styles.buttonText}>{title}</Text>
    </Pressable>
  );
}

export default function HomeScreen({ navigation, route }) {
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [barcode, setBarcode] = useState('');
  const [products, setProducts] = useState([]);
  const [editingProductId, setEditingProductId] = useState(null);

  const loadProducts = useCallback(async () => {
    try {
      const productList = await getProducts();
      setProducts(productList);
    } catch (error) {
      console.error(error);
      Alert.alert('Erro', 'Não foi possível carregar os produtos.');
    }
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  useEffect(() => {
    const draft = route.params?.draft;

    if (draft) {
      setName(draft.name || '');
      setPrice(draft.price || '');
      setEditingProductId(draft.editingProductId || null);
    }

    if (route.params?.scannedBarcode) {
      setBarcode(String(route.params.scannedBarcode));
    } else if (draft?.barcode) {
      setBarcode(draft.barcode);
    }
  }, [route.params?.scannedBarcode, route.params?.draft]);

  function clearForm() {
    setName('');
    setPrice('');
    setBarcode('');
    setEditingProductId(null);
  }

  async function handleSaveProduct() {
    if (!name.trim() || !price.trim()) {
      Alert.alert('Atenção', 'Preencha nome e preço do produto.');
      return;
    }

    const productData = {
      name: name.trim(),
      price: formatPriceBR(price),
      barcode: barcode ? String(barcode).trim() : '',
    };

    try {
      if (editingProductId) {
        await updateProduct(editingProductId, productData);
        Alert.alert('Sucesso', 'Produto atualizado com sucesso!');
      } else {
        await createProduct(productData);
        Alert.alert('Sucesso', 'Produto cadastrado com sucesso!');
      }

      clearForm();
      await loadProducts();
    } catch (error) {
      console.error(error);
      Alert.alert('Erro', 'Não foi possível salvar o produto.');
    }
  }

  function handleEditProduct(product) {
    setName(product.name || '');
    setPrice(product.price || '');
    setBarcode(product.barcode || '');
    setEditingProductId(product.id);
  }

  async function confirmDelete(productId) {
    try {
      await deleteProduct(productId);

      if (editingProductId === productId) {
        clearForm();
      }

      Alert.alert('Sucesso', 'Produto excluído com sucesso!');
      await loadProducts();
    } catch (error) {
      console.error(error);
      Alert.alert('Erro', 'Não foi possível excluir o produto.');
    }
  }

  function handleDeleteProduct(productId) {
    if (Platform.OS === 'web') {
      const confirmed = window.confirm('Tem certeza que deseja excluir este produto?');
      if (confirmed) {
        confirmDelete(productId);
      }
      return;
    }

    Alert.alert('Excluir produto', 'Tem certeza que deseja excluir este produto?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Excluir', style: 'destructive', onPress: () => confirmDelete(productId) },
    ]);
  }

  function handleOpenScanner() {
    navigation.navigate('BarcodeScanner', {
      draft: {
        name,
        price,
        barcode,
        editingProductId,
      },
    });
  }

  return (
    <KeyboardAvoidingView
      style={styles.keyboardView}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.headerCard}>
          <Text style={styles.title}>Cadastro de Produtos</Text>
          <Text style={styles.subtitle}>Cadastre, edite e leia códigos de barras sem perder os dados digitados.</Text>
        </View>

        <View style={styles.card}>
          <ButtonApp title="Ler código de barras" onPress={handleOpenScanner} />

          <TextInput
            placeholder="Nome do produto"
            placeholderTextColor={colors.muted}
            value={name}
            onChangeText={setName}
            returnKeyType="next"
            style={styles.input}
          />

          <TextInput
            placeholder="Preço"
            placeholderTextColor={colors.muted}
            value={price}
            onChangeText={(value) => setPrice(formatPriceBR(value))}
            keyboardType="numeric"
            returnKeyType="done"
            style={styles.input}
          />

          <TextInput
            placeholder="Código de barras"
            placeholderTextColor={colors.muted}
            value={barcode}
            onChangeText={setBarcode}
            keyboardType="numeric"
            style={styles.input}
          />

          <ButtonApp
            title={editingProductId ? 'Atualizar produto' : 'Cadastrar produto'}
            onPress={handleSaveProduct}
          />

          {editingProductId && (
            <ButtonApp title="Cancelar edição" onPress={clearForm} variant="secondary" />
          )}
        </View>

        <Text style={styles.sectionTitle}>Produtos cadastrados</Text>

        <FlatList
          data={products}
          keyExtractor={(item) => item.id}
          scrollEnabled={false}
          ListEmptyComponent={<Text style={styles.emptyText}>Nenhum produto cadastrado.</Text>}
          renderItem={({ item }) => (
            <View style={styles.productCard}>
              <Text style={styles.productName}>{item.name}</Text>
              <Text style={styles.productInfo}>Preço: {item.price}</Text>
              <Text style={styles.productInfo}>Código de barras: {item.barcode || 'Não informado'}</Text>

              <View style={styles.actions}>
                <ButtonApp title="Editar" onPress={() => handleEditProduct(item)} variant="secondary" />
                <ButtonApp title="Excluir" onPress={() => handleDeleteProduct(item.id)} variant="danger" />
              </View>
            </View>
          )}
        />

        <ButtonApp title="Sair" onPress={() => navigation.navigate('Login')} variant="secondary" />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  keyboardView: { flex: 1, backgroundColor: colors.background },
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: 20, paddingBottom: 40 },
  headerCard: {
    backgroundColor: colors.card,
    borderRadius: 18,
    padding: 18,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadow,
  },
  title: { fontSize: 26, fontWeight: '800', color: colors.primaryDark, marginBottom: 6 },
  subtitle: { fontSize: 14, color: colors.muted, lineHeight: 20 },
  card: {
    backgroundColor: colors.card,
    borderRadius: 18,
    padding: 16,
    gap: 10,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadow,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: '#F8FDFF',
    color: colors.text,
    padding: 12,
    borderRadius: 12,
    fontSize: 16,
  },
  button: {
    backgroundColor: colors.primary,
    paddingVertical: 13,
    paddingHorizontal: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 2,
  },
  secondaryButton: { backgroundColor: colors.secondary },
  dangerButton: { backgroundColor: colors.danger },
  buttonPressed: { opacity: 0.75 },
  buttonText: { color: '#FFFFFF', fontWeight: '700', fontSize: 15 },
  sectionTitle: { fontSize: 20, fontWeight: '800', color: colors.secondaryDark, marginTop: 24, marginBottom: 10 },
  emptyText: { color: colors.muted, textAlign: 'center', marginVertical: 20 },
  productCard: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  productName: { fontSize: 17, fontWeight: '800', color: colors.text, marginBottom: 4 },
  productInfo: { color: colors.muted, marginTop: 2 },
  actions: { gap: 8, marginTop: 12 },
});
