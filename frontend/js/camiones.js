// ====================================
// GESTIÓN DE CARGAS DE CAMIONES
// ====================================

let cargasCamiones = [];
let cargaEditando = null;

// Cargar todas las cargas
async function cargarCamiones() {
    try {
        showLoading();
        const response = await fetchAPI(`${API_CAMIONES}/cargas`);
        
        if (response.success) {
            cargasCamiones = response.data;
            renderizarTablaCamiones();
            mostrarMensaje('Cargas cargadas exitosamente', 'success');
        }
    } catch (error) {
        manejarError(error, 'cargar camiones');
        document.getElementById('tbody-camiones').innerHTML = `
            <tr><td colspan="9" class="empty">Error al cargar las cargas</td></tr>
        `;
    } finally {
        hideLoading();
    }
}

// Renderizar tabla de camiones
function renderizarTablaCamiones() {
    const tbody = document.getElementById('tbody-camiones');
    
    if (cargasCamiones.length === 0) {
        tbody.innerHTML = '<tr><td colspan="9" class="empty">No hay cargas registradas</td></tr>';
        return;
    }
    
    tbody.innerHTML = cargasCamiones.map(carga => `
        <tr>
            <td><input type="checkbox" class="select-carga" data-id="${carga.id}"></td>
            <td>${formatearFecha(carga.fecha)}</td>
            <td>${carga.numero_ticket}</td>
            <td>${carga.patente_camion}</td>
            <td>${formatearNumero(carga.kilos)} kg</td>
            <td>${formatearMoneda(carga.precio_total)}</td>
            <td>${formatearMoneda(carga.precio_por_kilo)}</td>
            <td>${carga.producto || '-'}</td>
            <td>
                <button class="action-btn edit" onclick="editarCarga(${carga.id})" title="Editar">
                    ✏️
                </button>
                <button class="action-btn delete" onclick="eliminarCarga(${carga.id})" title="Eliminar">
                    🗑️
                </button>
            </td>
        </tr>
    `).join('');
    
    // Event listeners para checkboxes
    document.querySelectorAll('.select-carga').forEach(checkbox => {
        checkbox.addEventListener('change', actualizarBotonPDF);
    });
}

// Mostrar formulario de nueva carga
function mostrarFormularioCamion() {
    document.getElementById('form-camion').style.display = 'block';
    document.getElementById('form-camion-titulo').textContent = 'Nueva Carga de Camión';
    limpiarFormularioCamion();
    cargaEditando = null;
    
    // Scroll al formulario
    document.getElementById('form-camion').scrollIntoView({ behavior: 'smooth' });
}

// Cancelar formulario
function cancelarFormularioCamion() {
    document.getElementById('form-camion').style.display = 'none';
    limpiarFormularioCamion();
    cargaEditando = null;
}

// Limpiar formulario
function limpiarFormularioCamion() {
    document.getElementById('camion-form').reset();
    document.getElementById('camion-id').value = '';
    document.getElementById('camion-precio-kilo').value = '';
    const hoy = new Date().toISOString().split('T')[0];
    document.getElementById('camion-fecha').value = hoy;
}

// Event listener para calcular precio por kilo
document.getElementById('camion-kilos').addEventListener('input', calcularPrecioKilo);
document.getElementById('camion-precio').addEventListener('input', calcularPrecioKilo);

function calcularPrecioKilo() {
    const kilos = parseFloat(document.getElementById('camion-kilos').value) || 0;
    const precio = parseFloat(document.getElementById('camion-precio').value) || 0;
    
    if (kilos > 0 && precio > 0) {
        const precioPorKilo = precio / kilos;
        document.getElementById('camion-precio-kilo').value = formatearMoneda(precioPorKilo);
    } else {
        document.getElementById('camion-precio-kilo').value = '';
    }
}

// Submit del formulario
document.getElementById('camion-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const datos = {
        fecha: document.getElementById('camion-fecha').value,
        numero_ticket: document.getElementById('camion-ticket').value,
        patente_camion: document.getElementById('camion-patente').value.toUpperCase(),
        kilos: parseFloat(document.getElementById('camion-kilos').value),
        precio_total: parseFloat(document.getElementById('camion-precio').value),
        chofer: document.getElementById('camion-chofer').value || null,
        producto: document.getElementById('camion-producto').value || null,
        observaciones: document.getElementById('camion-observaciones').value || null
    };
    
    try {
        showLoading();
        let response;
        
        if (cargaEditando) {
            // Actualizar carga existente
            response = await fetchAPI(`${API_CAMIONES}/cargas/${cargaEditando}`, {
                method: 'PUT',
                body: JSON.stringify(datos)
            });
        } else {
            // Crear nueva carga
            response = await fetchAPI(`${API_CAMIONES}/cargas`, {
                method: 'POST',
                body: JSON.stringify(datos)
            });
        }
        
        if (response.success) {
            mostrarMensaje(response.message, 'success');
            cancelarFormularioCamion();
            await cargarCamiones();
            await cargarEstadisticas();
        }
    } catch (error) {
        manejarError(error, 'guardar carga');
    } finally {
        hideLoading();
    }
});

// Editar carga
async function editarCarga(id) {
    try {
        showLoading();
        const response = await fetchAPI(`${API_CAMIONES}/cargas/${id}`);
        
        if (response.success) {
            const carga = response.data;
            cargaEditando = id;
            
            document.getElementById('camion-id').value = carga.id;
            document.getElementById('camion-fecha').value = carga.fecha.split('T')[0];
            document.getElementById('camion-ticket').value = carga.numero_ticket;
            document.getElementById('camion-patente').value = carga.patente_camion;
            document.getElementById('camion-kilos').value = carga.kilos;
            document.getElementById('camion-precio').value = carga.precio_total;
            document.getElementById('camion-chofer').value = carga.chofer || '';
            document.getElementById('camion-producto').value = carga.producto || '';
            document.getElementById('camion-observaciones').value = carga.observaciones || '';
            
            calcularPrecioKilo();
            
            document.getElementById('form-camion').style.display = 'block';
            document.getElementById('form-camion-titulo').textContent = 'Editar Carga de Camión';
            document.getElementById('form-camion').scrollIntoView({ behavior: 'smooth' });
        }
    } catch (error) {
        manejarError(error, 'cargar datos de carga');
    } finally {
        hideLoading();
    }
}

// Eliminar carga
async function eliminarCarga(id) {
    if (!confirmar('¿Está seguro de que desea eliminar esta carga?')) {
        return;
    }
    
    try {
        showLoading();
        const response = await fetchAPI(`${API_CAMIONES}/cargas/${id}`, {
            method: 'DELETE'
        });
        
        if (response.success) {
            mostrarMensaje(response.message, 'success');
            await cargarCamiones();
            await cargarEstadisticas();
        }
    } catch (error) {
        manejarError(error, 'eliminar carga');
    } finally {
        hideLoading();
    }
}

// Filtrar cargas
function filtrarCamiones() {
    const filtro = document.getElementById('search-camiones').value.toLowerCase();
    const filas = document.querySelectorAll('#tbody-camiones tr');
    
    filas.forEach(fila => {
        const texto = fila.textContent.toLowerCase();
        fila.style.display = texto.includes(filtro) ? '' : 'none';
    });
}

// Seleccionar todas las cargas
function seleccionarTodosCamiones() {
    const selectAll = document.getElementById('select-all-camiones').checked;
    document.querySelectorAll('.select-carga').forEach(checkbox => {
        checkbox.checked = selectAll;
    });
    actualizarBotonPDF();
}

// Actualizar estado del botón de PDF
function actualizarBotonPDF() {
    const seleccionados = document.querySelectorAll('.select-carga:checked').length;
    const btnPDF = document.getElementById('btn-pdf-camiones');
    
    if (seleccionados > 0) {
        btnPDF.disabled = false;
        btnPDF.textContent = `📄 Generar PDF (${seleccionados} seleccionadas)`;
    } else {
        btnPDF.disabled = true;
        btnPDF.textContent = '📄 Generar PDF Seleccionadas';
    }
}

// Generar PDF de cargas seleccionadas
async function generarPDFCamiones() {
    const checkboxes = document.querySelectorAll('.select-carga:checked');
    const ids = Array.from(checkboxes).map(cb => parseInt(cb.dataset.id));
    
    if (ids.length === 0) {
        mostrarMensaje('Debe seleccionar al menos una carga', 'warning');
        return;
    }
    
    try {
        showLoading();
        
        const response = await fetch(`${API_CAMIONES}/cargas/pdf/generar`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ ids })
        });
        
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Error al generar PDF');
        }
        
        const blob = await response.blob();
        const nombreArchivo = `informe-cargas-${new Date().toISOString().split('T')[0]}.pdf`;
        descargarArchivo(blob, nombreArchivo);
        
        mostrarMensaje('PDF generado exitosamente', 'success');
        
        // Desmarcar checkboxes
        checkboxes.forEach(cb => cb.checked = false);
        document.getElementById('select-all-camiones').checked = false;
        actualizarBotonPDF();
        
    } catch (error) {
        manejarError(error, 'generar PDF');
    } finally {
        hideLoading();
    }
}
