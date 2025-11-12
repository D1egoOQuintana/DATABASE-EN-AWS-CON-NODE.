// API Base URL
const API_URL = '/contactos';

// Variables globales
let contactoEditando = null;

// Cargar contactos al inicio
document.addEventListener('DOMContentLoaded', () => {
    cargarContactos();
});

// Función para cargar todos los contactos
async function cargarContactos() {
    mostrarLoading(true);
    try {
        const response = await fetch(API_URL);
        const data = await response.json();
        
        if (data.success) {
            mostrarContactos(data.data);
        } else {
            mostrarToast('Error al cargar contactos', 'error');
        }
    } catch (error) {
        console.error('Error:', error);
        mostrarToast('Error de conexión con el servidor', 'error');
    } finally {
        mostrarLoading(false);
    }
}

// Función para buscar contactos por apellido
async function buscarContactos() {
    const apellido = document.getElementById('searchInput').value.trim();
    
    if (!apellido) {
        mostrarToast('Por favor ingresa un apellido para buscar', 'warning');
        return;
    }

    mostrarLoading(true);
    try {
        const response = await fetch(`${API_URL}/search?apellido=${encodeURIComponent(apellido)}`);
        const data = await response.json();
        
        if (data.success) {
            mostrarContactos(data.data);
            if (data.count === 0) {
                mostrarToast(`No se encontraron contactos con apellido "${apellido}"`, 'warning');
            } else {
                mostrarToast(`Se encontraron ${data.count} contacto(s)`, 'success');
            }
        } else {
            mostrarToast('Error al buscar contactos', 'error');
        }
    } catch (error) {
        console.error('Error:', error);
        mostrarToast('Error de conexión con el servidor', 'error');
    } finally {
        mostrarLoading(false);
    }
}

// Función para mostrar contactos en la tabla
function mostrarContactos(contactos) {
    const tbody = document.getElementById('contactosBody');
    const emptyState = document.getElementById('emptyState');
    const table = document.getElementById('contactosTable');

    if (!contactos || contactos.length === 0) {
        table.style.display = 'none';
        emptyState.style.display = 'block';
        return;
    }

    table.style.display = 'table';
    emptyState.style.display = 'none';

    tbody.innerHTML = contactos.map(contacto => `
        <tr>
            <td>
                ${contacto.foto_url 
                    ? `<img src="${contacto.foto_url}" alt="${contacto.nombre}" class="contact-photo" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex'">
                       <div class="contact-photo-placeholder" style="display:none">👤</div>`
                    : `<div class="contact-photo-placeholder">👤</div>`
                }
            </td>
            <td>${escapeHtml(contacto.nombre)}</td>
            <td>${escapeHtml(contacto.apellidos)}</td>
            <td>${escapeHtml(contacto.correo)}</td>
            <td>${formatearFecha(contacto.fecha_nac)}</td>
            <td>
                <div class="actions-buttons">
                    <button onclick="editarContacto(${contacto.id})" class="btn btn-edit">
                        ✏️ Editar
                    </button>
                    <button onclick="confirmarEliminar(${contacto.id})" class="btn btn-danger">
                        🗑️ Eliminar
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
}

// Función para abrir el modal
function abrirModal(editar = false) {
    const modal = document.getElementById('contactoModal');
    const modalTitle = document.getElementById('modalTitle');
    
    if (!editar) {
        document.getElementById('contactoForm').reset();
        document.getElementById('contactoId').value = '';
        document.getElementById('fotoActual').value = '';
        document.getElementById('imagePreview').innerHTML = '';
        modalTitle.textContent = 'Nuevo Contacto';
        contactoEditando = null;
    } else {
        modalTitle.textContent = 'Editar Contacto';
    }
    
    modal.classList.add('show');
}

// Función para cerrar el modal
function cerrarModal() {
    const modal = document.getElementById('contactoModal');
    modal.classList.remove('show');
}

// Función para previsualizar imagen
function previsualizarImagen(event) {
    const file = event.target.files[0];
    const preview = document.getElementById('imagePreview');
    
    if (file) {
        // Validar tamaño (5MB)
        if (file.size > 5 * 1024 * 1024) {
            mostrarToast('La imagen no debe superar los 5MB', 'error');
            event.target.value = '';
            preview.innerHTML = '';
            return;
        }

        const reader = new FileReader();
        reader.onload = (e) => {
            preview.innerHTML = `<img src="${e.target.result}" alt="Preview">`;
        };
        reader.readAsDataURL(file);
    } else {
        preview.innerHTML = '';
    }
}

// Función para guardar contacto (crear o actualizar)
async function guardarContacto(event) {
    event.preventDefault();
    
    const form = event.target;
    const formData = new FormData(form);
    const contactoId = document.getElementById('contactoId').value;
    
    // Si no hay foto nueva, eliminar del FormData
    if (!formData.get('foto').size) {
        formData.delete('foto');
    }
    
    // Eliminar campos hidden que no son necesarios en el backend
    formData.delete('contactoId');
    formData.delete('fotoActual');
    
    const btnGuardar = document.getElementById('btnGuardar');
    btnGuardar.disabled = true;
    btnGuardar.textContent = 'Guardando...';
    
    try {
        const url = contactoId ? `${API_URL}/${contactoId}` : API_URL;
        const method = contactoId ? 'PUT' : 'POST';
        
        const response = await fetch(url, {
            method: method,
            body: formData
        });
        
        const data = await response.json();
        
        if (data.success) {
            mostrarToast(data.message, 'success');
            cerrarModal();
            cargarContactos();
        } else {
            mostrarToast(data.message || 'Error al guardar el contacto', 'error');
        }
    } catch (error) {
        console.error('Error:', error);
        mostrarToast('Error de conexión con el servidor', 'error');
    } finally {
        btnGuardar.disabled = false;
        btnGuardar.textContent = '💾 Guardar Contacto';
    }
}

// Función para editar contacto
async function editarContacto(id) {
    try {
        const response = await fetch(API_URL);
        const data = await response.json();
        
        if (data.success) {
            const contacto = data.data.find(c => c.id === id);
            
            if (contacto) {
                document.getElementById('contactoId').value = contacto.id;
                document.getElementById('nombre').value = contacto.nombre;
                document.getElementById('apellidos').value = contacto.apellidos;
                document.getElementById('correo').value = contacto.correo;
                document.getElementById('fecha_nac').value = contacto.fecha_nac;
                document.getElementById('fotoActual').value = contacto.foto_url || '';
                
                // Mostrar foto actual
                const preview = document.getElementById('imagePreview');
                if (contacto.foto_url) {
                    preview.innerHTML = `
                        <img src="${contacto.foto_url}" alt="Foto actual">
                        <p style="margin-top: 10px; color: #666;">Foto actual - Puedes subir una nueva para reemplazarla</p>
                    `;
                }
                
                contactoEditando = contacto;
                abrirModal(true);
            }
        }
    } catch (error) {
        console.error('Error:', error);
        mostrarToast('Error al cargar el contacto', 'error');
    }
}

// Función para confirmar eliminación
function confirmarEliminar(id) {
    if (confirm('¿Estás seguro de que deseas eliminar este contacto? Esta acción no se puede deshacer.')) {
        eliminarContacto(id);
    }
}

// Función para eliminar contacto
async function eliminarContacto(id) {
    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: 'DELETE'
        });
        
        const data = await response.json();
        
        if (data.success) {
            mostrarToast(data.message, 'success');
            cargarContactos();
        } else {
            mostrarToast(data.message || 'Error al eliminar el contacto', 'error');
        }
    } catch (error) {
        console.error('Error:', error);
        mostrarToast('Error de conexión con el servidor', 'error');
    }
}

// Función para mostrar/ocultar loading
function mostrarLoading(show) {
    const loading = document.getElementById('loading');
    const contactosContainer = document.getElementById('contactosContainer');
    
    if (show) {
        loading.style.display = 'block';
        contactosContainer.style.opacity = '0.5';
    } else {
        loading.style.display = 'none';
        contactosContainer.style.opacity = '1';
    }
}

// Función para mostrar toast
function mostrarToast(mensaje, tipo = 'success') {
    const toast = document.getElementById('toast');
    toast.textContent = mensaje;
    toast.className = `toast ${tipo} show`;
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// Función para formatear fecha
function formatearFecha(fecha) {
    const date = new Date(fecha + 'T00:00:00');
    const opciones = { year: 'numeric', month: 'long', day: 'numeric' };
    return date.toLocaleDateString('es-ES', opciones);
}

// Función para escapar HTML (prevenir XSS)
function escapeHtml(text) {
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
}

// Cerrar modal al hacer clic fuera de él
window.onclick = function(event) {
    const modal = document.getElementById('contactoModal');
    if (event.target === modal) {
        cerrarModal();
    }
};

// Permitir búsqueda con Enter
document.getElementById('searchInput').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        buscarContactos();
    }
});
