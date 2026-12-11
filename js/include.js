(function () {
    if (!window.IFC_API_BASE_URL) {
        const isLocal = window.location.protocol === 'file:' ||
            window.location.hostname === 'localhost' ||
            window.location.hostname === '127.0.0.1';
        window.IFC_API_BASE_URL = isLocal
            ? 'http://localhost:4000/api/v1/investors'
            : `${window.location.origin}/api/v1/investors`;
    }
})();

async function loadPartial(selector, file) {
    const element = document.querySelector(selector);

    if (!element) {
        return;
    }

    try {
        const response = await fetch(file);

        if (!response.ok) {
            throw new Error(`Failed to load ${file}: ${response.status}`);
        }

        element.innerHTML = await response.text();

    } catch (error) {
        console.error(`Error loading ${file}:`, error);
    }
}

function updateActiveAdminSidebar() {
    const sidebar = document.querySelector('[data-include="admin-sidebar"]');
    if (!sidebar) return;

    const currentPath = decodeURIComponent(window.location.pathname.split('/').pop() || '').toLowerCase();
    const currentParams = new URLSearchParams(window.location.search);
    const channelParam = (currentParams.get('channel') || '').toLowerCase();
    const tabParam = (currentParams.get('tab') || '').toLowerCase();
    const links = sidebar.querySelectorAll('.admin-nav-item');

    links.forEach(link => {
        const route = (link.getAttribute('data-admin-page') || link.getAttribute('href') || '').toLowerCase();

        let isActive = false;
        if (currentPath === 'contact-messaging.html' || currentPath === 'admin-communication-modals.html') {
            if (route.includes('contact-messaging.html')) {
                if (channelParam === 'email' && route.includes('channel=email')) isActive = true;
                else if (channelParam === 'whatsapp' && route.includes('channel=whatsapp')) isActive = true;
                else if (tabParam === 'templates' && route.includes('tab=templates')) isActive = true;
                else if (!channelParam && !tabParam && route === 'contact-messaging.html') isActive = true;
            }
        } else {
            isActive = (
                currentPath === route ||
                (currentPath === '' && route === 'admin-dashboard.html') ||
                (currentPath === 'admin-investor-details.html' && route === 'admin-registered-investors.html')
            );
        }

        if (isActive) {
            link.classList.add('active', 'text-white', 'bg-[#102340]');
            link.classList.remove('text-slate-400');
        } else {
            link.classList.remove('active', 'text-white', 'bg-[#102340]');
            link.classList.add('text-slate-400');
        }
    });
}

async function loadAdminUnreadBadges() {
    const sidebar = document.querySelector('[data-include="admin-sidebar"]');
    if (!sidebar) return;
    try {
        const apiBase = window.IFC_API_BASE_URL || 'http://localhost:4000/api/v1/investors';
        const res = await fetch(`${apiBase}/admin/messages?channel=all`);
        if (!res.ok) return;
        const json = await res.json();
        const counts = json?.data?.unreadCounts || { email: 0, whatsapp: 0 };

        const emailBadge = document.getElementById('adminEmailUnreadBadge');
        if (emailBadge) {
            emailBadge.textContent = counts.email || 0;
            emailBadge.style.display = counts.email > 0 ? 'inline-block' : 'none';
        }
        const waBadge = document.getElementById('adminWhatsappUnreadBadge');
        if (waBadge) {
            waBadge.textContent = counts.whatsapp || 0;
            waBadge.style.display = counts.whatsapp > 0 ? 'inline-block' : 'none';
        }
    } catch (_) {
        // Silent fallback if backend is offline
    }
}

function setupAdminSidebarActions() {
    const sidebar = document.querySelector('[data-include="admin-sidebar"]');
    if (!sidebar) return;
    const logoutBtn = sidebar.querySelector('.admin-logout-btn');
    if (logoutBtn) {
        logoutBtn.onclick = function (e) {
            e.preventDefault();
            localStorage.removeItem('ifc_admin_token');
            localStorage.removeItem('ifc_admin_profile');
            localStorage.removeItem('ifc_role');
            localStorage.removeItem('ifc_access_token');
            localStorage.removeItem('ifc_profile');
            window.location.replace('login investor.html');
        };
    }
}

const IFC_PROTECTED_PAGES = [
    'investor dashboard.html',
    'investor profile.html',
    'investor logged in page.html',
    'payment 1.html'
];

function protectPage() {
    const currentPage = decodeURIComponent(window.location.pathname.split('/').pop() || '').toLowerCase();

    const protectedPage = IFC_PROTECTED_PAGES.some(
        page => page.toLowerCase() === currentPage
    );

    if (!protectedPage) {
        return;
    }

    if (!isInvestorLoggedIn()) {
        window.location.replace('login investor.html');
    }
}

const IFC_TOKEN_KEY = 'ifc_access_token';
const IFC_PROFILE_KEY = 'ifc_profile';

function isInvestorLoggedIn() {
    return Boolean(localStorage.getItem(IFC_TOKEN_KEY)) && localStorage.getItem('ifc_role') !== 'admin';
}

function logoutInvestor() {
    localStorage.removeItem(IFC_TOKEN_KEY);
    localStorage.removeItem(IFC_PROFILE_KEY);
    localStorage.removeItem('ifc_role');

    window.location.replace('home.html');
}

function setupGlobalShareModal() {
    const shareBtn = document.getElementById('ifcShareToolbarBtn');
    if (!shareBtn) return;

    if (!document.getElementById('ifcGlobalShareModal')) {
        const modalHtml = `
        <div id="ifcGlobalShareModal" class="hidden fixed inset-0 z-[100] bg-slate-900/60 backdrop-blur-xs items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="ifcShareModalTitle">
          <div class="bg-white rounded-2xl max-w-md w-full p-6 sm:p-7 shadow-2xl border border-slate-200 relative">
            <button type="button" id="ifcCloseShareModal" class="absolute top-4 right-4 text-slate-400 hover:text-slate-700 text-2xl font-bold leading-none cursor-pointer" aria-label="Close">&times;</button>
            <div class="flex items-center gap-2.5 mb-2">
              <div class="w-9 h-9 rounded-xl bg-[#061C3D] text-white flex items-center justify-center shrink-0">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"></path></svg>
              </div>
              <h2 id="ifcShareModalTitle" class="text-xl font-extrabold text-[#061C3D]">Share This Website</h2>
            </div>
            <p class="text-xs text-slate-500 mb-5">Invite friends and family in the Diaspora to participate via Email or WhatsApp.</p>

            <form id="ifcShareEmailForm" class="space-y-3 mb-5">
              <div>
                <label for="ifcShareFriendEmail" class="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">Friend's Email Address</label>
                <input id="ifcShareFriendEmail" type="email" required placeholder="friend@example.com" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#061C3D]/20 focus:border-[#061C3D]" />
              </div>
              <div>
                <label for="ifcShareNote" class="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">Personal Note</label>
                <textarea id="ifcShareNote" rows="3" class="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#061C3D]/20 focus:border-[#061C3D]">Hello! I wanted to share Investment Funds Collection S.A. with you. Visit the website to review the official statement and participate.</textarea>
              </div>
              <button type="submit" class="w-full py-2.5 px-4 rounded-xl bg-[#061C3D] hover:bg-[#0B254E] text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg>
                <span>Send Share Email</span>
              </button>
              <p id="ifcShareEmailSuccess" class="hidden text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg p-2.5 text-center">Email invitation prepared and ready to send.</p>
            </form>

            <div class="pt-4 border-t border-slate-200 space-y-2.5">
              <button type="button" id="ifcShareWhatsappBtn" class="w-full py-2.5 px-4 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer">
                <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981z"/></svg>
                <span>Share via WhatsApp</span>
              </button>
            </div>
          </div>
        </div>`;
        document.body.insertAdjacentHTML('beforeend', modalHtml);
    }

    const modal = document.getElementById('ifcGlobalShareModal');
    const closeBtn = document.getElementById('ifcCloseShareModal');
    const emailForm = document.getElementById('ifcShareEmailForm');
    const waBtn = document.getElementById('ifcShareWhatsappBtn');
    const successEl = document.getElementById('ifcShareEmailSuccess');

    function openShare() {
        if (successEl) successEl.classList.add('hidden');
        modal.classList.remove('hidden');
        modal.classList.add('flex');
        shareBtn.classList.add('is-selected');
    }

    function closeShare() {
        modal.classList.add('hidden');
        modal.classList.remove('flex');
        shareBtn.classList.remove('is-selected');
    }

    shareBtn.onclick = openShare;
    if (closeBtn) closeBtn.onclick = closeShare;
    modal.addEventListener('click', function (e) {
        if (e.target === modal) closeShare();
    });

    if (emailForm) {
        emailForm.addEventListener('submit', function (e) {
            e.preventDefault();
            const to = document.getElementById('ifcShareFriendEmail').value.trim();
            const note = document.getElementById('ifcShareNote').value.trim();
            const url = window.location.origin + '/home.html';
            const subject = encodeURIComponent('Investment Funds Collection S.A. — Official Invitation');
            const body = encodeURIComponent(`${note}\n\nVisit here: ${url}`);
            window.location.href = `mailto:${encodeURIComponent(to)}?subject=${subject}&body=${body}`;
            if (successEl) successEl.classList.remove('hidden');
        });
    }

    if (waBtn) {
        waBtn.addEventListener('click', function () {
            const note = document.getElementById('ifcShareNote')?.value.trim() || 'Visit Investment Funds Collection S.A.';
            const url = window.location.origin + '/home.html';
            const text = encodeURIComponent(`${note} ${url}`);
            window.open(`https://wa.me/?text=${text}`, '_blank', 'noopener');
        });
    }
}

function setupAuthUI() {
    const loggedIn = isInvestorLoggedIn();
    const currentPage = decodeURIComponent(window.location.pathname.split('/').pop() || 'home.html').toLowerCase();

    // Show/hide Dashboard, My Profile, Make Investment tabs together on toolbar
    document.querySelectorAll('[data-auth-only="investor"]').forEach(el => {
        el.classList.toggle('hidden', !loggedIn);
    });

    // Highlight active tab with Beige background + 3-color bar
    document.querySelectorAll('#ifcMainToolbarNav [data-nav-page]').forEach(tab => {
        const target = (tab.getAttribute('data-nav-page') || '').toLowerCase();
        const isCurrent = target === currentPage || (currentPage === '' && target === 'home.html');
        tab.classList.toggle('is-selected', isCurrent);
    });

    // Header Login / Logout button
    const authButton = document.getElementById('ifcAuthButton');
    if (authButton) {
        if (loggedIn) {
            authButton.textContent = 'Log Out';
            authButton.classList.remove('is-selected');
            authButton.onclick = function () {
                if (window.IFC_HAS_UNSAVED_CHANGES && !confirm('You have unsaved changes. Are you sure you want to log out?')) {
                    return;
                }
                logoutInvestor();
            };
        } else {
            authButton.textContent = 'Login';
            authButton.classList.toggle('is-selected', currentPage === 'login investor.html');
            authButton.onclick = function () {
                window.location.href = 'login investor.html';
            };
        }
    }

    // Warn on toolbar navigation when unsaved changes exist (Q5)
    document.querySelectorAll('#ifcMainToolbarNav a[href]').forEach(link => {
        link.addEventListener('click', function (e) {
            if (window.IFC_HAS_UNSAVED_CHANGES) {
                if (!confirm('You have unsaved changes on this page. Do you want to leave without saving?')) {
                    e.preventDefault();
                }
            }
        });
    });

    // Guest-only CTA if present
    const becomeInvestorButton = document.getElementById('ifcBecomeInvestorButton');
    if (becomeInvestorButton) {
        becomeInvestorButton.style.display = loggedIn ? 'none' : '';
    }

    setupGlobalShareModal();
}

window.addEventListener('beforeunload', function (e) {
    if (window.IFC_HAS_UNSAVED_CHANGES) {
        e.preventDefault();
        e.returnValue = '';
    }
});

async function loadPagePartials() {
    protectPage();

    await Promise.all([
        loadPartial('[data-include="header"]', 'partials/header.html'),
        loadPartial('[data-include="footer"]', 'partials/footer.html'),
        loadPartial('[data-include="admin-sidebar"]', 'partials/admin-sidebar.html')
    ]);

    updateActiveAdminSidebar();
    setupAdminSidebarActions();
    loadAdminUnreadBadges();
    setupAuthUI();

    if (window.IFCTranslate && typeof window.IFCTranslate.init === 'function') {
        window.IFCTranslate.init();
    }
}

document.addEventListener('DOMContentLoaded', loadPagePartials);
