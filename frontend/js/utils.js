// ====================================
// UTILIDADES GENERALES
// ====================================

// URLs de los microservicios
const API_CAMIONES = 'http://localhost:3001/api';
const API_SIEMBRA = 'http://localhost:3002/api';

// Funciones de navegación
function navigateTo(section) {
    // Ocultar todas las secciones
    document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
    
    // Mostrar la sección seleccionada
    document.getElementById(section).classList.add('active');
    
    // Actualizar botones de navegación
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.section === section) {
            btn.classList.add('active');
        }
    });
    
    // Cargar datos según la sección
    if (section === 'camiones') {
        cargarCamiones();
    } else if (section === 'siembra') {
        cargarLotes();
        cargarSiembras();
    }
}

// Event listeners para navegación
document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        navigateTo(btn.dataset.section);
    });
});

// Función para cambiar tabs
function cambiarTab(tab) {
    // Ocultar todos los contenidos
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.remove('active');
    });
    
    // Mostrar el contenido seleccionado
    document.getElementById(`tab-${tab}`).classList.add('active');
    
    // Actualizar tabs
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    event.target.classList.add('active');
}

// Funciones de loading
function showLoading() {
    document.getElementById('loading-overlay').style.display = 'flex';
}

function hideLoading() {
    document.getElementById('loading-overlay').style.display = 'none';
}

// Función para formatear fechas
function formatearFecha(fecha) {
    if (!fecha) return '';
    const date = new Date(fecha);
    return date.toLocaleDateString('es-AR');
}

// Función para formatear números
function formatearNumero(numero, decimales = 2) {
    if (numero === null || numero === undefined) return '';
    return parseFloat(numero).toLocaleString('es-AR', {
        minimumFractionDigits: decimales,
        maximumFractionDigits: decimales
    });
}

// Función para formatear moneda
function formatearMoneda(monto, decimales = 2) {
    if (monto === null || monto === undefined) return '';
    return `$${formatearNumero(monto, decimales)}`;
}

// Función para mostrar mensajes
function mostrarMensaje(mensaje, tipo = 'info') {
    const colores = {
        success: '#228B22',
        error: '#CD5C5C',
        warning: '#FFD700',
        info: '#6B8E23'
    };
    
    const div = document.createElement('div');
    div.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${colores[tipo]};
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.2);
        z-index: 10000;
        animation: slideIn 0.3s ease;
        max-width: 400px;
        font-weight: 600;
    `;
    div.textContent = mensaje;
    document.body.appendChild(div);
    
    setTimeout(() => {
        div.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => div.remove(), 300);
    }, 3000);
}

// Función para confirmar acciones
function confirmar(mensaje) {
    return confirm(mensaje);
}

// Función para manejar errores de API
function manejarError(error, contexto = '') {
    console.error(`Error en ${contexto}:`, error);
    let mensaje = 'Ocurrió un error. Por favor, intente nuevamente.';
    
    if (error.message) {
        mensaje = error.message;
    } else if (typeof error === 'string') {
        mensaje = error;
    }
    
    mostrarMensaje(mensaje, 'error');
}

// Función para realizar peticiones HTTP
async function fetchAPI(url, options = {}) {
    try {
        const response = await fetch(url, {
            ...options,
            headers: {
                'Content-Type': 'application/json',
                ...options.headers
            }
        });
        
        // Si es una descarga de PDF, retornar el blob
        if (options.responseType === 'blob') {
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || 'Error en la descarga');
            }
            return await response.blob();
        }
        
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.message || `Error HTTP: ${response.status}`);
        }
        
        return data;
    } catch (error) {
        throw error;
    }
}

// Función para descargar archivo
function descargarArchivo(blob, nombreArchivo) {
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = nombreArchivo;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
}

// Función para cargar estadísticas del dashboard
async function cargarEstadisticas() {
    try {
        // Estadísticas de camiones
        const statsCamiones = await fetchAPI(`${API_CAMIONES}/estadisticas`);
        if (statsCamiones.success) {
            const data = statsCamiones.data;
            const html = `
                <strong>${data.totalcargas || 0}</strong> cargas registradas<br>
                <strong>${formatearNumero(data.totalkilos || 0)} kg</strong> procesados
            `;
            document.getElementById('stats-camiones').innerHTML = html;
        }
        
        // Estadísticas de siembra
        const statsSiembra = await fetchAPI(`${API_SIEMBRA}/estadisticas`);
        if (statsSiembra.success) {
            const data = statsSiembra.data;
            const html = `
                <strong>${data.total_lotes || 0}</strong> lotes<br>
                <strong>${formatearNumero(data.total_hectareas || 0)} ha</strong> en producción
            `;
            document.getElementById('stats-siembra').innerHTML = html;
        }
    } catch (error) {
        console.error('Error cargando estadísticas:', error);
        document.getElementById('stats-camiones').innerHTML = 'Error al cargar datos';
        document.getElementById('stats-siembra').innerHTML = 'Error al cargar datos';
    }
}

// Agregar estilos para las animaciones de mensajes
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);
