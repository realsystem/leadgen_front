// Global state
let currentApiKey = null;
let currentPlan = null;

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    // Load API key from localStorage or URL params
    const urlParams = new URLSearchParams(window.location.search);
    const urlApiKey = urlParams.get('api_key');

    if (urlApiKey) {
        currentApiKey = urlApiKey;
        localStorage.setItem('apiKey', urlApiKey);
        // Remove from URL for security
        window.history.replaceState({}, document.title, window.location.pathname);
    } else {
        currentApiKey = localStorage.getItem('apiKey');
    }
});

// Modal functions
function startTrial(plan) {
    currentPlan = plan;
    document.getElementById('signupModal').style.display = 'block';

    const planNames = {
        'starter': 'Starter Plan - $99/month',
        'pro': 'Pro Plan - $299/month',
        'business': 'Business Plan - $799/month'
    };

    document.getElementById('modalPlanName').textContent = planNames[plan];
}

function closeModal() {
    document.getElementById('signupModal').style.display = 'none';
}

// Signup form handler
async function handleSignup(event) {
    event.preventDefault();

    const email = document.getElementById('email').value;
    const name = document.getElementById('name').value;

    // Show loading state
    document.getElementById('signupForm').style.display = 'none';
    document.getElementById('loadingState').style.display = 'block';
    document.getElementById('errorState').style.display = 'none';

    try {
        const response = await fetch(`${API_URL}/subscribe`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                email: email,
                name: name,
                plan: currentPlan,
                trial_days: 7
            })
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.detail || 'Subscription failed');
        }

        const data = await response.json();

        // Save API key
        localStorage.setItem('apiKey', data.api_key);
        currentApiKey = data.api_key;

        // Redirect to Stripe payment
        if (data.payment_link) {
            window.location.href = data.payment_link;
        } else {
            // No payment link (Stripe not configured), go to dashboard
            window.location.href = `dashboard.html?api_key=${data.api_key}`;
        }

    } catch (error) {
        console.error('Signup error:', error);
        document.getElementById('signupForm').style.display = 'block';
        document.getElementById('loadingState').style.display = 'none';
        document.getElementById('errorState').style.display = 'block';
        document.getElementById('errorMessage').textContent = error.message;
    }
}

// Dashboard login
async function handleLogin(event) {
    event.preventDefault();

    const apiKey = document.getElementById('apiKey').value;

    // Validate API key by calling portal endpoint
    try {
        const response = await fetch(`${API_URL}/portal`, {
            headers: {
                'X-API-Key': apiKey
            }
        });

        if (!response.ok) {
            throw new Error('Invalid API key');
        }

        // Save API key
        localStorage.setItem('apiKey', apiKey);
        currentApiKey = apiKey;

        // Reload page to show dashboard
        window.location.reload();

    } catch (error) {
        alert('Invalid API key. Please check and try again.');
    }
}

// Logout
function logout() {
    localStorage.removeItem('apiKey');
    currentApiKey = null;
    window.location.href = 'index.html';
}

// API Key Modal
function showApiKey() {
    if (!currentApiKey) {
        alert('No API key found');
        return;
    }

    document.getElementById('apiKeyDisplay').textContent = currentApiKey;
    document.getElementById('apiKeyModal').style.display = 'block';
}

function closeApiKeyModal() {
    document.getElementById('apiKeyModal').style.display = 'none';
}

function copyApiKey() {
    navigator.clipboard.writeText(currentApiKey);
    alert('API key copied to clipboard!');
}

// Settings Modal
function showSettings() {
    document.getElementById('settingsModal').style.display = 'block';
    loadSettingsData();
}

function closeSettingsModal() {
    document.getElementById('settingsModal').style.display = 'none';
}

async function loadSettingsData() {
    try {
        const response = await fetch(`${API_URL}/portal`, {
            headers: {
                'X-API-Key': currentApiKey
            }
        });

        if (!response.ok) throw new Error('Failed to load settings');

        const data = await response.json();

        document.getElementById('settingsPlan').textContent = data.plan;
        document.getElementById('settingsStatus').textContent = data.subscription_status || 'active';
        document.getElementById('settingsEmail').textContent = data.email;

    } catch (error) {
        console.error('Failed to load settings:', error);
    }
}

// Cancel subscription
async function cancelSubscription() {
    if (!confirm('Are you sure you want to cancel your subscription? You will retain access until the end of your billing period.')) {
        return;
    }

    try {
        const response = await fetch(`${API_URL}/cancel-subscription`, {
            method: 'POST',
            headers: {
                'X-API-Key': currentApiKey
            }
        });

        if (!response.ok) throw new Error('Failed to cancel subscription');

        alert('Subscription cancelled successfully. You will retain access until the end of your billing period.');
        closeSettingsModal();

    } catch (error) {
        alert('Failed to cancel subscription: ' + error.message);
    }
}

// Export leads
async function exportLeads() {
    try {
        const response = await fetch(`${API_URL}/leads?limit=1000`, {
            headers: {
                'X-API-Key': currentApiKey
            }
        });

        if (!response.ok) throw new Error('Failed to fetch leads');

        const data = await response.json();
        const leads = data.leads;

        // Convert to CSV
        const csv = convertToCSV(leads);

        // Download
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `leads-${new Date().toISOString().split('T')[0]}.csv`;
        a.click();

    } catch (error) {
        alert('Failed to export leads: ' + error.message);
    }
}

function convertToCSV(leads) {
    const headers = ['Title', 'Source', 'Score', 'Intent', 'Location', 'URL', 'Posted Date'];
    const rows = leads.map(lead => [
        lead.title,
        lead.source,
        lead.score,
        lead.intent || '',
        lead.location || '',
        lead.url,
        lead.created_at
    ]);

    const csvContent = [
        headers.join(','),
        ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    return csvContent;
}

// Close modals when clicking outside
window.onclick = function(event) {
    const modals = ['signupModal', 'apiKeyModal', 'settingsModal', 'leadModal'];
    modals.forEach(modalId => {
        const modal = document.getElementById(modalId);
        if (modal && event.target === modal) {
            modal.style.display = 'none';
        }
    });
}

// Helper function to format date
function formatDate(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;

    return date.toLocaleDateString();
}

// Helper function to get score badge class
function getScoreBadgeClass(score) {
    if (score >= 8) return 'high';
    if (score >= 5) return 'medium';
    return '';
}
