// Dashboard-specific logic

// Load dashboard data on page load
document.addEventListener('DOMContentLoaded', async () => {
    if (!currentApiKey) {
        // Show login screen
        document.getElementById('loginScreen').style.display = 'block';
        document.getElementById('dashboardContent').style.display = 'none';
    } else {
        // Load dashboard
        document.getElementById('loginScreen').style.display = 'none';
        document.getElementById('dashboardContent').style.display = 'block';
        await loadDashboardData();
    }
});

async function loadDashboardData() {
    try {
        // Load account info
        const portalResponse = await fetch(`${API_URL}/portal`, {
            headers: {
                'X-API-Key': currentApiKey
            }
        });

        if (!portalResponse.ok) {
            throw new Error('Invalid API key');
        }

        const portalData = await portalResponse.json();

        // Update plan info
        const planNames = {
            'starter': 'Starter',
            'pro': 'Pro',
            'business': 'Business'
        };

        const planPrices = {
            'starter': '$99/month',
            'pro': '$299/month',
            'business': '$799/month'
        };

        document.getElementById('planName').textContent = planNames[portalData.plan] || portalData.plan;
        document.getElementById('planPrice').textContent = planPrices[portalData.plan] || '';

        // Update usage stats
        document.getElementById('leadsUsed').textContent = portalData.leads_used;
        document.getElementById('leadsLimit').textContent = portalData.leads_limit;
        document.getElementById('leadsRemaining').textContent =
            `${portalData.leads_limit - portalData.leads_used} leads remaining`;

        // Update usage progress bar
        const usagePercent = (portalData.leads_used / portalData.leads_limit) * 100;
        document.getElementById('usageProgress').style.width = `${Math.min(usagePercent, 100)}%`;

        // Update status badge
        const statusBadge = document.getElementById('statusBadge');
        if (portalData.active) {
            statusBadge.textContent = portalData.trial_mode ? 'Trial' : 'Active';
            statusBadge.style.background = portalData.trial_mode ? 'var(--warning)' : 'var(--success)';
        } else {
            statusBadge.textContent = 'Inactive';
            statusBadge.style.background = 'var(--danger)';
        }

        // Show trial card if in trial mode
        if (portalData.trial_mode) {
            document.getElementById('trialCard').style.display = 'block';
            // Calculate trial days remaining (you'd need trial_end date from API)
            document.getElementById('trialDays').textContent = '7 days';
        }

        // Update account status
        document.getElementById('accountStatus').textContent =
            portalData.active ? 'Active' : 'Inactive';

        // Format member since date
        const memberSince = new Date(portalData.created_at);
        document.getElementById('memberSince').textContent =
            memberSince.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });

        // Load recent leads
        await loadRecentLeads();

    } catch (error) {
        console.error('Failed to load dashboard:', error);
        // Redirect to login
        localStorage.removeItem('apiKey');
        window.location.reload();
    }
}

async function loadRecentLeads() {
    const container = document.getElementById('recentLeadsList');

    try {
        const response = await fetch(`${API_URL}/leads?limit=5`, {
            headers: {
                'X-API-Key': currentApiKey
            }
        });

        if (!response.ok) throw new Error('Failed to load leads');

        const data = await response.json();
        const leads = data.leads;

        if (leads.length === 0) {
            container.innerHTML = '<p class="loading">No leads yet. Start tracking topics to get leads!</p>';
            return;
        }

        // Render leads
        container.innerHTML = leads.map(lead => `
            <div class="lead-preview-item" onclick="window.location.href='leads.html'">
                <div class="lead-preview-content">
                    <h4>${escapeHtml(lead.title)}</h4>
                    <p>${escapeHtml(lead.location || 'Unknown location')} • ${formatDate(lead.created_at)}</p>
                </div>
                <div class="lead-preview-meta">
                    <span class="score-badge ${getScoreBadgeClass(lead.score)}">${lead.score.toFixed(1)}</span>
                    <span class="source-badge">${lead.source}</span>
                </div>
            </div>
        `).join('');

    } catch (error) {
        console.error('Failed to load recent leads:', error);
        container.innerHTML = '<p class="loading">Failed to load leads</p>';
    }
}

// Helper function to escape HTML
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
