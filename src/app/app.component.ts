import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import {
  CREDENTIALS,
  EXPERIENCES,
  NAV_ITEMS,
  PROFILE,
  PROJECTS,
  PROJECT_FILTERS,
  RULER_TICKS,
  RulerTick,
  SKILL_GROUPS,
} from './data/resume.data';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(window:scroll)': 'onWindowScroll()',
  },
})
export class AppComponent {
  readonly profile = PROFILE;
  readonly navItems = NAV_ITEMS;
  readonly rulerTicks = RULER_TICKS;
  readonly projectFilters = PROJECT_FILTERS;
  readonly projects = PROJECTS;
  readonly experiences = EXPERIENCES;
  readonly skillGroups = SKILL_GROUPS;
  readonly credentials = CREDENTIALS;

  darkMode = signal<boolean>(this.loadInitialTheme());
  mobileMenuOpen = signal<boolean>(false);
  activeSection = signal<string>('overview');
  scrollPercent = signal<number>(0);

  formattedScrollPercent = computed(() => String(this.scrollPercent()).padStart(3, '0'));
  activeTickIndex = computed(() => Math.round((this.scrollPercent() / 100) * 40));
  activeCategoryShort = computed(() => {
    const match = this.navItems.find((n) => n.id === this.activeSection());
    return match ? match.short : 'START';
  });
  selectedFilter = signal<string>('All');
  expandedProjectId = signal<string | null>('first90');
  conciseExperience = signal<boolean>(false);
  toastMessage = signal<string | null>(null);

  readonly formEndpoint = this.profile.formEndpoint;
  inquirySender = signal<string>('');
  inquiryEmail = signal<string>('');
  inquiryRole = signal<string>('Senior Full Stack Engineer');
  inquiryMessage = signal<string>('');
  submitStatus = signal<'idle' | 'sending' | 'sent' | 'error'>('idle');

  private toastTimer: ReturnType<typeof setTimeout> | null = null;

  filteredProjects = computed(() => {
    const f = this.selectedFilter();
    if (f === 'All') return this.projects;
    return this.projects.filter(
      (p) => p.domain === f || p.stack.some((s) => s.toLowerCase().includes(f.toLowerCase())),
    );
  });

  mailtoHref = computed(() => {
    const subject = encodeURIComponent(
      `${this.inquiryRole().trim() || 'Senior Full Stack Opportunity'} — ${this.inquirySender().trim() || 'Inquiry'}`,
    );
    const bodyText = [
      'Hi Philip,',
      '',
      this.inquiryMessage().trim() ||
        'I reviewed your portfolio and would like to discuss a Full Stack Engineering role.',
      '',
      this.inquirySender().trim() ? `Best regards,\n${this.inquirySender().trim()}` : 'Best regards,',
    ].join('\n');
    return `mailto:${this.profile.email}?subject=${subject}&body=${encodeURIComponent(bodyText)}`;
  });

  private loadInitialTheme(): boolean {
    try {
      return localStorage.getItem('pj_theme') === 'dark';
    } catch {
      return false;
    }
  }

  onWindowScroll(): void {
    const doc = document.documentElement;
    const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
    const pct = Math.min(100, Math.max(0, Math.round((window.scrollY / maxScroll) * 100)));
    this.scrollPercent.set(pct);

    const ids = ['overview', 'work', 'experience', 'credentials', 'contact'];
    const viewportMid = window.innerHeight * 0.35;
    let current = 'overview';
    for (const id of ids) {
      const el = document.getElementById(id);
      if (el) {
        const rect = el.getBoundingClientRect();
        if (rect.top <= viewportMid) {
          current = id;
        }
      }
    }
    if (pct >= 98) {
      current = 'contact';
    }
    this.activeSection.set(current);
  }

  onTickClick(tick: RulerTick): void {
    if (tick.sectionId) {
      this.scrollToSection(tick.sectionId);
      return;
    }
    const doc = document.documentElement;
    const maxScroll = Math.max(0, doc.scrollHeight - window.innerHeight);
    const targetY = Math.round((tick.percent / 100) * maxScroll);
    window.scrollTo({ top: targetY, behavior: 'smooth' });
  }

  toggleTheme(): void {
    this.darkMode.set(!this.darkMode());
    try {
      localStorage.setItem('pj_theme', this.darkMode() ? 'dark' : 'light');
    } catch {
      // Ignore storage errors
    }
  }

  toggleProject(id: string): void {
    this.expandedProjectId.set(this.expandedProjectId() === id ? null : id);
  }

  scrollToSection(id: string): void {
    this.activeSection.set(id);
    this.mobileMenuOpen.set(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  async submitInquiry(event: Event): Promise<void> {
    event.preventDefault();
    if (!this.inquirySender().trim() || !this.inquiryMessage().trim()) {
      this.showToast('Please enter your name and message');
      return;
    }

    if (!this.formEndpoint) {
      window.location.href = this.mailtoHref();
      this.showToast('Opened pre-filled email draft');
      return;
    }

    this.submitStatus.set('sending');
    try {
      const payload: Record<string, string> = {
        name: this.inquirySender().trim(),
        email: this.inquiryEmail().trim(),
        role: this.inquiryRole().trim(),
        message: this.inquiryMessage().trim(),
      };
      if (this.profile.web3FormsAccessKey) {
        payload['access_key'] = this.profile.web3FormsAccessKey;
      }

      const response = await fetch(this.formEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!response.ok) throw new Error('Request failed');
      this.submitStatus.set('sent');
      this.resetInquiry(false);
      this.showToast('Inquiry delivered to Philip');
    } catch {
      this.submitStatus.set('error');
      window.location.href = this.mailtoHref();
    }
  }

  resetInquiry(resetStatus = true): void {
    this.inquirySender.set('');
    this.inquiryEmail.set('');
    this.inquiryRole.set('Senior Full Stack Engineer');
    this.inquiryMessage.set('');
    if (resetStatus) this.submitStatus.set('idle');
  }

  copyText(text: string, label: string): void {
    const show = () => this.showToast(`${label} copied to clipboard`);
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).then(show).catch(() => this.fallbackCopy(text, show));
    } else {
      this.fallbackCopy(text, show);
    }
  }

  private fallbackCopy(text: string, onDone: () => void): void {
    try {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      onDone();
    } catch {
      this.showToast(`Copy manually: ${text}`);
    }
  }

  private showToast(msg: string): void {
    this.toastMessage.set(msg);
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => this.toastMessage.set(null), 2600);
  }
}
