let channels = [];
let filteredChannels = [];
let isModalOpen = false;
let dragIndex = null;
let streamActive = false;
let altStreams = [];

document.addEventListener('DOMContentLoaded', () => {
    loadChannels();
    loadStats();
    setupEventListeners();
});

async function loadChannels() {
    try {
        const response = await fetch('/api/channels');
        channels = await response.json();
        filteredChannels = [...channels];
        renderChannels();
    } catch (error) {
        console.error('Error loading channels:', error);
        alert('Error al cargar los canales');
    }
}

async function loadStats() {
    try {
        const response = await fetch('/api/channels/stats');
        const stats = await response.json();

        document.getElementById('stats').innerHTML = `
            <div class="stat-card">
                <div class="stat-icon">📺</div>
                <div class="stat-value">${stats.total}</div>
                <div class="stat-label">Total Canales</div>
            </div>
            <div class="stat-card">
                <div class="stat-icon">📡</div>
                <div class="stat-value">${stats.withStream}</div>
                <div class="stat-label">Con Stream</div>
            </div>
            <div class="stat-card">
                <div class="stat-icon">🖼️</div>
                <div class="stat-value">${stats.withLogo}</div>
                <div class="stat-label">Con Logo</div>
            </div>
        `;
    } catch (error) {
        console.error('Error loading stats:', error);
    }
}

function renderChannels() {
    const tbody = document.getElementById('channelsTableBody');
    tbody.innerHTML = '';

    if (filteredChannels.length === 0) {
        document.getElementById('emptyState').style.display = 'block';
        return;
    }
    document.getElementById('emptyState').style.display = 'none';

    filteredChannels.forEach(channel => {
        const row = document.createElement('tr');
        const logoHtml = channel.LOGO ?
            `<img src="${channel.LOGO}" alt="${channel.NOMBRE || 'Logo'}" class="channel-logo" onerror="this.onerror=null;this.src='data:image/svg+xml,%3Csvg xmlns=%22http%3A//www.w3.org/2000/svg%22 width=%2750%27 height=%2750%27 viewBox=%270 0 50 50%27%3E%3Crect width=%2750%27 height=%2750%27 fill=%27%23273349%27/%3E%3Ctext x=%2750%25%27 y=%2750%25%27 font-size=%2710%27 text-anchor=%27middle%27 fill=%27%2394a3b8%27%3ESin logo%3C/text%3E%3C/svg%3E'">` :
            '<div class="logo-placeholder">Sin logo</div>';

        const streamHtml = channel.STREAM ?
            `<span class="stream-url" title="${channel.STREAM}">${channel.STREAM}</span>` :
            '<span class="no-stream">Sin stream</span>';

        row.innerHTML = `
            <td>${channel.Nº}</td>
            <td><strong>${escapeHtml(channel.NOMBRE || 'Sin nombre')}</strong></td>
            <td>${logoHtml}</td>
            <td>${streamHtml}</td>
            <td>
                <div class="actions">
                    <button class="btn btn-edit" onclick="editChannel(${channel.Nº})">Editar</button>
                    <button class="btn btn-delete" onclick="deleteChannel(${channel.Nº})">Eliminar</button>
                </div>
            </td>
        `;
        row.setAttribute('draggable', 'true');
        tbody.appendChild(row);
    });
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function persistReorder(list) {
    fetch('/api/channels/reorder', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(list)
    }).catch(err => console.error('Error reordering channels:', err));
}

function clearDragState() {
    if (dragIndex !== null) {
        dragIndex = null;
    }
}

function setupEventListeners() {
    const tableBody = document.getElementById('channelsTableBody');

    tableBody.addEventListener('dragstart', (e) => {
        const row = e.target.closest('tr');
        if (!row || !row.hasAttribute('draggable')) return;
        dragIndex = Array.from(tableBody.rows).indexOf(row);
        row.classList.add('dragging');
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', 'drag-channel');
    });

    tableBody.addEventListener('dragover', (e) => {
        if (dragIndex === null) return;
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        const row = e.target.closest('tr');
        Array.from(tableBody.rows).forEach(r => r.classList.remove('drag-over'));
        if (row) row.classList.add('drag-over');
    });

    tableBody.addEventListener('dragleave', (e) => {
        const row = e.target.closest('tr');
        if (row) row.classList.remove('drag-over');
    });

    tableBody.addEventListener('drop', (e) => {
        e.preventDefault();
        const row = e.target.closest('tr');
        if (dragIndex === null || !row) return;
        const rows = Array.from(tableBody.rows);
        const targetIndex = rows.indexOf(row);
        if (targetIndex === -1 || targetIndex === dragIndex) { clearDragState(); return; }
        const rect = row.getBoundingClientRect();
        const beforeTarget = e.clientY < rect.top + rect.height / 2;
        const list = channels.slice();
        const dragged = filteredChannels[dragIndex];
        const target = filteredChannels[targetIndex];
        const draggedIndex = list.findIndex(c => c === dragged);
        const targetIndexInList = list.findIndex(c => c === target);
        if (draggedIndex === -1 || targetIndexInList === -1) { clearDragState(); return; }
        list.splice(draggedIndex, 1);
        const insertAt = beforeTarget ? targetIndexInList : targetIndexInList + 1;
        list.splice(insertAt, 0, dragged);
        persistReorder(list);
        loadChannels();
        clearDragState();
    });

    tableBody.addEventListener('dragend', () => {
        clearDragState();
    });

    document.getElementById('addChannelBtn').addEventListener('click', () => {
        showModal('Añadir Canal');
    });

    document.getElementById('refreshBtn').addEventListener('click', () => {
        loadChannels();
        loadStats();
    });

    document.getElementById('searchInput').addEventListener('input', filterChannels);
    document.getElementById('filterSelect').addEventListener('change', filterChannels);

    document.getElementById('channelForm').addEventListener('submit', handleFormSubmit);

    document.getElementById('channelLogo').addEventListener('input', updateLogoPreview);

    document.getElementById('streamToggle').addEventListener('click', () => {
        streamActive = !streamActive;
        const icon = document.getElementById('streamToggleIcon');
        const text = document.getElementById('streamToggleText');
        if (streamActive) {
            icon.textContent = '🟢';
            text.textContent = 'Stream: Activo';
        } else {
            icon.textContent = '🔴';
            text.textContent = 'Stream: Inactivo';
        }
    });

    document.getElementById('addAltStreamBtn').addEventListener('click', () => {
        const input = document.createElement('input');
        input.type = 'url';
        input.placeholder = 'URL del stream alternativo';
        input.className = 'alt-stream-input';
        input.style.width = '100%';
        input.style.padding = '10px 15px';
        input.style.background = 'var(--surface-light)';
        input.style.border = '1px solid var(--border)';
        input.style.borderRadius = '8px';
        input.style.color = 'var(--text)';
        input.style.fontSize = '1rem';
        input.style.marginBottom = '8px';
        document.getElementById('altStreamsContainer').appendChild(input);
        altStreams.push(input);
    });

    const modal = document.getElementById('channelModal');
    document.querySelector('.modal-close').addEventListener('click', hideModal);
    document.getElementById('cancelBtn').addEventListener('click', hideModal);

    window.addEventListener('click', (e) => {
        if (e.target === modal) {
            hideModal();
        }
    });
}

function filterChannels() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase().trim();
    const filterValue = document.getElementById('filterSelect').value;

    filteredChannels = channels.filter(channel => {
        let matchesSearch = true;
        if (searchTerm) {
            const term = searchTerm.toLowerCase();
            matchesSearch = channel.NOMBRE &&
                channel.NOMBRE.toLowerCase().includes(term) ||
                channel.Nº && channel.Nº.toString().includes(searchTerm);
        }

        let matchesFilter = true;
        switch (filterValue) {
            case 'with-stream':
                matchesFilter = !!channel.STREAM;
                break;
            case 'without-stream':
                matchesFilter = !channel.STREAM;
                break;
            case 'with-logo':
                matchesFilter = !!channel.LOGO;
                break;
            case 'without-logo':
                matchesFilter = !channel.LOGO;
                break;
        }

        return matchesSearch && matchesFilter;
    });

    renderChannels();
}

async function editChannel(id) {
    try {
        const response = await fetch(`/api/channels/${id}`);
        if (!response.ok) return;
        const channel = await response.json();

        document.getElementById('channelId').value = channel.Nº;
        document.getElementById('channelName').value = channel.NOMBRE || '';
        document.getElementById('channelLogo').value = channel.LOGO || '';
        document.getElementById('channelStream').value = channel.STREAM || '';

        streamActive = !!channel.STREAM_ACTIVE;
        const icon = document.getElementById('streamToggleIcon');
        const text = document.getElementById('streamToggleText');
        if (streamActive) {
            icon.textContent = '🟢';
            text.textContent = 'Stream: Activo';
        } else {
            icon.textContent = '🔴';
            text.textContent = 'Stream: Inactivo';
        }

        altStreams = [];
        const container = document.getElementById('altStreamsContainer');
        container.innerHTML = '';
        (channel.ALT_STREAMS || []).forEach(url => {
            const input = document.createElement('input');
            input.type = 'url';
            input.placeholder = 'URL del stream alternativo';
            input.className = 'alt-stream-input';
            input.style.width = '100%';
            input.style.padding = '10px 15px';
            input.style.background = 'var(--surface-light)';
            input.style.border = '1px solid var(--border)';
            input.style.borderRadius = '8px';
            input.style.color = 'var(--text)';
            input.style.fontSize = '1rem';
            input.style.marginBottom = '8px';
            input.value = url;
            container.appendChild(input);
            altStreams.push(input);
        });

        document.getElementById('logoPreview').src = channel.LOGO || '';
        const preview = document.getElementById('logoPreview');
        preview.style.display = channel.LOGO ? 'block' : 'none';

        showModal('Editar Canal');
    } catch (error) {
        console.error('Error editing channel:', error);
    }
}

async function deleteChannel(id) {
    if (confirm('¿Estás seguro de que quieres eliminar este canal?')) {
        try {
            const response = await fetch(`/api/channels/${id}`, {
                method: 'DELETE'
            });

            if (response.ok) {
                loadChannels();
                loadStats();
            } else {
                alert('Error al eliminar el canal');
            }
        } catch (error) {
            console.error('Error deleting channel:', error);
            alert('Error al eliminar el canal');
        }
    }
}

function showModal(title) {
    document.getElementById('modalTitle').textContent = title;
    document.getElementById('channelModal').classList.add('active');
}

function hideModal() {
    document.getElementById('channelModal').classList.remove('active');
    streamActive = false;
    const icon = document.getElementById('streamToggleIcon');
    const text = document.getElementById('streamToggleText');
    if (icon) {
        icon.textContent = '🔴';
        text.textContent = 'Stream: Inactivo';
    }
    document.getElementById('logoPreview').src = '';
    document.getElementById('logoPreview').style.display = 'none';
    altStreams = [];
    const container = document.getElementById('altStreamsContainer');
    if (container) container.innerHTML = '';
}

function updateLogoPreview() {
    const logoInput = document.getElementById('channelLogo').value;
    const preview = document.getElementById('logoPreview');
    if (logoInput) {
        preview.src = logoInput;
        preview.style.display = 'block';
    } else {
        preview.src = '';
        preview.style.display = 'none';
    }
}

async function handleFormSubmit(e) {
    e.preventDefault();

    const id = document.getElementById('channelId').value;
    const channelData = {
        NOMBRE: document.getElementById('channelName').value,
        LOGO: document.getElementById('channelLogo').value,
        STREAM: document.getElementById('channelStream').value,
        STREAM_ACTIVE: streamActive,
        ALT_STREAMS: altStreams.map(input => input.value).filter(Boolean)
    };

    try {
        let response;
        if (id) {
            response = await fetch(`/api/channels/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(channelData)
            });
        } else {
            response = await fetch('/api/channels', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(channelData)
            });
        }

        if (response.ok) {
            hideModal();
            document.getElementById('channelId').value = '';
            document.getElementById('channelForm').reset();
            loadChannels();
            loadStats();
        } else {
            alert('Error al guardar el canal');
        }
    } catch (error) {
        console.error('Error saving channel:', error);
        alert('Error al guardar el canal');
    }
}
