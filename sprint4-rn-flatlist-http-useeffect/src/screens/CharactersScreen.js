import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import CharacterCard from '../components/CharacterCard';
import StateMessage from '../components/StateMessage';
import { COLORS, DEBOUNCE_MS } from '../config/constants';
import { getCharacters } from '../services/charactersService';

function ItemSeparator() {
  return <View style={styles.separator} />;
}

export default function CharactersScreen() {
  // Paso 3: estados principales
  const [characters, setCharacters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Paso 8 y 9: paginación y pull to refresh
  const [page, setPage] = useState(1);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  // Paso 6 y 10: reintento y búsqueda con debounce
  const [retryCount, setRetryCount] = useState(0);
  const [searchText, setSearchText] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  // requestId cambia con cada búsqueda o actualización para ignorar respuestas viejas
  const requestId = useRef(0);
  // Bloquea de inmediato un segundo disparo de "cargar más"
  const loadingMoreRef = useRef(false);

  // Paso 10: temporizador con limpieza para evitar saturar la API
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchText);
    }, DEBOUNCE_MS);

    return () => clearTimeout(timer);
  }, [searchText]);

  // Paso 4, 6 y 10: carga inicial, búsqueda y reintento
  useEffect(() => {
    let active = true;
    requestId.current += 1;

    async function loadCharacters() {
      try {
        setLoading(true);
        setError(null);

        const data = await getCharacters({ page: 1, name: debouncedSearch });
        if (!active) return;

        setCharacters(data.results);
        setPage(1);
        setHasNextPage(data.hasNextPage);
      } catch (e) {
        if (!active) return;
        setCharacters([]);
        setHasNextPage(false);
        setError(e.message || 'Ocurrió un error al cargar los personajes.');
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadCharacters();

    return () => {
      active = false;
    };
  }, [debouncedSearch, retryCount]);

  // Paso 6: reintentar carga inicial
  function handleRetry() {
    setRetryCount((prev) => prev + 1);
  }

  // Paso 8: cargar siguiente página sin duplicados
  async function handleLoadMore() {
    if (loading || loadingMoreRef.current || refreshing || !hasNextPage) {
      return;
    }

    const id = requestId.current;
    loadingMoreRef.current = true;

    try {
      setLoadingMore(true);
      setError(null);

      const nextPage = page + 1;
      const data = await getCharacters({ page: nextPage, name: debouncedSearch });
      if (id !== requestId.current) return;

      setCharacters((prev) => {
        const seenIds = new Set(prev.map((item) => item.id));
        const newItems = data.results.filter((item) => !seenIds.has(item.id));
        return [...prev, ...newItems];
      });
      setPage(nextPage);
      setHasNextPage(data.hasNextPage);
    } catch (e) {
      if (id !== requestId.current) return;
      setError(e.message || 'No se pudieron cargar más personajes.');
    } finally {
      loadingMoreRef.current = false;
      setLoadingMore(false);
    }
  }

  // Paso 9: pull to refresh desde la página 1
  async function handleRefresh() {
    if (loading || refreshing) {
      return;
    }

    requestId.current += 1;
    const id = requestId.current;

    try {
      setRefreshing(true);
      setError(null);

      const data = await getCharacters({ page: 1, name: debouncedSearch });
      if (id !== requestId.current) return;

      setCharacters(data.results);
      setPage(1);
      setHasNextPage(data.hasNextPage);
    } catch (e) {
      if (id !== requestId.current) return;
      setError(e.message || 'No se pudo actualizar la lista.');
    } finally {
      setRefreshing(false);
    }
  }

  function renderFooter() {
    if (loadingMore) {
      return (
        <ActivityIndicator
          size="small"
          color={COLORS.primary}
          style={styles.footer}
        />
      );
    }

    if (error && characters.length > 0) {
      return <Text style={styles.footerError}>{error}</Text>;
    }

    return null;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Rick and Morty</Text>

      {/* Paso 10: campo de búsqueda fuera del bloque condicional para conservar el foco y teclado */}
      <TextInput
        style={styles.input}
        placeholder="Buscar por nombre..."
        placeholderTextColor={COLORS.textMuted}
        value={searchText}
        onChangeText={setSearchText}
        autoCorrect={false}
        autoCapitalize="none"
        clearButtonMode="while-editing"
      />

      {/* Paso 6: estado de carga inicial */}
      {loading && !refreshing ? (
        <ActivityIndicator
          size="large"
          color={COLORS.primary}
          style={styles.loader}
        />
      ) : error && characters.length === 0 ? (
        /* Paso 6: error sin personajes con botón Reintentar */
        <StateMessage
          message={error}
          actionLabel="Reintentar"
          onAction={handleRetry}
        />
      ) : (
        /* Paso 5, 7, 8, 9 y 10: FlatList completa */
        <FlatList
          data={characters}
          keyExtractor={(item) => String(item.id)}
          renderItem={({ item }) => <CharacterCard character={item} />}
          ItemSeparatorComponent={ItemSeparator}
          ListEmptyComponent={
            <StateMessage message="No hay personajes que coincidan con la búsqueda." />
          }
          ListFooterComponent={renderFooter}
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.5}
          refreshing={refreshing}
          onRefresh={handleRefresh}
          contentContainerStyle={styles.listContent}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, paddingHorizontal: 16 },
  title: {
    color: COLORS.primary,
    fontSize: 28,
    fontWeight: '800',
    marginTop: 12,
    marginBottom: 12,
  },
  input: {
    backgroundColor: COLORS.card,
    color: COLORS.text,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 16,
    marginBottom: 12,
  },
  loader: { marginTop: 40 },
  separator: { height: 10 },
  listContent: { paddingBottom: 24 },
  footer: { marginVertical: 16 },
  footerError: { color: COLORS.danger, textAlign: 'center', marginVertical: 16 },
});