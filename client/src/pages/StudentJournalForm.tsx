import { useState, useEffect, useRef, useCallback } from 'react';
import { useAuth } from '@/_core/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { VoiceRecorder } from '@/components/VoiceRecorder';
import { Plus, Trash2, Send, ArrowLeft, CloudUpload, RotateCcw } from 'lucide-react';
import { toast } from 'sonner';
import { trpc } from '@/lib/trpc';
import { useLocation } from 'wouter';

interface SectionEntry {
  id: string;
  text: string;
  type: 'text' | 'voice';
}

interface FormData {
  weekNumber: number;
  sports: SectionEntry[];
  academics: SectionEntry[];
  homeDorm: SectionEntry[];
  community: SectionEntry[];
  reflection: SectionEntry[];
}

type SaveStatus = 'idle' | 'saving' | 'saved' | 'restored';

const SECTION_LABELS = {
  sports: {
    title: 'Sports & Practice',
    placeholder: 'Describe your practice sessions, performance, physical and mental state, and goals for the week...',
  },
  academics: {
    title: 'Academics',
    placeholder: 'Reflect on your classes, assignments, performance, and academic goals...',
  },
  homeDorm: {
    title: 'Home/Dorm Life',
    placeholder: 'Share about your living situation, daily routine, wellness, nutrition, and sleep...',
  },
  community: {
    title: 'Community & Social Interactions',
    placeholder: 'Describe your interactions with the community, other students, and cultural experiences...',
  },
  reflection: {
    title: 'Overall Reflection',
    placeholder: 'Reflect on your biggest learning, gratitude, areas for growth, and future goals...',
  },
};

const AUTOSAVE_INTERVAL_MS = 5000;
const DRAFT_KEY_PREFIX = 'journal-draft';

function getDraftKey(userId: string, weekNumber: number): string {
  return `${DRAFT_KEY_PREFIX}-${userId}-week${weekNumber}`;
}

function hasAnyContent(data: FormData): boolean {
  return (Object.keys(data) as (keyof FormData)[])
    .filter((key) => key !== 'weekNumber')
    .some((key) => {
      const entries = data[key] as SectionEntry[];
      return entries.length > 0 && entries.some((e) => e.text.trim());
    });
}

export default function StudentJournalForm() {
  const { user, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('idle');
  const [lastSavedAt, setLastSavedAt] = useState<Date | null>(null);
  const [showRestoreBanner, setShowRestoreBanner] = useState(false);

  const [formData, setFormData] = useState<FormData>({
    weekNumber: getWeekNumber(),
    sports: [],
    academics: [],
    homeDorm: [],
    community: [],
    reflection: [],
  });

  const formDataRef = useRef(formData);
  formDataRef.current = formData;

  const draftKey = user
    ? getDraftKey(user.openId, formData.weekNumber)
    : null;

  // --- Restore draft on mount ---
  useEffect(() => {
    if (!draftKey) return;
    try {
      const raw = localStorage.getItem(draftKey);
      if (!raw) return;
      const saved = JSON.parse(raw) as { data: FormData; savedAt: string };
      if (saved.data && hasAnyContent(saved.data)) {
        setFormData(saved.data);
        setLastSavedAt(new Date(saved.savedAt));
        setSaveStatus('restored');
        setShowRestoreBanner(true);
        toast.info('A previous draft was restored.', { duration: 4000 });
      }
    } catch {
      // Corrupted JSON — silently ignore
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draftKey]);

  // --- Auto-save loop ---
  const saveDraft = useCallback(() => {
    if (!draftKey) return;
    const current = formDataRef.current;
    if (!hasAnyContent(current)) {
      // Draft was emptied — remove stale entry so it doesn't reappear
      try { localStorage.removeItem(draftKey); } catch { /* ignore */ }
      setSaveStatus('idle');
      setLastSavedAt(null);
      return;
    }
    setSaveStatus('saving');
    try {
      const payload = JSON.stringify({ data: current, savedAt: new Date().toISOString() });
      localStorage.setItem(draftKey, payload);
      setLastSavedAt(new Date());
      setSaveStatus('saved');
    } catch {
      setSaveStatus('idle');
    }
  }, [draftKey]);

  useEffect(() => {
    if (!draftKey) return;
    const interval = setInterval(saveDraft, AUTOSAVE_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [draftKey, saveDraft]);

  // --- Save before unload ---
  useEffect(() => {
    const handler = () => saveDraft();
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [saveDraft]);

  // --- Clear draft after successful submit ---
  const clearDraft = useCallback(() => {
    if (!draftKey) return;
    localStorage.removeItem(draftKey);
  }, [draftKey]);

  const submitJournal = trpc.journal.submit.useMutation({
    onSuccess: () => {
      clearDraft();
      toast.success('Journal submitted successfully!');
      setFormData({
        weekNumber: getWeekNumber(),
        sports: [],
        academics: [],
        homeDorm: [],
        community: [],
        reflection: [],
      });
      setSaveStatus('idle');
      setLastSavedAt(null);
      setLocation('/student/dashboard');
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to submit journal');
    },
  });

  if (!isAuthenticated) {
    return <div className="p-8 text-center">Please log in to submit a journal.</div>;
  }

  const addEntry = (section: keyof Omit<FormData, 'weekNumber'>) => {
    setFormData(prev => ({
      ...prev,
      [section]: [...prev[section], { id: Date.now().toString(), text: '', type: 'text' as const }],
    }));
  };

  const removeEntry = (section: keyof Omit<FormData, 'weekNumber'>, id: string) => {
    setFormData(prev => ({
      ...prev,
      [section]: prev[section].filter(entry => entry.id !== id),
    }));
  };

  const updateEntry = (section: keyof Omit<FormData, 'weekNumber'>, id: string, text: string) => {
    setFormData(prev => ({
      ...prev,
      [section]: prev[section].map(entry =>
        entry.id === id ? { ...entry, text } : entry
      ),
    }));
  };

  const handleVoiceTranscription = (section: keyof Omit<FormData, 'weekNumber'>, text: string) => {
    setFormData(prev => ({
      ...prev,
      [section]: [...prev[section], { id: Date.now().toString(), text, type: 'voice' as const }],
    }));
  };

  const handleDiscardDraft = () => {
    if (!draftKey) return;
    localStorage.removeItem(draftKey);
    setFormData({
      weekNumber: getWeekNumber(),
      sports: [],
      academics: [],
      homeDorm: [],
      community: [],
      reflection: [],
    });
    setShowRestoreBanner(false);
    setSaveStatus('idle');
    setLastSavedAt(null);
    toast.success('Draft discarded. Starting fresh.');
  };

  const handleSubmit = async () => {
    if (!user) return;

    if (!hasAnyContent(formData)) {
      toast.error('Please add at least one entry to your journal');
      return;
    }

    setIsSubmitting(true);
    try {
      await submitJournal.mutateAsync({
        weekNumber: formData.weekNumber,
        content: {
          sportsAndPractice: {
            sport: formData.sports.map(e => e.text).join('\n'),
            schedule: '',
            keyDrills: '',
            performanceReflection: '',
            physicalState: '',
            mentalState: '',
            goalsForNextWeek: '',
          },
          academics: {
            classesAttended: formData.academics.map(e => e.text).join('\n'),
            majorAssignments: '',
            performanceReflection: '',
            teacherInteractions: '',
            goalsForNextWeek: '',
          },
          homeDormLife: {
            livingSituation: formData.homeDorm.map(e => e.text).join('\n'),
            dailyRoutine: '',
            personalActivities: '',
            emotionalWellbeing: '',
            nutritionAndSleep: '',
            goalsForNextWeek: '',
          },
          communityAndSocial: {
            localCommunity: formData.community.map(e => e.text).join('\n'),
            studentInteractions: '',
            internationalStudents: '',
            culturalAdjustment: '',
            goalsForNextWeek: '',
          },
          overallReflection: {
            biggestLearning: formData.reflection.map(e => e.text).join('\n'),
            gratitude: '',
            areasForGrowth: '',
            futureGoals: '',
          },
        },
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderSaveStatus = () => {
    if (saveStatus === 'saving') {
      return (
        <span className="flex items-center gap-1.5 text-xs text-slate-500">
          <CloudUpload className="w-3.5 h-3.5 animate-pulse" />
          Saving draft...
        </span>
      );
    }
    if (saveStatus === 'saved' && lastSavedAt) {
      return (
        <span className="flex items-center gap-1.5 text-xs text-green-600">
          <CloudUpload className="w-3.5 h-3.5" />
          Draft saved {lastSavedAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </span>
      );
    }
    if (saveStatus === 'restored' && lastSavedAt) {
      return (
        <span className="flex items-center gap-1.5 text-xs text-blue-600">
          <RotateCcw className="w-3.5 h-3.5" />
          Draft restored from {lastSavedAt.toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
        </span>
      );
    }
    return null;
  };

  const renderSection = (key: keyof Omit<FormData, 'weekNumber'>, label: typeof SECTION_LABELS.sports) => (
    <Card key={key} className="p-6 border-slate-200">
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-slate-900">{label.title}</h3>
        <p className="text-sm text-slate-600 mt-1">Add multiple entries using text or voice</p>
      </div>

      <div className="space-y-4">
        {formData[key].map((entry, idx) => (
          <div key={entry.id} className="flex gap-3 items-start">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xs font-medium text-slate-500 bg-slate-100 px-2 py-1 rounded">
                  {entry.type === 'voice' ? '🎤 Voice' : '✍️ Text'} Entry {idx + 1}
                </span>
              </div>
              <Textarea
                value={entry.text}
                onChange={(e) => updateEntry(key, entry.id, e.target.value)}
                placeholder={label.placeholder}
                className="min-h-24 resize-none"
              />
            </div>
            <Button
              onClick={() => removeEntry(key, entry.id)}
              variant="ghost"
              size="sm"
              className="text-red-600 hover:text-red-700 hover:bg-red-50 mt-8"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        ))}

        <div className="space-y-3 pt-2 border-t border-slate-200">
          <VoiceRecorder
            onTranscriptionComplete={(text) => handleVoiceTranscription(key, text)}
            disabled={isSubmitting}
          />
          <Button
            onClick={() => addEntry(key)}
            variant="outline"
            className="w-full gap-2"
            disabled={isSubmitting}
          >
            <Plus className="w-4 h-4" />
            Add Text Entry
          </Button>
        </div>
      </div>
    </Card>
  );

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      <nav className="border-b border-slate-200 bg-white sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center gap-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setLocation('/student/dashboard')}
            className="gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </Button>
          <h1 className="text-2xl font-bold text-slate-900">New Journal Entry</h1>
          <div className="ml-auto">
            {renderSaveStatus()}
          </div>
        </div>
      </nav>

      <div className="py-8 px-4">
        <div className="max-w-4xl mx-auto">
          {showRestoreBanner && (
            <div className="mb-6 flex items-center justify-between gap-4 rounded-lg border border-blue-200 bg-blue-50 px-4 py-3">
              <p className="text-sm text-blue-800">
                A saved draft from your previous session was restored. You can continue editing or discard it.
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={handleDiscardDraft}
                className="shrink-0 gap-1.5 border-blue-300 text-blue-700 hover:bg-blue-100"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Discard Draft
              </Button>
            </div>
          )}

          <div className="mb-8">
            <h2 className="text-lg font-semibold text-slate-900">Week {formData.weekNumber}</h2>
            <p className="text-slate-600 mt-1">Write or speak your reflections for each section below. Your progress is auto-saved every {AUTOSAVE_INTERVAL_MS / 1000} seconds.</p>
          </div>

          <div className="space-y-6">
            {renderSection('sports', SECTION_LABELS.sports)}
            {renderSection('academics', SECTION_LABELS.academics)}
            {renderSection('homeDorm', SECTION_LABELS.homeDorm)}
            {renderSection('community', SECTION_LABELS.community)}
            {renderSection('reflection', SECTION_LABELS.reflection)}
          </div>

          <div className="mt-8 flex gap-4 justify-end sticky bottom-0 bg-white py-4 border-t border-slate-200">
            <Button
              onClick={() => setLocation('/student/dashboard')}
              variant="outline"
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="gap-2"
            >
              {isSubmitting ? 'Submitting...' : <>
                <Send className="w-4 h-4" />
                Submit Journal
              </>}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

function getWeekNumber(): number {
  const d = new Date(Date.UTC(new Date().getFullYear(), new Date().getMonth(), new Date().getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
}
