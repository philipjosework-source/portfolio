import { ChangeDetectionStrategy, Component, computed, isDevMode, signal } from '@angular/core';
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
import { renderChatMarkdown } from './chat-markdown';

type ChatRole = 'user' | 'assistant';

interface ChatMessage {
  role: ChatRole;
  content: string;
}

declare global {
  interface Window {
    portfolioAssistantConfig?: {
      aiAssistantEndpoint?: string;
    };
  }
}

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(window:scroll)': 'onWindowScroll()',
    '(window:pointerdown)': 'unlockScrollSound()',
    '(window:wheel)': 'unlockScrollSound()',
    '(window:touchstart)': 'unlockScrollSound()',
    '(window:keydown)': 'unlockScrollSound()',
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
  scrollSoundEnabled = signal<boolean>(true);
  scrollSoundUnlocked = signal<boolean>(false);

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
  readonly aiAssistantEndpoint =
    this.profile.aiAssistantEndpoint ||
    (typeof window !== 'undefined'
      ? window.portfolioAssistantConfig?.aiAssistantEndpoint?.trim() || ''
      : '') ||
    (isDevMode() ? 'http://127.0.0.1:8787/chat' : '');
  inquirySender = signal<string>('');
  inquiryEmail = signal<string>('');
  inquiryRole = signal<string>('Senior Full Stack Engineer');
  inquiryMessage = signal<string>('');
  submitStatus = signal<'idle' | 'sending' | 'sent' | 'error'>('idle');

  chatOpen = signal<boolean>(false);
  chatInput = signal<string>('');
  chatSending = signal<boolean>(false);
  chatError = signal<string | null>(null);
  chatMessages = signal<ChatMessage[]>([
    {
      role: 'assistant',
      content:
        'Hi! I can help you explore Philip’s projects, experience, and technical skills. What would you like to know?',
    },
  ]);
  readonly chatSuggestions = [
    'Summarize his experience',
    'What has he built with .NET?',
    'Tell me about his team leadership',
  ];

  private toastTimer: ReturnType<typeof setTimeout> | null = null;
  private scrollAudioContext: AudioContext | null = null;
  private scrollNoiseBuffer: AudioBuffer | null = null;
  private scrollTextureSource: AudioBufferSourceNode | null = null;
  private scrollTextureGain: GainNode | null = null;
  private scrollTextureLowPass: BiquadFilterNode | null = null;
  private scrollSoundStopTimer: ReturnType<typeof setTimeout> | null = null;
  private scrollSoundUnlockWarningShown = false;
  private lastScrollSoundAt = 0;
  private lastScrollSoundY = 0;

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
    this.playScrollTexture();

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

  unlockScrollSound(): void {
    const AudioContextConstructor =
      window.AudioContext ??
      (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!this.scrollSoundEnabled() || this.scrollSoundUnlocked()) {
      return;
    }
    if (!AudioContextConstructor) {
      this.scrollSoundEnabled.set(false);
      this.showToast('Scroll sound is not supported by this browser');
      return;
    }

    this.scrollAudioContext ??= new AudioContextConstructor();
    this.primeScrollSound();
    if (this.scrollAudioContext.state === 'running') {
      this.scrollSoundUnlocked.set(true);
      return;
    }

    const resume =
      this.scrollAudioContext.state === 'suspended'
        ? this.scrollAudioContext.resume()
        : Promise.resolve();
    void resume
      .then(() => {
        this.scrollSoundUnlocked.set(true);
      })
      .catch(() => {
        if (!this.scrollSoundUnlockWarningShown) {
          this.scrollSoundUnlockWarningShown = true;
          this.showToast('A click, tap, or key press may be needed to enable scroll sound');
        }
      });
  }

  private primeScrollSound(): void {
    if (!this.scrollAudioContext) {
      return;
    }
    this.ensureScrollNoiseBuffer();
    if (!this.scrollTextureSource) {
      this.startScrollTextureSource();
    }
  }

  private ensureScrollNoiseBuffer(): void {
    const context = this.scrollAudioContext;
    if (!context || this.scrollNoiseBuffer) {
      return;
    }

    const buffer = context.createBuffer(1, context.sampleRate, context.sampleRate);
    const samples = buffer.getChannelData(0);
    let peak = 0;
    for (let i = 0; i < samples.length; i++) {
      const phase = ((i / context.sampleRate) * 24) % 1;
      const rollingPulse = 0.22 + 0.78 * (0.5 - 0.5 * Math.cos(phase * Math.PI * 2));
      samples[i] = (Math.random() * 2 - 1) * rollingPulse;
      peak = Math.max(peak, Math.abs(samples[i]));
    }
    for (let i = 0; i < samples.length; i++) {
      samples[i] = (samples[i] / peak) * 0.75;
    }
    this.scrollNoiseBuffer = buffer;
  }

  private startScrollTextureSource(): void {
    const context = this.scrollAudioContext;
    if (!context || !this.scrollNoiseBuffer || this.scrollTextureSource) {
      return;
    }

    const source = context.createBufferSource();
    const highPass = context.createBiquadFilter();
    const lowPass = context.createBiquadFilter();
    const gain = context.createGain();
    source.buffer = this.scrollNoiseBuffer;
    source.loop = true;
    source.playbackRate.value = 1;
    highPass.type = 'highpass';
    highPass.frequency.value = 260;
    highPass.Q.value = 0.45;
    lowPass.type = 'lowpass';
    lowPass.frequency.value = 1900;
    lowPass.Q.value = 0.45;
    gain.gain.value = 0.0001;
    source.connect(highPass);
    highPass.connect(lowPass);
    lowPass.connect(gain);
    gain.connect(context.destination);
    source.start();
    this.scrollTextureSource = source;
    this.scrollTextureGain = gain;
    this.scrollTextureLowPass = lowPass;
  }

  private playScrollTexture(): void {
    const scrollY = window.scrollY;
    const now = performance.now();
    const distance = Math.abs(scrollY - this.lastScrollSoundY);
    if (!this.scrollSoundEnabled() || !this.scrollSoundUnlocked() || distance === 0) {
      return;
    }

    const elapsed = Math.max(12, now - this.lastScrollSoundAt);
    this.lastScrollSoundY = scrollY;
    this.lastScrollSoundAt = now;
    const context = this.scrollAudioContext;
    if (!context) {
      return;
    }
    if (context.state === 'suspended') {
      void context.resume().catch(() => {
        this.scrollSoundEnabled.set(false);
        this.showToast('Scroll sound could not be started');
      });
    }

    this.ensureScrollNoiseBuffer();

    const volume = Math.min(0.12, 0.018 + (distance / elapsed) * 0.09);
    if (!this.scrollTextureSource) {
      this.startScrollTextureSource();
    }

    this.scrollTextureGain?.gain.setTargetAtTime(volume, context.currentTime, 0.025);
    this.scrollTextureLowPass?.frequency.setTargetAtTime(
      Math.min(2600, 1500 + volume * 14000),
      context.currentTime,
      0.04,
    );
    this.scrollTextureSource?.playbackRate.setTargetAtTime(
      Math.min(1.8, 0.75 + (distance / elapsed) * 0.4),
      context.currentTime,
      0.035,
    );
    if (this.scrollSoundStopTimer) clearTimeout(this.scrollSoundStopTimer);
    this.scrollSoundStopTimer = setTimeout(() => {
      const gain = this.scrollTextureGain;
      if (gain) {
        gain.gain.setTargetAtTime(0.0001, context.currentTime, 0.045);
      }
      this.scrollSoundStopTimer = null;
    }, 110);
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

  async sendChatMessage(event: Event): Promise<void> {
    event.preventDefault();
    await this.sendChatQuestion(this.chatInput());
  }

  formatAssistantMessage(content: string): string {
    return renderChatMarkdown(content);
  }

  async sendSuggestedChatQuestion(question: string): Promise<void> {
    await this.sendChatQuestion(question);
  }

  private async sendChatQuestion(question: string): Promise<void> {
    const trimmedQuestion = question.trim();
    if (!trimmedQuestion || this.chatSending()) {
      return;
    }

    if (!this.aiAssistantEndpoint) {
      this.chatError.set('The assistant is not connected yet. Configure its Worker URL to enable chat.');
      return;
    }

    const previousMessages = this.chatMessages().slice(1).slice(-8);
    this.chatMessages.update((messages) => [
      ...messages,
      { role: 'user', content: trimmedQuestion },
    ]);
    this.chatInput.set('');
    this.chatError.set(null);
    this.chatSending.set(true);

    try {
      const response = await fetch(this.aiAssistantEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [
            ...previousMessages.map((message) => ({
              role: message.role,
              text: message.content,
            })),
            { role: 'user', text: trimmedQuestion },
          ],
        }),
      });

      const result: unknown = await response.json();
      if (!result || typeof result !== 'object') {
        throw new Error('The assistant returned an invalid response.');
      }

      if (!response.ok) {
        const errorMessage =
          'error' in result && typeof result.error === 'string'
            ? result.error
            : 'The assistant could not answer right now. Please try again later.';
        throw new Error(errorMessage);
      }

      if (!('reply' in result) || typeof result.reply !== 'string' || !result.reply.trim()) {
        throw new Error('The assistant returned an empty response. Please try again.');
      }

      const reply = result.reply;
      this.chatMessages.update((messages) => [
        ...messages,
        { role: 'assistant', content: reply },
      ]);
    } catch (error) {
      this.chatMessages.update((messages) => messages.slice(0, -1));
      this.chatInput.set(trimmedQuestion);
      this.chatError.set(
        error instanceof Error && error.message !== 'Failed to fetch'
          ? error.message
          : 'Could not reach the assistant. Please try again later.',
      );
    } finally {
      this.chatSending.set(false);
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
