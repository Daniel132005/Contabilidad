import axios from 'axios';

// Cliente HTTP configurado para interactuar con FastAPI
const API_BASE_URL = (import.meta as any).env?.VITE_API_URL || '';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Tipos auxiliares de API
export interface CreateAccountDTO {
  code: string;
  name: string;
  account_type: string;
  nature: string;
  level: number;
  parent_id?: number | null;
  is_postable?: boolean;
  is_reguladora?: boolean;
}

export interface CreateEntryLineDTO {
  account_code: string;
  auxiliary?: string;
  debit: number;
  credit: number;
}

export interface CreateEntryDTO {
  date: string;
  concept: string;
  currency_code?: string;
  user_id?: number;
  lines: CreateEntryLineDTO[];
}

export interface CreateInventoryMovementDTO {
  article_id: number;
  date: string;
  movement_type: 'ENTRADA' | 'SALIDA';
  detail: string;
  reference_type?: string;
  reference_doc?: string;
  quantity: number;
  unit_cost?: number;
}

// Servicios API agrupados por Módulo Contable
export const api = {
  // --- 1. Plan de Cuentas ---
  cuentas: {
    getAll: async () => {
      const response = await apiClient.get('/api/cuentas');
      return response.data;
    },
    create: async (data: CreateAccountDTO) => {
      const response = await apiClient.post('/api/cuentas', data);
      return response.data;
    },
    uploadFile: async (file: File) => {
      const formData = new FormData();
      formData.append('file', file);
      const response = await apiClient.post('/api/cuentas/carga-masiva', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data;
    },
  },

  // --- 2. Asientos y Libro Diario ---
  asientos: {
    getAll: async (userId?: number) => {
      const url = userId ? `/api/asientos?user_id=${userId}` : '/api/asientos';
      const response = await apiClient.get(url);
      return response.data;
    },
    getById: async (id: number) => {
      const response = await apiClient.get(`/api/asientos/${id}`);
      return response.data;
    },
    create: async (data: CreateEntryDTO) => {
      const response = await apiClient.post('/api/asientos', data);
      return response.data;
    },
  },

  // --- 3. Reportes Contables y Balanzas ---
  reportes: {
    getLibroDiario: async () => {
      const response = await apiClient.get('/api/reportes/libro-diario');
      return response.data;
    },
    getLibroMayor: async () => {
      const response = await apiClient.get('/api/reportes/libro-mayor');
      return response.data;
    },
    getBalanzaComprobacion: async () => {
      const response = await apiClient.get('/api/reportes/balanza-comprobacion');
      return response.data;
    },
    downloadPdfUrl: (tipo: string) => `/api/exportar/pdf/${tipo}`,
    downloadExcelUrl: (tipo: string) => `/api/exportar/excel/${tipo}`,
  },

  // --- 4. Inventarios y Kardex ---
  inventario: {
    getArticulos: async () => {
      const response = await apiClient.get('/api/inventario/articulos');
      return response.data;
    },
    getKardex: async (articleId: number, metodo?: string) => {
      const url = metodo 
        ? `/api/inventario/kardex/${articleId}?metodo=${metodo}` 
        : `/api/inventario/kardex/${articleId}`;
      const response = await apiClient.get(url);
      return response.data;
    },
    createMovimiento: async (data: CreateInventoryMovementDTO) => {
      const response = await apiClient.post('/api/inventario/movimientos', data);
      return response.data;
    },
  },

  // --- 5. Activos Fijos y Depreciación ---
  activosFijos: {
    getAll: async () => {
      const response = await apiClient.get('/api/activos-fijos');
      return response.data;
    },
    depreciarPeriodo: async () => {
      const response = await apiClient.post('/api/activos-fijos/depreciar');
      return response.data;
    },
  },

  // --- 6. Tesorería (Caja Chica y Conciliación) ---
  tesoreria: {
    getCajaChica: async () => {
      const response = await apiClient.get('/api/caja-chica/estado');
      return response.data;
    },
    getConciliacion: async () => {
      const response = await apiClient.get('/api/bancos/conciliacion');
      return response.data;
    },
    reconcileItem: async (itemId: number, isMatched: boolean) => {
      const response = await apiClient.post('/api/bancos/conciliar', {
        item_id: itemId,
        is_matched: isMatched,
      });
      return response.data;
    },
  },

  // --- 7. Evaluación Docente & Auditoría Pedagógica ---
  evaluacion: {
    getAuditoria: async (userId?: number) => {
      const url = userId ? `/api/evaluacion/auditoria?user_id=${userId}` : '/api/evaluacion/auditoria';
      const response = await apiClient.get(url);
      return response.data;
    },
  },

  // --- 8. Autenticación y Control de Acceso (Roles USM) ---
  auth: {
    login: async (email: string, password: string) => {
      const response = await apiClient.post('/api/auth/login', { email, password });
      return response.data;
    },
    register: async (userData: { full_name: string; ci: string; email: string; password: string; role: 'ESTUDIANTE' | 'DOCENTE'; teacher_code?: string }) => {
      const response = await apiClient.post('/api/auth/register', userData);
      return response.data;
    },
    quickLogin: async (role: 'DOCENTE' | 'ESTUDIANTE') => {
      const response = await apiClient.post('/api/auth/quick-login', { role });
      return response.data;
    },
    getDemoUsers: async () => {
      const response = await apiClient.get('/api/auth/demo-users');
      return response.data;
    },
    saveSession: (user: any, token: string) => {
      localStorage.setItem('contabilidad_user', JSON.stringify(user));
      localStorage.setItem('contabilidad_token', token);
    },
    getStoredUser: () => {
      try {
        const raw = localStorage.getItem('contabilidad_user');
        return raw ? JSON.parse(raw) : null;
      } catch {
        return null;
      }
    },
    clearSession: () => {
      localStorage.removeItem('contabilidad_user');
      localStorage.removeItem('contabilidad_token');
    },
  },
};
