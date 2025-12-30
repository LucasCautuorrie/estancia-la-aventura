// ====================================
// GESTIÓN DE SIEMBRA
// ====================================

let lotes = [];
let siembras = [];
let loteEditando = null;
let siembraEditando = null;

// ============ LOTES ============

// Cargar todos los lotes
async function cargarLotes() {
    try {
        const response = await fetchAPI(`${API_SIEMBRA}/lotes`);
        
        if (response.success) {
            lotes = response.data;
            renderizarTablaLotes();
            cargarSelectLotes();
        }
    } catch (error) {
        manejarError(error, 'cargar lotes');
        document.getElementById('tbody-lotes').innerHTML = `
            <tr><td colspan="6" class="empty">Error al cargar los lotes</td></tr>
        `;
    }
}

// Renderizar tabla de lotes
function renderizarTablaLotes() {
    const tbody = document.getElementById('tbody-lotes');
    
    if (lotes.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="empty">No hay lotes registrados</td></tr>';
        return;
    }
    
    tbody.innerHTML = lotes.map(lote => `
        <tr>
            <td><strong>${lote.nombre}</strong></td>
            <td>${formatearNumero(lote.hectareas)} ha</td>
            <td>${lote.ubicacion || '-'}</td>
            <td>${lote.tipo_suelo || '-'}</td>
            <td>${lote.total_siembras || 0} siembras</td>
            <td>
                <button class="action-btn edit" onclick="editarLote(${lote.id})" title="Editar">
                    ✏️
                </button>
                <button class="action-btn delete" onclick="eliminarLote(${lote.id})" title="Eliminar">
                    🗑️
                </button>
            </td>
        </tr>
    `).join('');
}

// Cargar select de lotes
function cargarSelectLotes() {
    const select = document.getElementById('siembra-lote');
    select.innerHTML = '<option value="">Seleccione un lote...</option>';
    
    lotes.forEach(lote => {
        const option = document.createElement('option');
        option.value = lote.id;
        option.textContent = `${lote.nombre} (${formatearNumero(lote.hectareas)} ha)`;
        select.appendChild(option);
    });
}

// Mostrar formulario de nuevo lote
function mostrarFormularioLote() {
    document.getElementById('form-lote').style.display = 'block';
    document.getElementById('form-lote-titulo').textContent = 'Nuevo Lote';
    limpiarFormularioLote();
    loteEditando = null;
    document.getElementById('form-lote').scrollIntoView({ behavior: 'smooth' });
}

// Cancelar formulario de lote
function cancelarFormularioLote() {
    document.getElementById('form-lote').style.display = 'none';
    limpiarFormularioLote();
    loteEditando = null;
}

// Limpiar formulario de lote
function limpiarFormularioLote() {
    document.getElementById('lote-form').reset();
    document.getElementById('lote-id').value = '';
}

// Submit del formulario de lote
document.getElementById('lote-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const datos = {
        nombre: document.getElementById('lote-nombre').value,
        hectareas: parseFloat(document.getElementById('lote-hectareas').value),
        ubicacion: document.getElementById('lote-ubicacion').value || null,
        tipo_suelo: document.getElementById('lote-tipo-suelo').value || null,
        observaciones: document.getElementById('lote-observaciones').value || null
    };
    
    try {
        showLoading();
        let response;
        
        if (loteEditando) {
            response = await fetchAPI(`${API_SIEMBRA}/lotes/${loteEditando}`, {
                method: 'PUT',
                body: JSON.stringify(datos)
            });
        } else {
            response = await fetchAPI(`${API_SIEMBRA}/lotes`, {
                method: 'POST',
                body: JSON.stringify(datos)
            });
        }
        
        if (response.success) {
            mostrarMensaje(response.message, 'success');
            cancelarFormularioLote();
            await cargarLotes();
            await cargarEstadisticas();
        }
    } catch (error) {
        manejarError(error, 'guardar lote');
    } finally {
        hideLoading();
    }
});

// Editar lote
async function editarLote(id) {
    try {
        showLoading();
        const response = await fetchAPI(`${API_SIEMBRA}/lotes/${id}`);
        
        if (response.success) {
            const lote = response.data;
            loteEditando = id;
            
            document.getElementById('lote-id').value = lote.id;
            document.getElementById('lote-nombre').value = lote.nombre;
            document.getElementById('lote-hectareas').value = lote.hectareas;
            document.getElementById('lote-ubicacion').value = lote.ubicacion || '';
            document.getElementById('lote-tipo-suelo').value = lote.tipo_suelo || '';
            document.getElementById('lote-observaciones').value = lote.observaciones || '';
            
            document.getElementById('form-lote').style.display = 'block';
            document.getElementById('form-lote-titulo').textContent = 'Editar Lote';
            document.getElementById('form-lote').scrollIntoView({ behavior: 'smooth' });
        }
    } catch (error) {
        manejarError(error, 'cargar datos del lote');
    } finally {
        hideLoading();
    }
}

// Eliminar lote
async function eliminarLote(id) {
    if (!confirmar('¿Está seguro de que desea eliminar este lote? Se eliminarán también todas las siembras asociadas.')) {
        return;
    }
    
    try {
        showLoading();
        const response = await fetchAPI(`${API_SIEMBRA}/lotes/${id}`, {
            method: 'DELETE'
        });
        
        if (response.success) {
            mostrarMensaje(response.message, 'success');
            await cargarLotes();
            await cargarSiembras();
            await cargarEstadisticas();
        }
    } catch (error) {
        manejarError(error, 'eliminar lote');
    } finally {
        hideLoading();
    }
}

// Filtrar lotes
function filtrarLotes() {
    const filtro = document.getElementById('search-lotes').value.toLowerCase();
    const filas = document.querySelectorAll('#tbody-lotes tr');
    
    filas.forEach(fila => {
        const texto = fila.textContent.toLowerCase();
        fila.style.display = texto.includes(filtro) ? '' : 'none';
    });
}

// ============ SIEMBRAS ============

// Cargar todas las siembras
async function cargarSiembras() {
    try {
        showLoading();
        const response = await fetchAPI(`${API_SIEMBRA}/siembras`);
        
        if (response.success) {
            siembras = response.data;
            renderizarTablaSiembras();
            mostrarMensaje('Siembras cargadas exitosamente', 'success');
        }
    } catch (error) {
        manejarError(error, 'cargar siembras');
        document.getElementById('tbody-siembras').innerHTML = `
            <tr><td colspan="8" class="empty">Error al cargar las siembras</td></tr>
        `;
    } finally {
        hideLoading();
    }
}

// Renderizar tabla de siembras
function renderizarTablaSiembras() {
    const tbody = document.getElementById('tbody-siembras');
    
    if (siembras.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" class="empty">No hay siembras registradas</td></tr>';
        return;
    }
    
    tbody.innerHTML = siembras.map(siembra => `
        <tr>
            <td><input type="checkbox" class="select-siembra" data-id="${siembra.id}"></td>
            <td>${formatearFecha(siembra.fecha_siembra)}</td>
            <td><strong>${siembra.nombre_lote}</strong><br>
                <small>${formatearNumero(siembra.hectareas_lote)} ha</small>
            </td>
            <td>${siembra.tipo_semilla}</td>
            <td>${siembra.variedad_semilla}</td>
            <td>${siembra.cantidad_semilla ? formatearNumero(siembra.cantidad_semilla) + ' ' + (siembra.unidad_medida || 'kg') : '-'}</td>
            <td><span class="badge ${siembra.estado}">${siembra.estado}</span></td>
            <td>
                <button class="action-btn edit" onclick="editarSiembra(${siembra.id})" title="Editar">
                    ✏️
                </button>
                <button class="action-btn delete" onclick="eliminarSiembra(${siembra.id})" title="Eliminar">
                    🗑️
                </button>
            </td>
        </tr>
    `).join('');
    
    // Event listeners para checkboxes
    document.querySelectorAll('.select-siembra').forEach(checkbox => {
        checkbox.addEventListener('change', actualizarBotonPDFSiembras);
    });
}

// Mostrar formulario de nueva siembra
function mostrarFormularioSiembra() {
    if (lotes.length === 0) {
        mostrarMensaje('Primero debe crear al menos un lote', 'warning');
        cambiarTab('lotes');
        return;
    }
    
    document.getElementById('form-siembra').style.display = 'block';
    document.getElementById('form-siembra-titulo').textContent = 'Nueva Siembra';
    limpiarFormularioSiembra();
    siembraEditando = null;
    document.getElementById('form-siembra').scrollIntoView({ behavior: 'smooth' });
}

// Cancelar formulario de siembra
function cancelarFormularioSiembra() {
    document.getElementById('form-siembra').style.display = 'none';
    limpiarFormularioSiembra();
    siembraEditando = null;
}

// Limpiar formulario de siembra
function limpiarFormularioSiembra() {
    document.getElementById('siembra-form').reset();
    document.getElementById('siembra-id').value = '';
    const hoy = new Date().toISOString().split('T')[0];
    document.getElementById('siembra-fecha').value = hoy;
    document.getElementById('siembra-unidad').value = 'kg';
    document.getElementById('siembra-estado').value = 'sembrado';
}

// Submit del formulario de siembra
document.getElementById('siembra-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const datos = {
        lote_id: parseInt(document.getElementById('siembra-lote').value),
        fecha_siembra: document.getElementById('siembra-fecha').value,
        tipo_semilla: document.getElementById('siembra-tipo').value,
        variedad_semilla: document.getElementById('siembra-variedad').value,
        cantidad_semilla: parseFloat(document.getElementById('siembra-cantidad').value) || null,
        unidad_medida: document.getElementById('siembra-unidad').value,
        densidad_siembra: parseFloat(document.getElementById('siembra-densidad').value) || null,
        metodo_siembra: document.getElementById('siembra-metodo').value || null,
        costo_semilla: parseFloat(document.getElementById('siembra-costo').value) || null,
        fecha_cosecha_estimada: document.getElementById('siembra-cosecha').value || null,
        estado: document.getElementById('siembra-estado').value,
        observaciones: document.getElementById('siembra-observaciones').value || null
    };
    
    try {
        showLoading();
        let response;
        
        if (siembraEditando) {
            response = await fetchAPI(`${API_SIEMBRA}/siembras/${siembraEditando}`, {
                method: 'PUT',
                body: JSON.stringify(datos)
            });
        } else {
            response = await fetchAPI(`${API_SIEMBRA}/siembras`, {
                method: 'POST',
                body: JSON.stringify(datos)
            });
        }
        
        if (response.success) {
            mostrarMensaje(response.message, 'success');
            cancelarFormularioSiembra();
            await cargarSiembras();
            await cargarLotes(); // Para actualizar el contador de siembras
            await cargarEstadisticas();
        }
    } catch (error) {
        manejarError(error, 'guardar siembra');
    } finally {
        hideLoading();
    }
});

// Editar siembra
async function editarSiembra(id) {
    try {
        showLoading();
        const response = await fetchAPI(`${API_SIEMBRA}/siembras/${id}`);
        
        if (response.success) {
            const siembra = response.data;
            siembraEditando = id;
            
            document.getElementById('siembra-id').value = siembra.id;
            document.getElementById('siembra-lote').value = siembra.lote_id;
            document.getElementById('siembra-fecha').value = siembra.fecha_siembra.split('T')[0];
            document.getElementById('siembra-tipo').value = siembra.tipo_semilla;
            document.getElementById('siembra-variedad').value = siembra.variedad_semilla;
            document.getElementById('siembra-cantidad').value = siembra.cantidad_semilla || '';
            document.getElementById('siembra-unidad').value = siembra.unidad_medida || 'kg';
            document.getElementById('siembra-densidad').value = siembra.densidad_siembra || '';
            document.getElementById('siembra-metodo').value = siembra.metodo_siembra || '';
            document.getElementById('siembra-costo').value = siembra.costo_semilla || '';
            document.getElementById('siembra-cosecha').value = siembra.fecha_cosecha_estimada ? siembra.fecha_cosecha_estimada.split('T')[0] : '';
            document.getElementById('siembra-estado').value = siembra.estado;
            document.getElementById('siembra-observaciones').value = siembra.observaciones || '';
            
            document.getElementById('form-siembra').style.display = 'block';
            document.getElementById('form-siembra-titulo').textContent = 'Editar Siembra';
            document.getElementById('form-siembra').scrollIntoView({ behavior: 'smooth' });
        }
    } catch (error) {
        manejarError(error, 'cargar datos de siembra');
    } finally {
        hideLoading();
    }
}

// Eliminar siembra
async function eliminarSiembra(id) {
    if (!confirmar('¿Está seguro de que desea eliminar esta siembra?')) {
        return;
    }
    
    try {
        showLoading();
        const response = await fetchAPI(`${API_SIEMBRA}/siembras/${id}`, {
            method: 'DELETE'
        });
        
        if (response.success) {
            mostrarMensaje(response.message, 'success');
            await cargarSiembras();
            await cargarLotes();
            await cargarEstadisticas();
        }
    } catch (error) {
        manejarError(error, 'eliminar siembra');
    } finally {
        hideLoading();
    }
}

// Filtrar siembras
function filtrarSiembras() {
    const filtro = document.getElementById('search-siembras').value.toLowerCase();
    const filas = document.querySelectorAll('#tbody-siembras tr');
    
    filas.forEach(fila => {
        const texto = fila.textContent.toLowerCase();
        fila.style.display = texto.includes(filtro) ? '' : 'none';
    });
}

// Seleccionar todas las siembras
function seleccionarTodasSiembras() {
    const selectAll = document.getElementById('select-all-siembras').checked;
    document.querySelectorAll('.select-siembra').forEach(checkbox => {
        checkbox.checked = selectAll;
    });
    actualizarBotonPDFSiembras();
}

// Actualizar estado del botón de PDF de siembras
function actualizarBotonPDFSiembras() {
    const seleccionados = document.querySelectorAll('.select-siembra:checked').length;
    const btnPDF = document.getElementById('btn-pdf-siembras');
    
    if (seleccionados > 0) {
        btnPDF.disabled = false;
        btnPDF.textContent = `📄 Generar PDF (${seleccionados} seleccionadas)`;
    } else {
        btnPDF.disabled = true;
        btnPDF.textContent = '📄 Generar PDF Seleccionadas';
    }
}

// Generar PDF de siembras seleccionadas
async function generarPDFSiembras() {
    const checkboxes = document.querySelectorAll('.select-siembra:checked');
    const ids = Array.from(checkboxes).map(cb => parseInt(cb.dataset.id));
    
    if (ids.length === 0) {
        mostrarMensaje('Debe seleccionar al menos una siembra', 'warning');
        return;
    }
    
    try {
        showLoading();
        
        const response = await fetch(`${API_SIEMBRA}/siembras/pdf/generar`, {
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
        const nombreArchivo = `informe-siembras-${new Date().toISOString().split('T')[0]}.pdf`;
        descargarArchivo(blob, nombreArchivo);
        
        mostrarMensaje('PDF generado exitosamente', 'success');
        
        // Desmarcar checkboxes
        checkboxes.forEach(cb => cb.checked = false);
        document.getElementById('select-all-siembras').checked = false;
        actualizarBotonPDFSiembras();
        
    } catch (error) {
        manejarError(error, 'generar PDF');
    } finally {
        hideLoading();
    }
}
