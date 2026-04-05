// Leads browser logic

let allLeads = [];
let filteredLeads = [];
let currentPage = 1;
let leadsPerPage = 50;
let sortColumn = 'created_at';
let sortDirection = 'desc';

// Load leads on page load
document.addEventListener('DOMContentLoaded', async () => {
    if (!currentApiKey) {
        window.location.href = 'dashboard.html';
        return;
    }

    await loadAllLeads();
});

async function loadAllLeads() {
    const tbody = document.getElementById('leadsTableBody');
    tbody.innerHTML = '<tr><td colspan="7" class="loading">Loading leads...</td></tr>';

    try {
        const response = await fetch(`${API_URL}/leads?limit=1000`, {
            headers: {
                'X-API-Key': currentApiKey
            }
        });

        if (!response.ok) {
            throw new Error('Failed to load leads');
        }

        const data = await response.json();
        allLeads = data.leads;
        filteredLeads = [...allLeads];

        // Update stats
        updateStats();

        // Render table
        renderTable();

    } catch (error) {
        console.error('Failed to load leads:', error);
        tbody.innerHTML = '<tr><td colspan="7" class="loading">Failed to load leads. Please try again.</td></tr>';
    }
}

function updateStats() {
    document.getElementById('totalCount').textContent = allLeads.length;
    document.getElementById('filteredCount').textContent = filteredLeads.length;

    if (filteredLeads.length > 0) {
        const avgScore = filteredLeads.reduce((sum, lead) => sum + lead.score, 0) / filteredLeads.length;
        document.getElementById('avgScore').textContent = avgScore.toFixed(1);
    } else {
        document.getElementById('avgScore').textContent = '0.0';
    }
}

function filterLeads() {
    const searchQuery = document.getElementById('searchInput').value.toLowerCase();
    const sourceFilter = document.getElementById('sourceFilter').value;
    const scoreFilter = parseFloat(document.getElementById('scoreFilter').value);
    const intentFilter = document.getElementById('intentFilter').value;

    filteredLeads = allLeads.filter(lead => {
        // Search filter
        if (searchQuery) {
            const searchText = `${lead.title} ${lead.content || ''}`.toLowerCase();
            if (!searchText.includes(searchQuery)) {
                return false;
            }
        }

        // Source filter
        if (sourceFilter && lead.source !== sourceFilter) {
            return false;
        }

        // Score filter
        if (scoreFilter > 0 && lead.score < scoreFilter) {
            return false;
        }

        // Intent filter
        if (intentFilter && lead.intent !== intentFilter) {
            return false;
        }

        return true;
    });

    currentPage = 1;
    updateStats();
    renderTable();
}

function clearFilters() {
    document.getElementById('searchInput').value = '';
    document.getElementById('sourceFilter').value = '';
    document.getElementById('scoreFilter').value = '0';
    document.getElementById('intentFilter').value = '';
    filterLeads();
}

function sortBy(column) {
    if (sortColumn === column) {
        sortDirection = sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
        sortColumn = column;
        sortDirection = 'desc';
    }

    filteredLeads.sort((a, b) => {
        let aVal = a[column];
        let bVal = b[column];

        // Handle null values
        if (aVal === null || aVal === undefined) aVal = '';
        if (bVal === null || bVal === undefined) bVal = '';

        // String comparison
        if (typeof aVal === 'string') {
            aVal = aVal.toLowerCase();
            bVal = bVal.toLowerCase();
        }

        if (sortDirection === 'asc') {
            return aVal > bVal ? 1 : -1;
        } else {
            return aVal < bVal ? 1 : -1;
        }
    });

    renderTable();
}

function renderTable() {
    const tbody = document.getElementById('leadsTableBody');

    if (filteredLeads.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="loading">No leads match your filters</td></tr>';
        document.getElementById('pagination').style.display = 'none';
        return;
    }

    // Pagination
    const totalPages = Math.ceil(filteredLeads.length / leadsPerPage);
    const startIndex = (currentPage - 1) * leadsPerPage;
    const endIndex = Math.min(startIndex + leadsPerPage, filteredLeads.length);
    const pageLeads = filteredLeads.slice(startIndex, endIndex);

    // Render rows
    tbody.innerHTML = pageLeads.map((lead, index) => `
        <tr onclick="showLeadDetail(${startIndex + index})">
            <td>
                <span class="score-badge ${getScoreBadgeClass(lead.score)}">
                    ${lead.score.toFixed(1)}
                </span>
            </td>
            <td>${escapeHtml(lead.title)}</td>
            <td>
                <span class="source-badge">${lead.source}</span>
            </td>
            <td>
                ${lead.intent ? `<span class="intent-badge ${lead.intent.toLowerCase()}">${lead.intent}</span>` : '-'}
            </td>
            <td>${escapeHtml(lead.location || '-')}</td>
            <td>${formatDate(lead.created_at)}</td>
            <td>
                <a href="${lead.url}" target="_blank" onclick="event.stopPropagation()" class="btn-text">View</a>
            </td>
        </tr>
    `).join('');

    // Update pagination
    if (totalPages > 1) {
        document.getElementById('pagination').style.display = 'flex';
        document.getElementById('pageInfo').textContent = `Page ${currentPage} of ${totalPages}`;
        document.getElementById('prevBtn').disabled = currentPage === 1;
        document.getElementById('nextBtn').disabled = currentPage === totalPages;
    } else {
        document.getElementById('pagination').style.display = 'none';
    }
}

function prevPage() {
    if (currentPage > 1) {
        currentPage--;
        renderTable();
    }
}

function nextPage() {
    const totalPages = Math.ceil(filteredLeads.length / leadsPerPage);
    if (currentPage < totalPages) {
        currentPage++;
        renderTable();
    }
}

function showLeadDetail(index) {
    const lead = filteredLeads[index];

    // Populate modal
    document.getElementById('leadTitle').textContent = lead.title;
    document.getElementById('leadScore').textContent = lead.score.toFixed(1);
    document.getElementById('leadScore').className = `score-badge ${getScoreBadgeClass(lead.score)}`;
    document.getElementById('leadSource').textContent = lead.source;
    document.getElementById('leadSource').className = 'source-badge';

    if (lead.intent) {
        document.getElementById('leadIntent').textContent = lead.intent;
        document.getElementById('leadIntent').className = `intent-badge ${lead.intent.toLowerCase()}`;
        document.getElementById('leadIntent').style.display = 'inline-block';
    } else {
        document.getElementById('leadIntent').style.display = 'none';
    }

    document.getElementById('leadLocation').textContent = lead.location || 'Unknown';
    document.getElementById('leadDate').textContent = new Date(lead.created_at).toLocaleString();
    document.getElementById('leadUrl').href = lead.url;
    document.getElementById('leadContent').innerHTML = escapeHtml(lead.content || lead.description || 'No content available');

    // Contact info
    if (lead.contact_info) {
        document.getElementById('leadContactInfo').style.display = 'block';
        const contactHtml = Object.entries(lead.contact_info)
            .map(([key, value]) => `<p><strong>${key}:</strong> ${value}</p>`)
            .join('');
        document.getElementById('contactDetails').innerHTML = contactHtml;
    } else {
        document.getElementById('leadContactInfo').style.display = 'none';
    }

    document.getElementById('contactLink').href = lead.url;

    // Show modal
    document.getElementById('leadModal').style.display = 'block';
}

function closeLeadModal() {
    document.getElementById('leadModal').style.display = 'none';
}

// Helper function to escape HTML
function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML.replace(/\n/g, '<br>');
}
