import { API_BASE_URL } from '../config/constants';

// ✍️ LO PROGRAMAS TÚ (Paso 2)
//
// Contrato que la pantalla espera de esta función:
//
//   getCharacters({ page, name })  →  Promise<{ results, hasNextPage }>
//
//   - page : número de página (por defecto 1)
//   - name : texto a buscar (por defecto vacío = sin filtro)
//   - results     : arreglo de personajes
//   - hasNextPage : true si existe una página siguiente
//
// Lee las reglas completas en la GUIA_ALUMNO.md, Paso 2.

export async function getCharacters({ page = 1, name = '' } = {}) {
  const query = name.trim();
  let url = `${API_BASE_URL}/character?page=${page}`;

  if (query.length > 0) {
    url += `&name=${encodeURIComponent(query)}`;
  }

  const response = await fetch(url);

  if (response.status === 404) {
    return {
      results: [],
      hasNextPage: false,
    };
  }

  if (!response.ok) {
    throw new Error(
      `No se pudo obtener la información (código ${response.status}), intente de nuevo`
    );
  }

  const data = await response.json();

  return {
    results: Array.isArray(data.results) ? data.results : [],
    hasNextPage: Boolean(data.info?.next),
  };
}