let historyStack = [];
const navbar = document.getElementById('navbar');

function navigateTo(targetViewId) {
    const currentView = document.querySelector('.view.active');
    if (currentView) {
        historyStack.push(currentView.id);
        currentView.classList.remove('active');
    }
    document.getElementById(targetViewId).classList.add('active');
    if (targetViewId === 'view-login') {
        navbar.classList.add('hidden');
    } else {
        navbar.classList.remove('hidden');
    }
}

document.getElementById('btn-login-submit').addEventListener('click', () => {
    historyStack = []; 
    navigateTo('view-dashboard');
});

document.getElementById('btn-back').addEventListener('click', () => {
    if (historyStack.length > 0) {
        const previousViewId = historyStack.pop();
        document.querySelector('.view.active').classList.remove('active');
        document.getElementById(previousViewId).classList.add('active');
        if (previousViewId === 'view-login') {
            navbar.classList.add('hidden');
            historyStack = []; 
        }
    }
});

document.getElementById('btn-home').addEventListener('click', () => {
    navigateTo('view-dashboard');
});

document.getElementById('btn-logout').addEventListener('click', () => {
    historyStack = []; 
    document.querySelector('.view.active').classList.remove('active');
    document.getElementById('view-login').classList.add('active');
    navbar.classList.add('hidden');
});

// ==========================================
// 2. PERSISTENCIA DE DATOS Y LÓGICA CRUD
// ==========================================

/**
 * Función auxiliar: Inicializa la "base de datos" local.
 */
function inicializarBD() {
    if (!localStorage.getItem('asesorias')) {
        localStorage.setItem('asesorias', JSON.stringify([]));
    }
}

/**
 * CREATE (Agregar): Guarda una nueva solicitud de asesoría en localStorage.
 */
function crearAsesoria(materia, asesor, horario) {
    inicializarBD();
    const asesorias = JSON.parse(localStorage.getItem('asesorias'));
    const nuevaAsesoria = {
        id: Date.now(),
        materia: materia,
        asesor: asesor,
        horario: horario,
        estado: 'Pendiente'
    };
    asesorias.push(nuevaAsesoria);
    localStorage.setItem('asesorias', JSON.stringify(asesorias));
    alert(`¡Solicitud enviada a ${asesor}!`);
    listarAsesorias();
    navigateTo('view-mis-asesorias');
}

/**
 * READ (Listar): Lee localStorage y construye dinámicamente el HTML.
 */
function listarAsesorias() {
    inicializarBD();
    const asesorias = JSON.parse(localStorage.getItem('asesorias'));
    const contenedor = document.getElementById('contenedor-asesorias');
    contenedor.innerHTML = '';

    if (asesorias.length === 0) {
        contenedor.innerHTML = '<p class="placeholder-text">No tienes asesorías programadas.</p>';
        return;
    }

    asesorias.forEach(asesoria => {
        const div = document.createElement('div');
        div.className = 'info-box';
        const iconoEstado = asesoria.estado === 'Confirmada' ? '✅' : '⏳';
        
        div.innerHTML = `
            <p><strong>Asesor:</strong> ${asesoria.asesor}</p>
            <p><strong>Materia:</strong> ${asesoria.materia}</p>
            <p><strong>Estado:</strong> ${asesoria.estado} ${iconoEstado}</p>
            <div style="display: flex; gap: 10px; margin-top: 15px;">
                <button class="btn-primary" style="padding: 8px; margin-top: 0;" onclick="modificarEstadoAsesoria(${asesoria.id})">Confirmar</button>
                <button class="btn-logout" style="padding: 8px; margin-top: 0; width: auto;" onclick="eliminarAsesoria(${asesoria.id})">Cancelar</button>
            </div>
        `;
        contenedor.appendChild(div);
    });
}

/**
 * UPDATE: Cambia el estado de una asesoria específica a "Confirmada".
 */
function modificarEstadoAsesoria(id) {
    const asesorias = JSON.parse(localStorage.getItem('asesorias'));
    const index = asesorias.findIndex(a => a.id === id);
    if (index !== -1) {
        asesorias[index].estado = 'Confirmada';
        localStorage.setItem('asesorias', JSON.stringify(asesorias));
        listarAsesorias();
    }
}

/**
 * DELETE: Borra permanentemente una asesoria del localStorage.
 */
function eliminarAsesoria(id) {
    const confirmar = confirm("¿Seguro que deseas cancelar esta cita?");
    if (confirmar) {
        let asesorias = JSON.parse(localStorage.getItem('asesorias'));
        asesorias = asesorias.filter(a => a.id !== id);
        localStorage.setItem('asesorias', JSON.stringify(asesorias));
        listarAsesorias();
    }
}


// Simulación del Buscador
document.getElementById('btn-api-buscar').addEventListener('click', () => {
    const res = document.getElementById('resultados-busqueda');
    res.innerHTML = '<p>Buscando en la base de datos...</p>';
    setTimeout(() => {
        res.innerHTML = `
            <div class="info-box" style="margin-top: 20px;">
                <p><strong>Nombre:</strong> Carlos Gómez</p>
                <p><strong>Materia:</strong> JavaScript y DOM</p>
                <button class="btn-primary" onclick="crearAsesoria('JavaScript y DOM', 'Carlos Gómez', '10:00 AM')">Agendar Asesoría</button>
            </div>
        `;
    }, 500);
});

// Inicializar al cargar el documento
document.addEventListener('DOMContentLoaded', () => {
    inicializarBD();
    listarAsesorias();
});