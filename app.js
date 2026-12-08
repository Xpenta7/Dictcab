// Deployment bound to the shared "Dictcab V2" workbook. Used as the default so a
// new device (phone, fresh browser) pulls the same words with no manual setup.
const DEFAULT_GAS_URL = 'https://script.google.com/macros/s/AKfycbyPslgFStSgIj9-sqs-uqWhoyyVdZSaxPeTWQl79_FOK9gd0EV7EB0BW024QNb6YKgT/exec';
// Older deployment stored on some devices; it is bound to a different workbook.
const LEGACY_GAS_URL_MARKER = 'HOWq4OB0_u';

let APP = {
            words: [],
            settings: { username: 'Guest', systemName: 'Dictcab', gasUrl: DEFAULT_GAS_URL, theme: 'purple', typhoonApiKey: '', aiProvider: 'google' },
            images: [],
            metadata: [],
            quizHistory: [],
            currentModule: 'home',
            selectModeActive: false,
            selectedWordIds: new Set(),
            quizSession: { cards: [], currentIndex: 0, answeredIndices: new Set(), answerResults: {}, correctCount: 0, isFlipped: false, isAnimating: false,
                isActive: false },
            mediaGroupFilter: 'all',
            darkMode: false,
            filterTypes: ['Noun', 'Verb', 'Adjective', 'Adverb', 'Other'],
            filterSources: ['Movie', 'Song', 'Book', 'Game', 'General'],
            filterDifficulties: ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'],
            filterQuizResults: ['correct', 'incorrect', 'none'],
            filterFrequentMin: 'off',
            sortFields: [
                { key: 'English', label: 'Vocabulary', icon: 'type', type: 'text' },
                { key: 'Thai', label: 'Translation', icon: 'book-open', type: 'text' },
                { key: 'Type', label: 'Type', icon: 'tag', type: 'text' },
                { key: 'Source', label: 'Source', icon: 'map-pin', type: 'text' },
                { key: 'Frequency', label: 'Frequent', icon: 'trending-up', type: 'text' },
                { key: 'Difficulty', label: 'Difficulty', icon: 'bar-chart-2', type: 'text' },
                { key: 'QuizResult', label: 'Quiz result', icon: 'check-circle', type: 'text' },
                { key: 'Date', label: 'Date', icon: 'calendar', type: 'text' }
            ],
            sortCriteria: ['English', 'Type'],
            sortOrders: { English: 'asc', Type: 'asc', Thai: 'asc', Source: 'asc', Frequency: 'asc', Date: 'asc' },
            filterFields: [
                { key: 'English', label: 'Vocabulary', icon: 'type' },
                { key: 'Thai', label: 'Translation', icon: 'book-open' },
                { key: 'Type', label: 'Type', icon: 'tag' },
                { key: 'Source', label: 'Source', icon: 'map-pin' },
                { key: 'Frequency', label: 'Frequent', icon: 'trending-up' },
                { key: 'Difficulty', label: 'Difficulty', icon: 'bar-chart-2' },
                { key: 'QuizResult', label: 'Quiz result', icon: 'check-circle' },
                { key: 'Date', label: 'Date', icon: 'calendar' }
            ],
            activeFilterFields: ['English', 'Thai', 'Type', 'Source', 'Frequency', 'Date'],
            columnEditMode: false,
            columnSettings: {
                'col-color': { label: 'Color', visible: true, width: '4rem' },
                'col-word': { label: 'Vocabulary', visible: true, width: '220px' },
                'col-thai': { label: 'Translation', visible: true, width: '280px' },
                'col-type': { label: 'Type', visible: true, width: '9rem' },
                'col-source': { label: 'Source', visible: true, width: '10rem' },
                'col-frequency': { label: 'Frequent', visible: true, width: '8rem' },
                'col-date': { label: 'Date', visible: true, width: '9rem' },
                'col-example': { label: 'Example', visible: true, width: '12rem' },
                'col-difficulty': { label: 'Difficulty', visible: true, width: '6rem' },
                'col-quizresult': { label: 'Quiz result', visible: true, width: '8rem' },
                'col-actions': { label: 'Manage', visible: true, width: '6rem' }
            },
            rememberLogin: true,
            colorPalette: ['#A855F7', '#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#EC4899', '#6366F1', '#14B8A6'],
            currentColorIndex: 0,
            lastSyncTime: null,
            accentColor: '#A855F7',
            accentLight: '#C084FC',
            bgPalette: 'purple',
            theme: 'serika-dark',
            customThemes: [null, null, null],
            customThemeActive: null,
            isOnlineMode: false,
            isLoggedIn: false,
            _suspendSync: false,
        };
        const POS_COLORS = { 'Noun': 'pos-noun', 'Verb': 'pos-verb', 'Adjective': 'pos-adjective', 'Adverb': 'pos-adverb',
            'Other': 'pos-other' };
        const SRC_COLORS = { 'Movie': 'src-movie', 'Song': 'src-song', 'Book': 'src-book', 'Game': 'src-game',
            'General': 'src-general' };
        const THEMES = {
            'dictcab': { bg: '#1E0A55', main: '#633FFB', sub: '#3E23C9', palette: ['#1E0A55', '#633FFB', '#3E23C9'], tokens: { p: '#633FFB', pC: '#3A2A7A', s: '#FFB932', t: '#53CDCD', e: '#F34336', sf: '#2A1A6B', sf1: '#24155F', sf2: '#32207A', sf3: '#3D2A8A', onSf: '#F5F6FC', onSfV: '#B8AEE0', outline: '#4A3A8A' } },
            'serika-dark': { bg: '#323437', main: '#e2b714', sub: '#646669', palette: ['#323437', '#e2b714', '#646669'] },
            '8008': { bg: '#333a45', main: '#f44c7f', sub: '#939eae', palette: ['#333a45', '#f44c7f', '#939eae'] },
            'olivia': { bg: '#1c1b1d', main: '#deaf9d', sub: '#4e3e3e', palette: ['#1c1b1d', '#deaf9d', '#4e3e3e'] },
            'bento': { bg: '#2d394d', main: '#ff7a90', sub: '#4a768d', palette: ['#2d394d', '#ff7a90', '#4a768d'] },
            'nord': { bg: '#242933', main: '#88c0d0', sub: '#616e88', palette: ['#242933', '#88c0d0', '#616e88'] },
            'dracula': { bg: '#282a36', main: '#bd93f9', sub: '#6272a4', palette: ['#282a36', '#bd93f9', '#6272a4'] },
            'miami-nights': { bg: '#18181a', main: '#e4609b', sub: '#47bac0', palette: ['#18181a', '#e4609b', '#47bac0'] },
            'carbon': { bg: '#313131', main: '#f66e0d', sub: '#616161', palette: ['#313131', '#f66e0d', '#616161'] },
        };
        function isDarkBg(hex) {
            const c = String(hex || '').replace('#', '');
            const r = parseInt(c.slice(0, 2), 16) / 255;
            const g = parseInt(c.slice(2, 4), 16) / 255;
            const b = parseInt(c.slice(4, 6), 16) / 255;
            const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
            return lum < 0.5;
        }

        function hexToRgb(hex) {
            let h = String(hex || '').replace('#', '');
            if (h.length === 3) h = h.split('').map(c => c + c).join('');
            return [parseInt(h.slice(0, 2), 16) || 0, parseInt(h.slice(2, 4), 16) || 0, parseInt(h.slice(4, 6), 16) || 0];
        }
        function rgbToHex(r, g, b) {
            return '#' + [r, g, b].map(x => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, '0')).join('');
        }
        function mixHex(a, b, amt) {
            const A = hexToRgb(a), B = hexToRgb(b);
            return rgbToHex(A[0] + (B[0] - A[0]) * amt, A[1] + (B[1] - A[1]) * amt, A[2] + (B[2] - A[2]) * amt);
        }

        function escapeHTML(value) {
            return String(value ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
        }

        function escapeAttr(value) { return escapeHTML(value); }

        function jsString(value) { return JSON.stringify(String(value ?? '')); }

        // Unbiased shuffle (Fisher-Yates). Replaces .sort(() => Math.random() - 0.5), which is not uniform.
        function shuffleArray(list) {
            const arr = list.slice();
            for (let i = arr.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [arr[i], arr[j]] = [arr[j], arr[i]];
            }
            return arr;
        }

        // A word belongs to a media entry when name+category match. Blank values are treated as 'Unknown' / 'General'
        // everywhere so unnamed sources can be opened, renamed and given a cover.
        function sameMedia(w, entry) {
            return (w.SourceName || 'Unknown') === (entry.sourceName || 'Unknown') && (w.Source || 'General') === (entry.source || 'General');
        }

        function safeCssColor(value, fallback = '#A855F7') {
            const color = String(value || '').trim();
            return /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(color) ? color : fallback;
        }

        function normalizeImageUrl(url) {
            return String(url || '').trim().replace(/^http:\/\//i, 'https://');
        }

        function stableWordId(word) {
            const key = [word.en, word.English, word.source, word.Source, word.sourceName, word.SourceName].filter(Boolean).join('|').toLowerCase();
            let hash = 0;
            for (let i = 0; i < key.length; i++) hash = ((hash << 5) - hash + key.charCodeAt(i)) | 0;
            return 'wd_' + Math.abs(hash).toString(36);
        }

        function normalizeDateValue(value) {
            if (value instanceof Date && !Number.isNaN(value.getTime())) return formatDateParts(value.getFullYear(), value.getMonth() + 1, value.getDate());
            const raw = String(value ?? '').trim();
            if (!raw) return getTodayDate();
            const slashDate = raw.match(/^(\d{4})\/(\d{1,2})\/(\d{1,2})/);
            if (slashDate) return formatDateParts(Number(slashDate[1]), Number(slashDate[2]), Number(slashDate[3]));
            const isoDate = raw.match(/^(\d{4})-(\d{2})-(\d{2})(?:T|$)/);
            if (isoDate) {
                const parsed = new Date(raw);
                if (raw.includes('T') && !Number.isNaN(parsed.getTime())) return formatDateParts(parsed.getFullYear(), parsed.getMonth() + 1, parsed.getDate());
                return formatDateParts(Number(isoDate[1]), Number(isoDate[2]), Number(isoDate[3]));
            }
            const parsed = new Date(raw);
            return Number.isNaN(parsed.getTime()) ? raw : formatDateParts(parsed.getFullYear(), parsed.getMonth() + 1, parsed.getDate());
        }

        function formatDateParts(year, month, day) {
            return `${year}/${String(month).padStart(2, '0')}/${String(day).padStart(2, '0')}`;
        }

        function normalizeFrequency(value) {
            if (typeof value === 'number' && Number.isFinite(value)) return Math.max(0, Math.round(value));
            const raw = String(value ?? '').trim().toLowerCase();
            if (raw === 'low') return 1;
            if (raw === 'medium') return 2;
            if (raw === 'high') return 3;
            const n = Number(raw);
            return Number.isFinite(n) ? Math.max(0, Math.round(n)) : 1;
        }
        function normalizeWordRecord(w = {}) {
            return {
                id: w.id || stableWordId(w),
                English: w.English || w.en || '',
                Thai: w.Thai || w.th || '',
                Type: w.Type || w.type || 'Noun',
                Source: w.Source || w.source || 'General',
                SourceName: w.SourceName || w.sourceName || '',
                Status: w.Status || w.status || 'active',
                Date: normalizeDateValue(w.Date || w.date || getTodayDate()),
                Color: w.Color || w.color || getNextColor(),
                Frequency: normalizeFrequency(w.Frequency ?? w.frequency),
                ContextSentence: w.ContextSentence || w.contextSentence || '',
                SceneNote: w.SceneNote || w.sceneNote || '',
                AiExplanation: w.AiExplanation || w.aiExplanation || '',
                ExampleSentence: w.ExampleSentence || w.exampleSentence || '',
                Difficulty: (['A1','A2','B1','B2','C1','C2'].includes(w.Difficulty || w.difficulty) ? (w.Difficulty || w.difficulty) : autoDetectCEFR(w.English || w.en || '')),
                ReviewDueDate: (w.ReviewDueDate || w.reviewDueDate) ? normalizeDateValue(w.ReviewDueDate || w.reviewDueDate) : '',
                MasteryLevel: Number(w.MasteryLevel ?? w.masteryLevel ?? 0),
                CorrectCount: Number(w.CorrectCount ?? w.correctCount ?? 0),
                WrongCount: Number(w.WrongCount ?? w.wrongCount ?? 0),
                LastReviewed: w.LastReviewed || w.lastReviewed || ''
            };
        }

        function initLucide() { if (window.lucide) lucide.createIcons(); }

        function exposeGlobals() {
            Object.assign(window, {
                switchAuthTab, showInstructionModal, closeInstructionModal, copyGasCode,
                toggleFilterPopover, toggleSortPopover, updateFilterType, updateFilterSource, updateFilterDifficulty, updateFilterQuizResult, updateFilterFrequentMin,
                renderFilterFieldList, toggleFilterField, toggleSortOrder, clearSortFields,
                addSortField, removeSortField, dragStart, toggleColumnEditor, toggleColumnSetting,
                resizeColumn, handleGuestLogin, handleCreateNewSystem, handleLoginSync, enterMainWorkspace,
                logout, logoutAndClearDevice, saveUsername, saveTyphoonSettings, saveGasUrl, saveSettings, syncAiProviderUI, toggleSidebar, switchModule,
                toggleSelectMode, toggleSelectAllWords, handleRowCheckChange, applyFilters,
                speakWord, speakTableWord, editCellColor, editCellThai, editCellType, editCellSource,
                retranslateWord, editWord, deleteWord, showQuickAddModal, closeWordModal, saveWordForm,
                triggerBulkDelete, openBulkEditModal, closeBulkEditModal, applyBulkEditValues,
                openBulkImportModal, closeBulkImportModal, processBulkImport, handleImportFile, resetQuizUI,
                startVocabularyQuiz, startWrongAgainQuiz, flipActiveQuizCard, nextQuizCard, prevQuizCard, recordQuizAnswer,
                quickVocabularyQuiz, saveQuizSetupPrefs, toggleQuizTypeAll, toggleQuizSourceAll, toggleQuizSourceNameAll, syncQuizAllStates,
                clearQuizHistory, switchMediaGroupFilter, openMediaDetailFromPayload, autoSearchMediaCover,
                closeMediaDetailModal, updateMediaSourceType, saveMediaSourceName, saveMediaImageUrl,
                nextMediaWordsPage, prevMediaWordsPage, addWordFromCurrentMedia, processMediaBulkImport,
                renderAnalytics,                 autoSyncToServer, pullFromSheet, applyTheme,
                applyCustomThemeColors, saveCustomThemeSlot, applyCustomThemeSlot, renderCustomThemeSlots
            });
        }

        function bindDelegatedHandlers() {
            if (window._dictcabDelegatedHandlersBound) return;
            window._dictcabDelegatedHandlersBound = true;
            document.addEventListener('click', function(e) {
                const action = e.target.closest('[data-action]');
                if (!action) return;
                const id = action.dataset.wordId;
                if (action.dataset.action === 'speak-word') { e.preventDefault(); speakTableWord(action.dataset.word || ''); }
                if (action.dataset.action === 'speak-example') { e.preventDefault(); speakTableWord(action.dataset.word || ''); }
                if (action.dataset.action === 'edit-word') { e.preventDefault(); editWord(id); }
                if (action.dataset.action === 'delete-word') { e.preventDefault(); deleteWord(id); }
                if (action.dataset.action === 'retranslate-word') { e.preventDefault(); retranslateWord(id); }
                if (action.dataset.action === 'flip-quiz-card') { e.preventDefault(); }
                if (action.dataset.action === 'quiz-answer') { e.preventDefault(); e.stopPropagation(); recordQuizAnswer(Number(action.dataset.optionIndex), e); }
                if (action.dataset.action === 'open-media-detail') { e.preventDefault(); openMediaDetailFromPayload(action.dataset.payload || ''); }
                if (action.dataset.action === 'choose-media-cover') { e.preventDefault(); chooseMediaCover(Number(action.dataset.coverIndex)); }
            });
            document.addEventListener('dblclick', function(e) {
                const cell = e.target.closest('[data-edit-cell]');
                if (!cell) return;
                const id = cell.dataset.wordId;
                const type = cell.dataset.editCell;
                if (type === 'thai') editCellThai(id, e);
                if (type === 'type') editCellType(id, e);
                if (type === 'source') editCellSource(id, e);
                if (type === 'color') editCellColor(id);
                if (type === 'word') startInlineTextEdit(cell, 'English');
                if (type === 'example') startInlineTextEdit(cell, 'ExampleSentence');
            });
            document.addEventListener('keydown', handleQuizShortcuts);
            document.addEventListener('change', function(e) {
                if (e.target.matches('.quiz-type-cb,.quiz-source-cb,.quiz-source-name-cb,#quiz-limit-text,#quiz-limit-slider,#quiz-difficulty-select,#quiz-use-wrong-history,#quiz-frequent-threshold,#quiz-exclude-right-history,#quiz-only-wrong')) { syncQuizAllStates(); saveQuizSetupPrefs(); }
            });
        }

        function handleQuizShortcuts(e) {
            if (!APP.quizSession?.isActive || APP.quizSession.isAnimating) return;
            const tag = String(e.target?.tagName || '').toLowerCase();
            if (['input', 'textarea', 'select'].includes(tag) || e.target?.isContentEditable) return;
            const keyMap = {
                '1': 0, 'ๅ': 0,
                '2': 1, '/': 1,
                '3': 2, '-': 2,
                '4': 3, 'ภ': 3
            };
            const codeMap = {
                Digit1: 0, Numpad1: 0,
                Digit2: 1, Numpad2: 1,
                Digit3: 2, Numpad3: 2,
                Digit4: 3, Numpad4: 3
            };
            const optionIndex = keyMap[e.key] ?? codeMap[e.code];
            if (optionIndex !== undefined) {
                e.preventDefault();
                recordQuizAnswer(optionIndex, e);
            }
        }

        function showNotice(msg, type = 'info', duration = 2500) {
            const container = document.getElementById('notice-container');
            const el = document.createElement('div');
            const bg = type === 'success' ? 'bg-emerald-500/90' : type === 'error' ? 'bg-rose-500/90' :
                'bg-indigo-500/90';
            el.className =
                `pointer-events-auto ${bg} text-white px-4 py-2.5 rounded-xl text-xs font-medium shadow-lg transition-all`;
            el.textContent = msg;
            container.appendChild(el);
            setTimeout(() => el.remove(), duration);
        }

        function loadFromStorage() {
            const raw = localStorage.getItem('dictcab_app');
            if (raw) {
                try {
                    const parsed = JSON.parse(raw);
                    APP.words = (parsed.words || []).map(normalizeWordRecord);
                    APP.settings = Object.assign(APP.settings, parsed.settings || {});
                    APP.images = parsed.images || [];
                    APP.metadata = parsed.metadata || [];
                    APP.quizHistory = parsed.quizHistory || [];
                    APP.darkMode = parsed.darkMode || false;
                    APP.accentColor = parsed.accentColor || '#A855F7';
                    APP.accentLight = parsed.accentLight || '#C084FC';
                    APP.bgPalette = parsed.bgPalette || 'purple';
                    APP.theme = parsed.theme || APP.theme || 'serika-dark';
                    APP.customThemes = Array.isArray(parsed.customThemes) ? parsed.customThemes : APP.customThemes;
                    APP.customThemes = (APP.customThemes || []).map(c => c ? { bg: c.bg, main: c.main, sub: c.sub } : null);
                    while (APP.customThemes.length < 3) APP.customThemes.push(null);
                    if (parsed.customThemeActive && typeof parsed.customThemeActive === 'object') {
                        APP.customThemeActive = { bg: parsed.customThemeActive.bg, main: parsed.customThemeActive.main, sub: parsed.customThemeActive.sub };
                    } else { APP.customThemeActive = APP.customThemeActive; }
                    APP.customThemes = APP.customThemes.slice(0, 3);
                    APP.isOnlineMode = parsed.isOnlineMode || false;
                    APP.isLoggedIn = parsed.isLoggedIn || false;
                    // A device with no saved Sheet URL, or one still holding the old
                    // misbound deployment, silently gets the known-good one. If it is
                    // signed in but has no words yet, it connects so the table fills.
                    if (!APP.settings.gasUrl || APP.settings.gasUrl.indexOf(LEGACY_GAS_URL_MARKER) !== -1) {
                        APP.settings.gasUrl = DEFAULT_GAS_URL;
                        if (APP.isLoggedIn && !APP.words.length) APP.isOnlineMode = true;
                    }
                    APP.rememberLogin = parsed.rememberLogin !== false;
                    APP.lastSyncTime = parsed.lastSyncTime || APP.lastSyncTime;
                    APP.currentColorIndex = parsed.currentColorIndex || APP.currentColorIndex;
                    const defaultColumnSettings = {
                        'col-color': { label: 'Color', visible: true, width: '4rem' },
                        'col-word': { label: 'Vocabulary', visible: true, width: '220px' },
                        'col-thai': { label: 'Translation', visible: true, width: '280px' },
                        'col-type': { label: 'Type', visible: true, width: '9rem' },
                        'col-source': { label: 'Source', visible: true, width: '10rem' },
                        'col-frequency': { label: 'Frequent', visible: true, width: '8rem' },
                        'col-date': { label: 'Date', visible: true, width: '9rem' },
                        'col-example': { label: 'Example', visible: true, width: '12rem' },
                        'col-difficulty': { label: 'Difficulty', visible: true, width: '6rem' },
                        'col-quizresult': { label: 'Quiz result', visible: true, width: '8rem' },
                        'col-actions': { label: 'Manage', visible: true, width: '6rem' }
                    };
                    APP.columnSettings = Object.assign({}, defaultColumnSettings, parsed.columnSettings || {});
                    // Force English labels and ensure all default columns exist.
                    Object.keys(defaultColumnSettings).forEach(k => {
                        if (!APP.columnSettings[k]) APP.columnSettings[k] = { ...defaultColumnSettings[k] };
                        APP.columnSettings[k].label = defaultColumnSettings[k].label;
                        if (APP.columnSettings[k].visible === undefined) APP.columnSettings[k].visible = defaultColumnSettings[k].visible;
                    });
                    APP.filterTypes = parsed.filterTypes || APP.filterTypes;
                    APP.filterSources = parsed.filterSources || APP.filterSources;
                    APP.sortCriteria = parsed.sortCriteria || APP.sortCriteria;
                    APP.sortOrders = Object.assign(APP.sortOrders, parsed.sortOrders || {});
                    APP.activeFilterFields = parsed.activeFilterFields || APP.activeFilterFields;
                    APP.filterDifficulties = parsed.filterDifficulties || APP.filterDifficulties;
                    APP.filterQuizResults = parsed.filterQuizResults || APP.filterQuizResults;
                    APP.filterFrequentMin = parsed.filterFrequentMin || APP.filterFrequentMin;
                    APP._customBg = parsed.customBg || parsed._customBg || APP._customBg;
                    applyBgPalette();
                    applyTheme(APP.theme || 'serika-dark', false);
                } catch (e) { console.error(e); }
            }
        }

        function saveToStorage(options = {}) {
            localStorage.setItem('dictcab_app', JSON.stringify({
                words: APP.words,
                settings: APP.settings,
                images: APP.images,
                metadata: APP.metadata,
                quizHistory: APP.quizHistory,
                darkMode: APP.darkMode,
                accentColor: APP.accentColor,
                accentLight: APP.accentLight,
                bgPalette: APP.bgPalette,
                theme: APP.theme,
                isOnlineMode: APP.isOnlineMode,
                isLoggedIn: APP.rememberLogin ? APP.isLoggedIn : false,
                rememberLogin: APP.rememberLogin,
                lastSyncTime: APP.lastSyncTime,
                currentColorIndex: APP.currentColorIndex,
                columnSettings: APP.columnSettings,
                filterTypes: APP.filterTypes,
                filterSources: APP.filterSources,
                sortCriteria: APP.sortCriteria,
                sortOrders: APP.sortOrders,
                activeFilterFields: APP.activeFilterFields,
                filterDifficulties: APP.filterDifficulties,
                filterQuizResults: APP.filterQuizResults,
                filterFrequentMin: APP.filterFrequentMin,
                customBg: APP._customBg || '',
                customThemes: APP.customThemes || [null, null, null],
                customThemeActive: APP.customThemeActive || null,
            }));

            if (options.scheduleSync === false) return;

            if (APP.settings.gasUrl && APP.isOnlineMode && APP.isLoggedIn && !APP._suspendSync) {
                clearTimeout(window._autoSyncTimer);
                window._autoSyncTimer = setTimeout(() => {
                    autoSyncToServer().catch(() => {});
                }, 600);
            }
        }

        function applyAccentColor() {
            document.documentElement.style.setProperty('--accent', APP.accentColor);
            document.documentElement.style.setProperty('--accent-light', APP.accentLight);
        }

        function applyTheme(name, persist = true) {
            let t = THEMES[name];
            if (!t && /^custom-(\d+)$/.test(String(name || ''))) {
                const idx = Number(String(name).match(/custom-(\d+)/)[1]);
                const c = (APP.customThemes || [])[idx];
                if (c) t = { bg: c.bg, main: c.main, sub: c.sub, palette: [c.bg, c.main, c.sub] };
            }
            if (!t && name === 'custom-active' && APP.customThemeActive) {
                const c = APP.customThemeActive;
                t = { bg: c.bg, main: c.main, sub: c.sub, palette: [c.bg, c.main, c.sub] };
            }
            if (!t) return;
            APP.theme = name;
            APP.accentColor = t.main;
            APP.accentLight = t.sub;
            APP.darkMode = isDarkBg(t.bg);
            const root = document.documentElement.style;
            root.setProperty('--theme-bg', t.bg);
            root.setProperty('--theme-main', t.main);
            root.setProperty('--theme-sub', t.sub);

            const dark = APP.darkMode;
            const k = t.tokens || {
                p: t.main,
                pC: mixHex(t.main, dark ? '#000000' : '#ffffff', dark ? 0.72 : 0.86),
                s: '#FFB35C',
                t: '#17BFA0',
                e: '#FF5C77',
                sf: mixHex(t.bg, '#ffffff', dark ? 0.05 : 0.80),
                sf1: mixHex(t.bg, '#ffffff', dark ? 0.08 : 0.60),
                sf2: mixHex(t.bg, '#ffffff', dark ? 0.12 : 0.35),
                sf3: mixHex(t.bg, '#ffffff', dark ? 0.17 : 0.15),
                onSf: (isDarkBg(t.bg) ? '#F7F4FF' : '#1C1B22'),
                onSfV: mixHex((isDarkBg(t.bg) ? '#F7F4FF' : '#1C1B22'), t.bg, 0.38),
                outline: mixHex(t.bg, (isDarkBg(t.bg) ? '#F7F4FF' : '#1C1B22'), 0.22),
            };
            root.setProperty('--p', k.p);
            root.setProperty('--p-c', k.pC);
            root.setProperty('--s', k.s);
            root.setProperty('--t', k.t);
            root.setProperty('--e', k.e);
            root.setProperty('--sf', k.sf);
            root.setProperty('--sf-1', k.sf1);
            root.setProperty('--sf-2', k.sf2);
            root.setProperty('--sf-3', k.sf3);
            root.setProperty('--on-sf', k.onSf);
            root.setProperty('--on-sf-v', k.onSfV);
            root.setProperty('--outline', k.outline);
            applyAccentColor();
            applyDarkMode();
            if (persist) saveToStorage();
        }

        function applyBgPalette() {
            const overlay = document.getElementById('bg-gradient-overlay');
            const presets = {
                purple: 'from-purple-300 via-indigo-200 to-pink-300 dark:from-indigo-950 dark:via-purple-950 dark:to-slate-950',
                ocean: 'from-blue-300 via-cyan-200 to-emerald-300 dark:from-blue-950 dark:via-cyan-950 dark:to-slate-950',
                sunset: 'from-orange-300 via-rose-200 to-amber-300 dark:from-orange-950 dark:via-rose-950 dark:to-slate-950',
                emerald: 'from-emerald-300 via-teal-200 to-green-300 dark:from-emerald-950 dark:via-teal-950 dark:to-slate-950',
                monochrome: 'from-slate-300 via-gray-200 to-slate-400 dark:from-slate-950 dark:via-gray-950 dark:to-slate-950',
            };
            overlay.className =
                'fixed inset-0 pointer-events-none -z-10 transition-all duration-500 opacity-35 dark:opacity-20 bg-gradient-to-tr ' +
                (presets[APP.bgPalette] || (APP.bgPalette === 'custom' ? '' : presets['purple']));
            if (APP.bgPalette === 'custom' && APP._customBg) {
                overlay.style.background = `linear-gradient(to top right, ${APP._customBg}88, ${APP._customBg}44)`;
            } else {
                overlay.style.background = '';
            }
        }

        function changeBgPalette(palette) { APP.bgPalette = palette;
            applyBgPalette();
            saveToStorage(); }

        function changeAccentColor(color) { APP.accentColor = color;
            APP.accentLight = color;
            applyAccentColor();
            saveToStorage(); }

        function pickCustomBgColor() {
            const picker = document.getElementById('hidden-color-picker');
            picker.oninput = function() { document.getElementById('bg-gradient-overlay').style.background =
                    `linear-gradient(to top right, ${this.value}88, ${this.value}44)`; };
            picker.onchange = function() { APP.bgPalette = 'custom';
                APP._customBg = this.value;
                saveToStorage(); };
            picker.click();
        }

        function pickCustomAccentColor() {
            const picker = document.getElementById('hidden-color-picker');
            picker.oninput = function() { changeAccentColor(this.value); };
            picker.click();
        }

        function applyDarkMode() {
            if (APP.darkMode) { document.documentElement.classList.add('dark');
                document.getElementById('theme-sun-icon').classList.remove('hidden');
                document.getElementById('theme-moon-icon').classList.add('hidden'); } else { document.documentElement
                    .classList.remove('dark');
                document.getElementById('theme-sun-icon').classList.add('hidden');
                document.getElementById('theme-moon-icon').classList.remove('hidden'); }
        }

        function toggleDarkMode() { APP.darkMode = !APP.darkMode;
            applyDarkMode();
            saveToStorage(); }

        function showTopLoader() { const el = document.getElementById('top-loader'); if (el) el.classList.remove('hidden'); }
        function hideTopLoader() { const el = document.getElementById('top-loader'); if (el) el.classList.add('hidden'); }

        function generateId() { return 'wd_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6); }

        function getTodayDate() { const d = new Date(); return d.getFullYear() + '/' + String(d.getMonth() + 1).padStart(2,
                '0') + '/' + String(d.getDate()).padStart(2, '0'); }

        function autoDetectPOS(word) { const w = String(word || '').trim().toLowerCase(); if (!w) return 'Noun'; if (/^(be|being|been|is|am|are|was|were|have|has|had|do|does|did|shall|will|should|would|may|might|must|can|could|go|come|make|take|get|give|put|run|walk|say|tell|speak|talk|see|look|hear|listen|know|think|feel|want|need|like|love|hate|eat|drink|sleep|read|write|sing|dance|play|work|study|learn|teach|buy|sell|open|close|start|stop|begin|end|live|die|kill|help|call|send|bring|find|lose|win|become|begin|bring|build|buy|catch|choose|come|do|draw|drink|drive|eat|fall|feel|find|fly|forget|get|give|go|grow|have|hear|hold|keep|know|learn|leave|let|lose|make|mean|meet|pay|put|read|run|say|see|seem|send|set|show|sing|sit|sleep|speak|spend|stand|take|teach|tell|think|throw|understand|wake|wear|win|write)$/.test(w)) return 'Verb'; if (/^(beautiful|ugly|big|small|tall|short|long|high|low|fast|slow|hot|cold|warm|cool|good|bad|great|nice|kind|mean|happy|sad|angry|calm|brave|smart|clever|wise|stupid|rich|poor|young|old|new|fresh|clean|dirty|easy|hard|simple|complex|strong|weak|bright|dark|light|heavy|soft|quiet|loud|sweet|sour|bitter|important|possible|different|same|able|available|certain|clear|common|full|sure|true|false|real|right|wrong)$/.test(w)) return 'Adjective'; if (/ly$/.test(w) && !/(family|holy|jelly)$/.test(w)) return 'Adverb'; if (/(ate|ise|ize|ify)$/.test(w)) return 'Verb'; if (/(tion|sion|ment|ness|ity|ship|hood|ance|ence)$/.test(w)) return 'Noun'; if (/(able|ible|ful|less|ous|ive|ic|al|ary|ory)$/.test(w) && !/(ly)$/.test(w)) return 'Adjective'; return 'Noun'; }

        const CEFR_WORDS = {
            A1: new Set(('a an the and or but if so to of in on at for with from by as is am are was were be been being have has had do does did can could will would shall should may might must this that these those i you he she it we they me my your his her its our their not no yes very too also just only here there now then today tomorrow yesterday one two three four five six seven eight nine ten red blue green black white big small good bad new old hot cold warm cool fast slow happy sad angry hungry thirsty tired easy hard long short high low young rich poor clean dirty open close start stop go come get make take give see look know think want need like love help work play read write speak listen walk run sit stand buy sell pay sleep live die eat drink cat dog house car book water food time day night man woman boy girl child friend family school teacher student phone name number color word music movie game').split(/\s+/)),
            A2: new Set(('beautiful ugly important interesting different difficult simple computer because before after between around through during without against already always never sometimes usually often quickly slowly carefully together another something anything nothing everyone someone anyone people world country city morning evening weekend holiday weather breakfast lunch dinner picture story question answer problem idea reason change choose decide explain remember forget understand believe happen become begin finish continue practice exercise example sentence language english thai travel journey airport station hospital doctor nurse police officer market shop clothes shoes money price expensive cheap delicious healthy dangerous safe quiet noisy busy free full empty strong weak kind polite friendly famous popular modern traditional culture history science nature environment animal plant flower tree mountain river sea beach forest island sunny rainy cloudy windy snowy watch carry bring find lose win send build break fix drive fly swim jump climb dance sing laugh cry smile hope plan try use turn call ask tell say talk mean show feel touch hear smell taste').split(/\s+/)),
            B1: new Set(('achieve advantage advice afford allow appear apply argue arrange arrive attend avoid balance behave benefit borrow breathe celebrate challenge information compare complete concern consider contain control create damage describe develop discuss encourage energy enough enter event expect experience express familiar figure final follow force guess imagine improve include increase influence instead invite involve judge manage mention method notice offer order organize particular perform perhaps position prefer prepare prevent produce provide purpose receive reduce refuse relationship remain remind repeat replace require respond result return review serious service similar situation special spread succeed suggest support suppose surprise survive technology temperature though thought through trouble trust usual value various wonder').split(/\s+/)),
            B2: new Set(('abandon absolute abstract academic accept access accident accompany accomplish accurate accuse acknowledge acquire adapt adequate adjust admire adopt advance affect agency agenda aggressive alternative amount analyze ancient announce annual anticipate anxiety apparent appeal appearance approach appropriate approve arbitrary architecture argument arise artificial aspect assemble assert assess assign assist assume assure attach attitude attribute audience authority available average avoid awareness').split(/\s+/)),
            C1: new Set(('ambiguous arbitrary coherent comprehensive conceive concise constitute contemporary controversial conventional crucial cumulative deteriorate deviate diminish discrete dispute diverse dominate elaborate eliminate emerge empirical enhance enormous ensure equivalent establish evaluate evident exaggerate exceed exclude explicit exploit exquisite facilitate feasible fluctuate formulate fundamental generate hypothesis illustrate implement imply impose incentive incorporate indicate inevitable infer inherent initiate innovate integrate interpret intervene intrinsic justify legitimate maintain manipulate maximize meticulous minimize modify negotiate notion objective obstacle obtain obvious occupy occur offset perceive persist phenomenon potential precede precise predict preliminary presume prevail profound prohibit promote proportion pursue radical reinforce reject relevant reluctant rely render resemble resilient restore restrict retain reveal revenue significant simulate sole subordinate subsequent substitute sufficient sustain terminate transform transmit ultimate undergo unify utilize valid vary verify viable').split(/\s+/))
        };

        function countSyllables(word) {
            const w = String(word || '').toLowerCase().replace(/[^a-z]/g, '');
            if (!w) return 1;
            const groups = w.match(/[aeiouy]+/g) || [];
            let n = groups.length;
            if (w.endsWith('e') && !w.endsWith('le') && n > 1) n--;
            return Math.max(1, n);
        }

        function autoDetectCEFR(word) {
            const w = String(word || '').trim().toLowerCase().replace(/[^a-z-]/g, '');
            if (!w) return 'A1';
            if (CEFR_WORDS.A1.has(w)) return 'A1';
            if (CEFR_WORDS.A2.has(w)) return 'A2';
            if (CEFR_WORDS.B1.has(w)) return 'B1';
            if (CEFR_WORDS.B2.has(w)) return 'B2';
            if (CEFR_WORDS.C1.has(w)) return 'C1';

            const len = w.replace(/-/g, '').length;
            const syllables = countSyllables(w);
            let level = 1; // start at A2 for unknown words

            if (len <= 3) level = 0;
            else if (len <= 5) level = 1;
            else if (len <= 7) level = 2;
            else if (len <= 10) level = 3;
            else if (len <= 13) level = 4;
            else level = 5;

            // Many syllables usually mean a more advanced word.
            if (syllables >= 3) level = Math.max(level, 3);
            if (syllables >= 4) level = Math.max(level, 4);

            // Common suffixes that mark abstract / academic vocabulary.
            if (/(tion|sion|ment|ness|ity|ence|ance|ism|ist|ize|ise|ous|ive|able|ible|ical|ology|ography)$/.test(w)) {
                level = Math.max(level, 3);
            }
            if (/(ology|ography|aceous|esque|itude|aneous|iferous|itious)$/.test(w) && len >= 10) {
                level = Math.max(level, 4);
            }
            // Simple inflections of short words are usually easier, not harder.
            if (/(ly|er|est|ing|ed|s)$/.test(w) && len <= 7) level = Math.min(level, 2);
            // Unusual letter clusters are a mild difficulty signal.
            if (/(ph|rh|ough|augh|eigh|gn|mn|ps|pn)/.test(w) && len >= 7) level = Math.max(level, 3);
            if (len >= 16) level = 5;

            return ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'][Math.max(0, Math.min(5, level))];
        }

        function getNextColor() { const c = APP.colorPalette[APP.currentColorIndex % APP.colorPalette.length];
            APP.currentColorIndex++; return c; }

        // Translation: use Google Translate only (Gemini/Groq removed)
        async function translateWithGoogle(word) {
            try {
                const resp = await fetch(
                    `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=th&dt=t&q=${encodeURIComponent(word)}`
                    );
                const data = await resp.json();
                if (data && data[0] && data[0][0] && data[0][0][0]) return { thai: data[0][0][0], pos: (await fetchPOS(word, autoDetectPOS(word))) || autoDetectPOS(word) };
            } catch (e) { console.warn('Google translate failed', e); }
            return { thai: word, pos: (await fetchPOS(word, autoDetectPOS(word))) || autoDetectPOS(word) };
        }

        async function translateWithTyphoon(word) {
            const apiKey = APP.settings.typhoonApiKey || '';
            if (!apiKey) return null;
            try {
                const resp = await fetch('https://api.opentyphoon.ai/v1/chat/completions', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': 'Bearer ' + apiKey
                    },
                    body: JSON.stringify({
                        model: 'typhoon-v2.1-12b-instruct',
                        temperature: 0.2,
                        max_tokens: 220,
                        messages: [
                            { role: 'system', content: 'You help Thai learners keep an English vocabulary notebook. Reply only as compact JSON.' },
                            { role: 'user', content: `Translate this English vocabulary item to Thai and classify part of speech. Return JSON with keys thai, pos, explanation, example. Word: "${word}"` }
                        ]
                    })
                });
                if (!resp.ok) throw new Error('Typhoon request failed');
                const data = await resp.json();
                const text = data?.choices?.[0]?.message?.content || '';
                const jsonText = text.match(/\{[\s\S]*\}/)?.[0] || text;
                const parsed = JSON.parse(jsonText);
                return {
                    thai: parsed.thai || word,
                    pos: ['Noun', 'Verb', 'Adjective', 'Adverb', 'Other'].includes(parsed.pos) ? parsed.pos : autoDetectPOS(word),
                    explanation: parsed.explanation || '',
                    example: parsed.example || ''
                };
            } catch (e) {
                console.warn('Typhoon translate failed, falling back to Google Translate', e);
                return null;
            }
        }

        async function getTranslation(word) {
            if (APP.settings.aiProvider === 'typhoon' && APP.settings.typhoonApiKey) {
                const typhoon = await translateWithTyphoon(word);
                if (typhoon) return typhoon;
            }
            const res = await translateWithGoogle(word);
            return res || { thai: word, pos: autoDetectPOS(word), explanation: '', example: '' };
        }

        function speakWord() {
            const word = document.getElementById('card-front-english')?.textContent || '';
            if (word && window.speechSynthesis) {
                speechSynthesis.cancel();
                const utterance = new SpeechSynthesisUtterance(word);
                utterance.lang = 'en-US';
                speechSynthesis.speak(utterance);
            }
        }

        const PRONUNCIATION_CACHE_KEY = 'dictcab_pronunciation_v2';
        function readPronunciationCache(word) {
            try {
                const all = JSON.parse(localStorage.getItem(PRONUNCIATION_CACHE_KEY) || '{}');
                const key = String(word || '').trim().toLowerCase();
                if (Object.prototype.hasOwnProperty.call(all, key)) return all[key];
            } catch (_) {}
            return null;
        }
        function writePronunciationCache(word, value) {
            try {
                const all = JSON.parse(localStorage.getItem(PRONUNCIATION_CACHE_KEY) || '{}');
                all[String(word || '').trim().toLowerCase()] = value || '';
                const keys = Object.keys(all);
                if (keys.length > 800) keys.slice(0, keys.length - 800).forEach(k => delete all[k]);
                localStorage.setItem(PRONUNCIATION_CACHE_KEY, JSON.stringify(all));
            } catch (_) {}
        }
        async function fetchPronunciation(word) {
            const key = String(word || '').trim();
            if (!key) return '';
            const cached = readPronunciationCache(key);
            if (cached !== null) return cached;
            try {
                let resp = await fetch('https://api.dictionaryapi.dev/api/v2/entries/en/' + encodeURIComponent(key.toLowerCase()));
                if (!resp.ok && key.includes(' ')) {
                    const first = key.split(/\s+/)[0];
                    if (first && first !== key) resp = await fetch('https://api.dictionaryapi.dev/api/v2/entries/en/' + encodeURIComponent(first.toLowerCase()));
                }
                if (!resp.ok) { writePronunciationCache(key, ''); return ''; }
                const data = await resp.json();
                let pron = '';
                if (Array.isArray(data)) {
                    for (const entry of data) {
                        if (Array.isArray(entry && entry.phonetics)) {
                            for (const p of entry.phonetics) {
                                if (p && p.text) { pron = p.text; break; }
                            }
                        }
                        if (!pron && entry && entry.phonetic) pron = entry.phonetic;
                        if (pron) break;
                    }
                }
                writePronunciationCache(key, pron);
                return pron;
            } catch (_) {
                writePronunciationCache(key, '');
                return '';
            }
        }

        const POS_CACHE_KEY = 'dictcab_pos_v2';
        function readPOSCache(word) {
            try {
                const all = JSON.parse(localStorage.getItem(POS_CACHE_KEY) || '{}');
                const key = String(word || '').trim().toLowerCase();
                if (Object.prototype.hasOwnProperty.call(all, key)) return all[key];
            } catch (_) {}
            return null;
        }
        function writePOSCache(word, value) {
            try {
                const all = JSON.parse(localStorage.getItem(POS_CACHE_KEY) || '{}');
                all[String(word || '').trim().toLowerCase()] = value || '';
                const keys = Object.keys(all);
                if (keys.length > 800) keys.slice(0, keys.length - 800).forEach(k => delete all[k]);
                localStorage.setItem(POS_CACHE_KEY, JSON.stringify(all));
            } catch (_) {}
        }
        async function fetchPOS(word, hint = '') {
            const key = String(word || '').trim();
            if (!key) return '';
            const cached = readPOSCache(key);
            if (cached !== null) return cached;
            // Prefer Datamuse (Google Books Ngrams frequency) for primary part of speech.
            try {
                const resp = await fetch('https://api.datamuse.com/words?sp=' + encodeURIComponent(key.toLowerCase()) + '&md=pf&max=1');
                if (resp.ok) {
                    const data = await resp.json();
                    if (Array.isArray(data) && data.length) {
                        const tags = Array.isArray(data[0].tags) ? data[0].tags : [];
                        let pos = '';
                        for (const tag of tags) {
                            if (tag === 'v') { pos = 'Verb'; break; }
                            if (tag === 'n') { pos = 'Noun'; break; }
                            if (tag === 'adj') { pos = 'Adjective'; break; }
                            if (tag === 'adv') { pos = 'Adverb'; break; }
                        }
                        if (pos) {
                            // Respect a strong heuristic hint when Datamuse is ambiguous.
                            if (hint && hint !== 'Noun' && tags.includes(hint === 'Verb' ? 'v' : hint === 'Adjective' ? 'adj' : hint === 'Adverb' ? 'adv' : 'n')) pos = hint;
                            writePOSCache(key, pos);
                            return pos;
                        }
                    }
                }
            } catch (_) {}
            // Fallback to dictionary API.
            try {
                let resp = await fetch('https://api.dictionaryapi.dev/api/v2/entries/en/' + encodeURIComponent(key.toLowerCase()));
                if (!resp.ok && key.includes(' ')) {
                    const first = key.split(/\s+/)[0];
                    if (first && first !== key) resp = await fetch('https://api.dictionaryapi.dev/api/v2/entries/en/' + encodeURIComponent(first.toLowerCase()));
                }
                if (!resp.ok) { writePOSCache(key, ''); return ''; }
                const data = await resp.json();
                const found = new Set();
                if (Array.isArray(data)) {
                    for (const entry of data) {
                        if (Array.isArray(entry && entry.meanings)) {
                            for (const m of entry.meanings) {
                                const p = String(m && m.partOfSpeech || '').toLowerCase();
                                if (p === 'noun') found.add('Noun');
                                else if (p === 'verb') found.add('Verb');
                                else if (p === 'adjective') found.add('Adjective');
                                else if (p === 'adverb') found.add('Adverb');
                            }
                        }
                    }
                }
                let pos = '';
                if (hint && found.has(hint)) pos = hint;
                else if (found.size === 1) pos = [...found][0];
                else if (found.size) pos = [...found][0];
                if (!pos) pos = hint || 'Noun';
                writePOSCache(key, pos);
                return pos;
            } catch (_) {
                const fallback = hint || 'Noun';
                writePOSCache(key, fallback);
                return fallback;
            }
        }

        function speakTableWord(word) {
            if (word && window.speechSynthesis) {
                speechSynthesis.cancel();
                const utterance = new SpeechSynthesisUtterance(word);
                utterance.lang = 'en-US';
                speechSynthesis.speak(utterance);
            }
        }

        function expandSearch(input) {
            if (window.innerWidth <= 640) {
                input.classList.toggle('search-expanded');
                if (input.classList.contains('search-expanded')) input.focus();
            }
        }

        // [Edit item 6] Update usage status according to Online Mode
        function updateStatusLabel() {
            const label = document.getElementById('status-label');
            if (!label) return;
            if (APP.isOnlineMode && APP.settings.gasUrl) {
                label.textContent = 'Online Mode';
                label.className = 'text-emerald-600 dark:text-emerald-400 font-semibold';
            } else if (APP.settings.gasUrl) {
                label.textContent = 'Online Mode (Waiting to connect)';
                label.className = 'text-amber-600 dark:text-amber-400 font-semibold';
            } else {
                label.textContent = 'Guest Mode';
                label.className = 'text-slate-700 dark:text-slate-200';
            }
        }

        function ensureExtendedWordFields() {
            if (document.getElementById('form-context')) return;
            const sourceName = document.getElementById('form-sourcename');
            const anchor = sourceName?.closest('.grid');
            if (!anchor) return;
            anchor.insertAdjacentHTML('afterend', `
                <div class="space-y-3" id="extended-word-fields">
                    <div>
                        <label class="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">Sentence found in real usage</label>
                        <textarea id="form-context" rows="2" placeholder="e.g. Sentence from movie Song or book" class="w-full px-3 py-2 bg-white/70 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 rounded-xl text-xs outline-none text-slate-800 dark:text-slate-100"></textarea>
                    </div>
                    <div>
                        <label class="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">Scene note / Context</label>
                        <input type="text" id="form-scenenote" placeholder="e.g. EP2 min 14:20" class="w-full px-3 py-2 bg-white/70 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 rounded-xl text-xs outline-none text-slate-800 dark:text-slate-100">
                    </div>
                </div>
            `);
        }

        function setExtendedWordFields(w = {}) {
            ensureExtendedWordFields();
            const context = document.getElementById('form-context');
            const scene = document.getElementById('form-scenenote');
            if (context) context.value = w.ContextSentence || '';
            if (scene) scene.value = w.SceneNote || '';
        }

        function scheduleReviewForWord(w, correct) {
            if (!w) return;
            const current = Number(w.MasteryLevel || 0);
            w.MasteryLevel = correct ? Math.min(current + 1, 5) : Math.max(current - 1, 0);
            w.Status = w.MasteryLevel >= 4 ? 'mastered' : 'active';
            const days = correct ? [1, 2, 4, 7, 14, 30][w.MasteryLevel] || 30 : 1;
            const due = new Date();
            due.setDate(due.getDate() + days);
            w.ReviewDueDate = due.getFullYear() + '/' + String(due.getMonth() + 1).padStart(2, '0') + '/' + String(due.getDate()).padStart(2, '0');
        }

        function switchAuthTab(tab) {
            document.querySelectorAll('[id^="auth-panel-"]').forEach(p => p.classList.add('hidden'));
            document.querySelectorAll('[id^="tab-btn-"]').forEach(b => { b.classList.remove('bg-white',
                    'dark:bg-slate-700', 'shadow-sm', 'text-purple-600', 'dark:text-purple-300');
                b.classList.add('text-slate-500', 'dark:text-slate-400'); });
            const panel = document.getElementById('auth-panel-' + tab);
            const btn = document.getElementById('tab-btn-' + tab);
            if (panel) panel.classList.remove('hidden');
            if (btn) { btn.classList.add('bg-white', 'dark:bg-slate-700', 'shadow-sm', 'text-purple-600',
                'dark:text-purple-300');
                btn.classList.remove('text-slate-500', 'dark:text-slate-400'); }
            initLucide();
        }

        function showInstructionModal() { document.getElementById('help-instruction-modal').classList.remove('hidden');
            initLucide(); }

        function closeInstructionModal() { document.getElementById('help-instruction-modal').classList.add('hidden'); }

        function showAdvancedFilter() {
            const panel = document.getElementById('advanced-filter-panel');
            if (!panel) { showNotice('Advanced filters coming soon', 'info'); return; }
            panel.classList.toggle('hidden');
            renderFilterFieldList();
        }

        function copyGasCode() {
            const ta = document.getElementById('gas-code-block');
            navigator.clipboard.writeText(ta.value).then(() => showNotice('✅ Code copied!', 'success'));
        }
        document.addEventListener('DOMContentLoaded', function() {
            const btn = document.getElementById('copy-gas-code-btn');
            if (btn) btn.addEventListener('click', copyGasCode);
        });

        // Toggle Filter&Sort panel
        function closeAllPopovers() {
            ['filter-popover', 'sort-popover', 'column-editor-panel'].forEach(id => {
                const el = document.getElementById(id);
                if (el) {
                    el.classList.add('hidden');
                    el.style.left = '';
                    el.style.top = '';
                }
            });
            document.removeEventListener('click', onDocumentClickForPopovers);
        }

        function positionPopover(pop, button) {
            if (!pop || !button) return;
            const rect = button.getBoundingClientRect();
            const width = Math.min(360, window.innerWidth - 24);
            const left = Math.min(Math.max(12, rect.right - width), window.innerWidth - width - 12);
            const top = Math.min(rect.bottom + 10, window.innerHeight - 120);
            pop.style.width = width + 'px';
            pop.style.left = left + 'px';
            pop.style.top = top + 'px';
        }

        function toggleFilterPopover(e) {
            e.stopPropagation();
            const pop = document.getElementById('filter-popover');
            const wasOpen = pop && !pop.classList.contains('hidden');
            closeAllPopovers();
            if (wasOpen) return;
            const isOpen = pop.classList.toggle('hidden') === false;
            if (isOpen) {
                positionPopover(pop, document.getElementById('filter-btn'));
                renderFilterFieldList();
                document.addEventListener('click', onDocumentClickForPopovers);
            } else {
                document.removeEventListener('click', onDocumentClickForPopovers);
            }
        }

        function toggleSortPopover(e) {
            e.stopPropagation();
            const pop = document.getElementById('sort-popover');
            const wasOpen = pop && !pop.classList.contains('hidden');
            closeAllPopovers();
            if (wasOpen) return;
            const isOpen = pop.classList.toggle('hidden') === false;
            if (isOpen) {
                positionPopover(pop, document.getElementById('sort-btn'));
                populateSortList();
                document.addEventListener('click', onDocumentClickForPopovers);
            } else {
                document.removeEventListener('click', onDocumentClickForPopovers);
            }
        }

        function onDocumentClickForPopovers(e) {
            if (!e.target.closest('#filter-popover') && !e.target.closest('#filter-btn') && !e.target.closest('#sort-popover') && !e.target.closest('#sort-btn') && !e.target.closest('#column-editor-panel') && !e.target.closest('#toggle-column-editor-btn')) {
                closeAllPopovers();
            }
        }

        function updateFilterType(type, checked) {
            if (checked) {
                if (!APP.filterTypes.includes(type)) APP.filterTypes.push(type);
            } else {
                APP.filterTypes = APP.filterTypes.filter(t => t !== type);
            }
            applyFilters();
        }

        function updateFilterSource(src, checked) {
            if (checked) {
                if (!APP.filterSources.includes(src)) APP.filterSources.push(src);
            } else {
                APP.filterSources = APP.filterSources.filter(s => s !== src);
            }
            applyFilters();
        }
        function updateFilterDifficulty(level, checked) {
            if (checked) {
                if (!APP.filterDifficulties.includes(level)) APP.filterDifficulties.push(level);
            } else {
                APP.filterDifficulties = APP.filterDifficulties.filter(l => l !== level);
            }
            applyFilters();
        }
        function updateFilterQuizResult(result, checked) {
            if (checked) {
                if (!APP.filterQuizResults.includes(result)) APP.filterQuizResults.push(result);
            } else {
                APP.filterQuizResults = APP.filterQuizResults.filter(r => r !== result);
            }
            applyFilters();
        }
        function updateFilterFrequentMin(value) {
            APP.filterFrequentMin = value;
            applyFilters();
        }

        function renderFilterFieldList() {
            const container = document.getElementById('filter-field-list');
            if (!container) return;
            const query = (document.getElementById('filter-search-text')?.value || '').toLowerCase();
            const items = APP.filterFields.filter(f => f.label.toLowerCase().includes(query));
            container.innerHTML = items.length ? items.map(f => `
                <label class="filter-pill">
                    <input type="checkbox" onchange="toggleFilterField('${f.key}', this.checked)" ${APP.activeFilterFields.includes(f.key) ? 'checked' : ''}>
                    ${f.label}
                </label>
            `).join('') : '<div class="text-xs text-slate-500 dark:text-slate-400">Field not found</div>';
        }

        function toggleFilterField(key, checked) {
            if (checked) {
                if (!APP.activeFilterFields.includes(key)) APP.activeFilterFields.push(key);
            } else {
                APP.activeFilterFields = APP.activeFilterFields.filter(k => k !== key);
            }
            applyFilters();
        }

        function populateSortList() {
            const ul = document.getElementById('sort-priority-list');
            const addArea = document.getElementById('sort-add-buttons');
            if (!ul) return;
            const selectedHtml = APP.sortCriteria.length ? APP.sortCriteria.map(k => {
                const f = APP.sortFields.find(x => x.key === k) || APP.sortFields[0];
                const order = APP.sortOrders[k] || 'asc';
                return `<li class="filter-sort-item" draggable="true" ondragstart="dragStart(event)"><span class="flex items-center gap-2"><span class="drag-handle" aria-hidden>≡</span><strong>${f.label}</strong></span><div class="flex items-center gap-2"><button type="button" onclick="toggleSortOrder('${k}')" class="text-[10px] px-2 py-1 bg-slate-100 dark:bg-slate-800 rounded-xl">${order === 'asc' ? '↑' : '↓'}</button><button type="button" onclick="removeSortField('${k}')" class="text-xs text-rose-500">Delete</button></div></li>`;
            }).join('') : '<li class="filter-sort-item"><span class="text-xs text-slate-500">No sort fields selected</span></li>';
            ul.innerHTML = selectedHtml;
            if (addArea) {
                addArea.innerHTML = APP.sortFields.filter(f => !APP.sortCriteria.includes(f.key)).map(f => `
                    <button type="button" onclick="addSortField('${f.key}')" class="w-full py-2 px-3 rounded-xl bg-white/10 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-100 text-xs">${f.label}</button>
                `).join('');
            }
        }

        function toggleSortOrder(k) {
            APP.sortOrders[k] = APP.sortOrders[k] === 'asc' ? 'desc' : 'asc';
            populateSortList();
            refreshWordsTable();
        }

        function clearSortFields() { APP.sortCriteria = []; populateSortList(); refreshWordsTable(); }

        function addSortField(k) { if (!APP.sortCriteria.includes(k)) APP.sortCriteria.push(k); populateSortList(); refreshWordsTable(); }
        function removeSortField(k) { APP.sortCriteria = APP.sortCriteria.filter(x => x !== k); populateSortList(); refreshWordsTable(); }

        let _draggingKey = null;
        let _activeResizer = null;
        function dragStart(e) { _draggingKey = e.currentTarget.querySelector('strong')?.textContent || e.currentTarget.textContent.trim(); e.dataTransfer.setData('text/plain', _draggingKey); }

        function initColumnResizing() {
            document.addEventListener('mousedown', function (e) {
                const resizer = e.target.closest('.col-resizer');
                if (!resizer) return;
                const key = resizer.dataset.col;
                if (!key) return;
                e.preventDefault();
                const currentWidth = parseInt(APP.columnSettings[key]?.width || 0) || resizer.parentElement.parentElement.offsetWidth;
                _activeResizer = { key, startX: e.clientX, startWidth: currentWidth };
            });
            document.addEventListener('mousemove', function (e) {
                if (!_activeResizer) return;
                const delta = e.clientX - _activeResizer.startX;
                resizeColumn(_activeResizer.key, Math.max(30, _activeResizer.startWidth + delta));
            });
            document.addEventListener('mouseup', function () {
                if (_activeResizer) {
                    _activeResizer = null;
                }
            });
        }

        function getFieldValue(w, key) {
            switch (key) {
                case 'English': return w.English || '';
                case 'Thai': return w.Thai || '';
                case 'Type': return w.Type || '';
                case 'Source': return w.Source || '';
                case 'Frequency': return normalizeFrequency(w.Frequency);
                case 'Difficulty': return w.Difficulty || w.difficulty || 'A1';
                case 'QuizResult': return getLatestQuizResult(w.English) || 'none';
                case 'Date': return w.Date || '';
                default: return '';
            }
        }

        function compareSortValues(a, b, key) {
            if (key === 'Frequency') {
                const na = Number(getFieldValue(a, key));
                const nb = Number(getFieldValue(b, key));
                if (na < nb) return -1;
                if (na > nb) return 1;
                return 0;
            }
            const va = getFieldValue(a, key).toString().toLowerCase();
            const vb = getFieldValue(b, key).toString().toLowerCase();
            if (va < vb) return -1;
            if (va > vb) return 1;
            return 0;
        }

        function toggleColumnEditor(e) {
            if (e) e.stopPropagation();
            const pop = document.getElementById('column-editor-panel');
            const btn = document.getElementById('toggle-column-editor-btn');
            const wasOpen = pop && !pop.classList.contains('hidden');
            closeAllPopovers();
            if (wasOpen) return;
            const isOpen = pop.classList.toggle('hidden') === false;
            APP.columnEditMode = false;
            if (isOpen) {
                positionPopover(pop, btn);
                populateColumnEditor();
                document.addEventListener('click', onDocumentClickForPopovers);
            } else {
                document.removeEventListener('click', onDocumentClickForPopovers);
            }
        }

        function populateColumnEditor() {
            const container = document.getElementById('column-editor-list');
            container.innerHTML = Object.entries(APP.columnSettings).map(([k, v]) => `
                <label class="filter-pill">
                    <input type="checkbox" ${v.visible ? 'checked' : ''} onchange="toggleColumnSetting('${k}', this.checked)"> ${v.label}
                </label>
            `).join('');
        }

        function toggleColumnSetting(k, vis) {
            APP.columnSettings[k].visible = vis;
            document.querySelectorAll('.' + k).forEach(el => el.classList.toggle('col-hidden', !vis));
            saveToStorage({ scheduleSync: false });
        }

        function resizeColumn(k, w) {
            const minWidth = COLUMN_MIN_WIDTHS[k] || 0;
            const nextWidth = Math.max(Math.round(w), minWidth);
            APP.columnSettings[k].width = nextWidth + 'px';
            // A manual drag wins over automatic content fitting for this column.
            APP.columnSettings[k].autoFit = false;
            const elements = document.querySelectorAll(`#words-datatable th.${k}, #words-datatable td.${k}`);
            elements.forEach(el => {
                el.style.width = nextWidth + 'px';
            });
            saveToStorage({ scheduleSync: false });
            syncHeaderLabels();
        }

        function syncHeaderLabels() {
            document.querySelectorAll('#words-datatable th .table-header-cell').forEach(cell => {
                const span = cell.querySelector(':scope > span');
                if (!span) return;
                cell.classList.remove('is-cut');
                // allow layout to settle before measuring
                void cell.offsetWidth;
                const cut = span.scrollWidth > span.clientWidth + 1;
                cell.classList.toggle('is-cut', cut);
            });
        }

                const COLUMN_MIN_WIDTHS = {
            'col-type': 64,
            'col-source': 64,
            'col-frequency': 56,
            'col-difficulty': 56,
            'col-quizresult': 56,
            'col-actions': 80
        };

        // Columns whose width should hug their chip / dropdown content instead of
        // the header label. Widths are measured from the rendered cells on every
        // table render unless the user has dragged the column wider.
        const CONTENT_FIT_COLUMNS = {
            'col-type': { options: ['Noun', 'Verb', 'Adjective', 'Adverb', 'Other'], min: 64, max: 168 },
            'col-source': { options: ['Movie', 'Song', 'Book', 'Game', 'General'], min: 64, max: 168 },
            'col-frequency': { min: 56, max: 140 },
            'col-difficulty': { min: 56, max: 100 },
            'col-quizresult': { min: 48, max: 100, fallback: 16 }
        };

        let _fitMeasureCtx = null;

        function measureLabelWidth(text, refEl) {
            if (!_fitMeasureCtx) _fitMeasureCtx = document.createElement('canvas').getContext('2d');
            const cs = getComputedStyle(refEl);
            _fitMeasureCtx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
            return _fitMeasureCtx.measureText(text).width;
        }

        function measureDropdownWidth(options) {
            const sel = document.createElement('select');
            sel.className = 'px-2 py-1 bg-white dark:bg-slate-900 border rounded-lg text-xs outline-none';
            sel.style.cssText = 'position:absolute;left:-9999px;top:0;width:auto;';
            sel.innerHTML = options.map(o => `<option>${o}</option>`).join('');
            document.body.appendChild(sel);
            const width = Math.ceil(sel.getBoundingClientRect().width);
            sel.remove();
            return width;
        }

        function fitContentColumns() {
            const table = document.getElementById('words-datatable');
            if (!table) return;
            const tbody = table.querySelector('tbody');
            if (!tbody) return;
            const sampleCell = tbody.querySelector('td');
            const cellCs = sampleCell ? getComputedStyle(sampleCell) : null;
            const cellPadding = cellCs
                ? parseFloat(cellCs.paddingLeft) + parseFloat(cellCs.paddingRight)
                : 32;

            Object.entries(CONTENT_FIT_COLUMNS).forEach(([k, rule]) => {
                const setting = APP.columnSettings[k];
                if (!setting || setting.visible === false || setting.autoFit === false) return;
                const cells = tbody.querySelectorAll(`td.${k}`);
                if (!cells.length) return;

                let contentWidth = 0;
                cells.forEach(td => {
                    const chip = td.querySelector('span');
                    if (!chip || !chip.textContent.trim()) return;
                    const cs = getComputedStyle(chip);
                    const chrome = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight)
                        + (parseFloat(cs.borderLeftWidth) || 0) + (parseFloat(cs.borderRightWidth) || 0);
                    contentWidth = Math.max(contentWidth, measureLabelWidth(chip.textContent.trim(), chip) + chrome);
                });
                if (!contentWidth) contentWidth = rule.fallback || 0;
                if (!contentWidth) return;

                if (rule.options) {
                    contentWidth = Math.max(contentWidth, measureDropdownWidth(rule.options));
                }

                const width = Math.min(rule.max, Math.max(rule.min, Math.ceil(contentWidth + cellPadding + 2)));
                setting.width = width + 'px';
                table.querySelectorAll(`th.${k}, td.${k}`).forEach(el => { el.style.width = width + 'px'; });
            });
        }

        const HEADER_COLUMN_ICONS = {
            'col-color': 'palette',
            'col-word': 'book-open',
            'col-thai': 'languages',
            'col-type': 'tags',
            'col-source': 'film',
            'col-frequency': 'bar-chart-3',
            'col-date': 'calendar-days',
            'col-example': 'quote',
            'col-difficulty': 'gauge',
            'col-quizresult': 'circle-check-big',
            'col-actions': 'settings-2'
        };

        function initHeaderColumnIcons() {
            Object.entries(HEADER_COLUMN_ICONS).forEach(([col, icon]) => {
                const th = document.querySelector(`th[data-col="${col}"]`);
                const cell = th && th.querySelector('.table-header-cell');
                if (!cell || cell.querySelector('.header-col-icon')) return;
                const span = cell.querySelector(':scope > span');
                if (!span) return;
                const iconEl = document.createElement('i');
                iconEl.setAttribute('data-lucide', icon);
                iconEl.className = 'header-col-icon';
                cell.insertBefore(iconEl, span);
            });
            initLucide();
        }

        function applyColumnSettings() {
            Object.entries(APP.columnSettings).forEach(([k, v]) => {
                document.querySelectorAll(`#words-datatable th.${k}, #words-datatable td.${k}, .${k}`).forEach(el => {
                    el.classList.toggle('col-hidden', !v.visible);
                    if (v.width && !String(v.width).includes('rem')) {
                        let px = parseFloat(v.width);
                        if (COLUMN_MIN_WIDTHS[k]) px = Math.max(px, COLUMN_MIN_WIDTHS[k]);
                        el.style.width = px + 'px';
                    }
                });
            });
        }

        function handleGuestLogin() { APP.settings.username = 'Guest';
            APP.settings.systemName = 'Dictcab';
            APP.isOnlineMode = false;
            APP.isLoggedIn = true;
            APP.settings.gasUrl = '';
            saveToStorage({ scheduleSync: false });
            updateStatusLabel();
            enterMainWorkspace(); }

        function handleCreateNewSystem() {
            APP.settings.username = document.getElementById('auth-new-username').value.trim() || 'User';
            APP.settings.gasUrl = document.getElementById('auth-new-gas-url').value.trim() || '';
            APP.words = [];
            APP.images = [];
            APP.metadata = [];
            APP.quizHistory = [];
            APP.isOnlineMode = !!APP.settings.gasUrl;
            APP.isLoggedIn = true;
            saveToStorage({ scheduleSync: false });
            if (APP.settings.gasUrl) autoSyncToServer();
            updateStatusLabel();
            enterMainWorkspace();
        }

        async function handleLoginSync() {
            const url = document.getElementById('auth-gas-url').value.trim();
            if (!url) { showNotice('Please enter URL', 'error'); return; }
            APP.settings.gasUrl = url;
            APP.isOnlineMode = true;
            APP.isLoggedIn = true;
            saveToStorage({ scheduleSync: false });
            updateStatusLabel();
            showNotice('Pulling data from Sheet...', 'info');
            await pullFromSheet({ silent: true });
            enterMainWorkspace();
            showNotice('Data loaded and ready', 'success');
        }

        function enterMainWorkspace() {
            const authScreen = document.getElementById('auth-screen');
            if (authScreen) authScreen.classList.add('hidden');
            document.getElementById('main-workspace').classList.remove('hidden');
            document.getElementById('display-sysname').textContent = APP.settings.systemName;
            const displayUserNav = document.getElementById('display-username');
            if (displayUserNav) displayUserNav.innerHTML = 'Pick Up Vocab,<wbr> Fast Track To LEVEL UP!';
            // Gemini API removed; using Google Translate only
            document.getElementById('settings-gas-url').value = APP.settings.gasUrl || '';
            document.getElementById('settings-username').value = APP.settings.username || '';
            const rememberCb = document.getElementById('settings-remember-login');
            if (rememberCb) rememberCb.checked = APP.rememberLogin !== false;
            const typhoonInput = document.getElementById('settings-typhoon-api-key');
            const providerSelect = document.getElementById('settings-ai-provider');
            if (typhoonInput) typhoonInput.value = APP.settings.typhoonApiKey || '';
            if (providerSelect) providerSelect.value = APP.settings.aiProvider || 'google';
            syncAiProviderUI();
            applyDarkMode();
            applyBgPalette();
            applyTheme(APP.theme || 'serika-dark', false);
            updateStatusLabel();
            switchModule('home');
            saveToStorage({ scheduleSync: false });
            initLucide();
        }

        function logout() { APP.isOnlineMode = false;
            APP.isLoggedIn = false;
            saveToStorage({ scheduleSync: false });
            document.getElementById('main-workspace').classList.add('hidden');
            const authScreen = document.getElementById('auth-screen');
            if (authScreen) authScreen.classList.remove('hidden');
            toggleSidebar(false);
            if (typeof switchAuthTab === 'function') switchAuthTab('returning'); }

        function saveUsername() { APP.settings.username = document.getElementById('settings-username').value.trim();
            saveToStorage(); }

        // Gemini API removed: no-op placeholder removed from UI

        function saveTyphoonSettings() {
            APP.settings.typhoonApiKey = document.getElementById('settings-typhoon-api-key')?.value.trim() || '';
            APP.settings.aiProvider = document.getElementById('settings-ai-provider')?.value || 'google';
            saveToStorage({ scheduleSync: false });
            syncAiProviderUI();
            showNotice('Save settings AI done', 'success');
        }

        function syncAiProviderUI() {
            const select = document.getElementById('settings-ai-provider');
            const wrap = document.getElementById('settings-ai-key-wrap');
            const input = document.getElementById('settings-typhoon-api-key');
            const hint = document.getElementById('settings-ai-hint');
            if (!select) return;
            const isTyphoon = (select.value || 'google') === 'typhoon';
            if (wrap) wrap.classList.toggle('hidden', !isTyphoon);   // Google Translate needs no key
            if (input) {
                input.disabled = false;
                input.placeholder = 'Typhoon API key (api.opentyphoon.ai)';
            }
            if (hint) hint.textContent = isTyphoon
                ? 'Typhoon AI writes 4 choices tuned to each word card. Falls back to Datamuse + Google Translate if the key or network fails.'
                : 'No key needed: Datamuse finds related words and Google Translate turns them into Thai choices.';
        }

        function saveGasUrl() {
            APP.settings.gasUrl = document.getElementById('settings-gas-url').value.trim();
            APP.isOnlineMode = !!APP.settings.gasUrl;
            APP.isLoggedIn = APP.isLoggedIn || !!APP.settings.gasUrl;
            saveToStorage({ scheduleSync: false });
            updateStatusLabel();
            if (APP.settings.gasUrl) {
                pullFromSheet({ silent: true }).then(() => showNotice('✅ Save URL and data pulled', 'success'));
            } else {
                APP.isOnlineMode = false;
                updateStatusLabel();
            }
        }

        function saveSettings() {
            APP.settings.username = document.getElementById('settings-username')?.value.trim() || APP.settings.username;
            APP.settings.gasUrl = document.getElementById('settings-gas-url')?.value.trim() || '';
            APP.settings.aiProvider = document.getElementById('settings-ai-provider')?.value || 'google';
            APP.settings.typhoonApiKey = document.getElementById('settings-typhoon-api-key')?.value.trim() || '';
            const cb = document.getElementById('settings-remember-login');
            if (cb) APP.rememberLogin = !!cb.checked;
            APP.isOnlineMode = !!APP.settings.gasUrl;
            APP.isLoggedIn = APP.isLoggedIn || !!APP.settings.gasUrl;
            saveToStorage();
            updateStatusLabel();
            if (APP.settings.gasUrl) pullFromSheet({ silent: true }).catch(() => {});
            syncAiProviderUI();
            showNotice('Settings saved', 'success');
        }

        function logoutAndClearDevice() {
            if (!confirm('Logout and clear usage data on this device?')) return;
            APP.words = [];
            APP.images = [];
            APP.metadata = [];
            APP.quizHistory = [];
            APP.isLoggedIn = false;
            APP.isOnlineMode = false;
            saveToStorage({ scheduleSync: false });
            document.getElementById('main-workspace').classList.add('hidden');
            const authScreen2 = document.getElementById('auth-screen');
            if (authScreen2) authScreen2.classList.remove('hidden');
            toggleSidebar(false);
            if (typeof switchAuthTab === 'function') switchAuthTab('returning');
            showNotice('Logged out and cleared usage data', 'success');
        }

        function toggleSidebar(open) {
            const overlay = document.getElementById('sidebar-overlay');
            const menu = document.getElementById('sidebar-menu');
            if (open) { overlay.classList.remove('hidden');
                menu.classList.remove('-translate-x-full');
                setTimeout(() => overlay.classList.remove('opacity-0'), 10); } else { overlay.classList.add('opacity-0');
                menu.classList.add('-translate-x-full');
                setTimeout(() => overlay.classList.add('hidden'), 300); }
            initLucide();
        }

        function switchModule(mod) {
            closeAllPopovers();
            APP.currentModule = mod;
            document.querySelectorAll('.workspace-module').forEach(s => s.classList.add('hidden'));
            document.getElementById('module-' + mod)?.classList.remove('hidden');
            document.querySelectorAll('.module-nav-btn-h').forEach(b => { b.classList.remove('bg-purple-500/10',
                    'text-purple-600', 'dark:text-purple-300');
                b.classList.add('text-slate-700', 'dark:text-slate-300'); if (b.dataset.module === mod) { b.classList
                    .add('bg-purple-500/10', 'text-purple-600', 'dark:text-purple-300');
                b.classList.remove('text-slate-700', 'dark:text-slate-300'); } });
            toggleSidebar(false);
            if (mod === 'home') refreshWordsTable();
            if (mod === 'media') switchMediaGroupFilter(APP.mediaGroupFilter);
            if (mod === 'history') renderHistoryTable();
            if (mod === 'analytics') renderAnalytics();
            if (mod === 'quiz') { resetQuizUI();
                populateQuizSourceNames();
                restoreQuizSetupPrefs(); }
            initLucide();
        }

        function populateQuizSourceNames() {
            const container = document.getElementById('quiz-source-name-checklist');
            const names = [...new Set(APP.words.map(w => w.SourceName).filter(Boolean))];
            if (!container) return;
            const saved = loadQuizSetupPrefs();
            container.innerHTML = names.length ? (`<label class="flex items-center gap-2 rounded-xl bg-slate-50 dark:bg-slate-900/60 p-2 text-xs"><input type="checkbox" class="quiz-source-name-all rounded" checked onchange="toggleQuizSourceNameAll(this)"> All</label>` + names.map(n => `
                <label class="flex items-center gap-2 rounded-xl bg-slate-50 dark:bg-slate-900/60 p-2 text-xs">
                    <input type="checkbox" value="${escapeAttr(n)}" class="quiz-source-name-cb rounded" ${!saved || !Array.isArray(saved.sourceNames) || saved.sourceNames.includes(n) ? 'checked' : ''} onchange="saveQuizSetupPrefs()">
                    ${escapeHTML(n)}
                </label>
            `).join('')) : '<span class="text-[11px] text-slate-500 dark:text-slate-400">No source name in library yet</span>';
            syncQuizChipActive();
        }

        function loadQuizSetupPrefs() {
            try { return JSON.parse(localStorage.getItem('dictcab_quiz_setup') || 'null'); } catch (_) { return null; }
        }

        function getQuizDistractorPrefs() {
            const pref = loadQuizSetupPrefs() || {};
            const cbWrong = document.getElementById('quiz-use-wrong-history');
            const selFreq = document.getElementById('quiz-frequent-threshold');
            const cbExclude = document.getElementById('quiz-exclude-right-history');
            return {
                useWrongHistory: cbWrong ? cbWrong.checked : (pref.useWrongHistory !== false),
                frequentThreshold: selFreq ? selFreq.value : (pref.frequentThreshold || '1'),
                excludeRightHistory: cbExclude ? cbExclude.checked : (pref.excludeRightHistory !== false)
            };
        }

        function toggleQuizTypeAll(cb) {
            const checked = !!cb?.checked;
            document.querySelectorAll('.quiz-type-cb').forEach(c => { c.checked = checked; });
            syncQuizAllStates();
            saveQuizSetupPrefs();
        }
        function toggleQuizSourceAll(cb) {
            const checked = !!cb?.checked;
            document.querySelectorAll('.quiz-source-cb').forEach(c => { c.checked = checked; });
            syncQuizAllStates();
            saveQuizSetupPrefs();
        }
        function toggleQuizSourceNameAll(cb) {
            const checked = !!cb?.checked;
            document.querySelectorAll('.quiz-source-name-cb').forEach(c => { c.checked = checked; });
            syncQuizAllStates();
            saveQuizSetupPrefs();
        }
        function syncQuizChipActive() {
            document.querySelectorAll('#quiz-type-checkboxes label, #quiz-source-checkboxes label, #quiz-source-name-checklist label').forEach(label => {
                const cb = label.querySelector('input[type="checkbox"]');
                const active = !!cb?.checked;
                label.classList.toggle('active', active);
                if (active) {
                    label.style.setProperty('background', 'var(--theme-main)', 'important');
                    label.style.setProperty('color', '#fff', 'important');
                    label.style.setProperty('box-shadow', 'none', 'important');
                    label.style.setProperty('border-color', 'transparent', 'important');
                    label.style.setProperty('backdrop-filter', 'none', 'important');
                    label.style.setProperty('opacity', '1', 'important');
                } else {
                    label.style.removeProperty('background');
                    label.style.removeProperty('color');
                    label.style.removeProperty('box-shadow');
                    label.style.removeProperty('border-color');
                }
            });
        }
        function syncQuizAllStates() {
            const typeAll = document.querySelector('.quiz-type-all');
            if (typeAll) typeAll.checked = document.querySelectorAll('.quiz-type-cb').length > 0 && [...document.querySelectorAll('.quiz-type-cb')].every(c => c.checked);
            const sourceAll = document.querySelector('.quiz-source-all');
            if (sourceAll) sourceAll.checked = document.querySelectorAll('.quiz-source-cb').length > 0 && [...document.querySelectorAll('.quiz-source-cb')].every(c => c.checked);
            const sourceNameAll = document.querySelector('.quiz-source-name-all');
            if (sourceNameAll) sourceNameAll.checked = document.querySelectorAll('.quiz-source-name-cb').length > 0 && [...document.querySelectorAll('.quiz-source-name-cb')].every(c => c.checked);
            syncQuizChipActive();
        }
        function saveQuizSetupPrefs() {
            const pref = {
                types: [...document.querySelectorAll('.quiz-type-cb:checked')].map(c => c.value),
                sources: [...document.querySelectorAll('.quiz-source-cb:checked')].map(c => c.value),
                sourceNames: [...document.querySelectorAll('.quiz-source-name-cb:checked')].map(c => c.value),
                limit: document.getElementById('quiz-limit-text')?.value || '10',
                difficulty: document.getElementById('quiz-difficulty-select')?.value || 'Normal',
                useWrongHistory: document.getElementById('quiz-use-wrong-history')?.checked !== false,
                frequentThreshold: document.getElementById('quiz-frequent-threshold')?.value || '1',
                excludeRightHistory: document.getElementById('quiz-exclude-right-history')?.checked !== false,
                onlyWrong: document.getElementById('quiz-only-wrong')?.checked === true
            };
            localStorage.setItem('dictcab_quiz_setup', JSON.stringify(pref));
        }

        function restoreQuizSetupPrefs() {
            const pref = loadQuizSetupPrefs();
            if (!pref) return;
            document.querySelectorAll('.quiz-type-cb').forEach(c => c.checked = !Array.isArray(pref.types) || !pref.types.length || pref.types.includes(c.value));
            document.querySelectorAll('.quiz-source-cb').forEach(c => c.checked = !Array.isArray(pref.sources) || !pref.sources.length || pref.sources.includes(c.value));
            if (pref.limit) {
                document.getElementById('quiz-limit-text').value = pref.limit;
                document.getElementById('quiz-limit-slider').value = pref.limit;
            }
            if (pref.difficulty) document.getElementById('quiz-difficulty-select').value = pref.difficulty;
            const cbWrong = document.getElementById('quiz-use-wrong-history');
            if (cbWrong) cbWrong.checked = pref.useWrongHistory !== false;
            const selFreq = document.getElementById('quiz-frequent-threshold');
            if (selFreq && pref.frequentThreshold) selFreq.value = pref.frequentThreshold;
            const cbExclude = document.getElementById('quiz-exclude-right-history');
            if (cbExclude) cbExclude.checked = pref.excludeRightHistory !== false;
            const cbOnlyWrong = document.getElementById('quiz-only-wrong');
            if (cbOnlyWrong) cbOnlyWrong.checked = pref.onlyWrong === true;
            document.querySelectorAll('.quiz-source-name-cb').forEach(c => c.checked = !Array.isArray(pref.sourceNames) || !pref.sourceNames.length || pref.sourceNames.includes(c.value));
            syncQuizAllStates();
        }

        function toggleSelectMode() { APP.selectModeActive = !APP.selectModeActive;
            APP.selectedWordIds.clear();
            document.getElementById('select-all-words').checked = false;
            updateSelectModeUI();
            refreshWordsTable(); }

        function updateSelectModeUI() {
            document.querySelector('.select-col-header')?.classList.toggle('hidden', !APP.selectModeActive);
            document.getElementById('bulk-delete-btn').classList.toggle('hidden', !APP.selectModeActive);
            document.getElementById('bulk-edit-btn').classList.toggle('hidden', !APP.selectModeActive);
            document.querySelectorAll('.select-col-row').forEach(el => el.classList.toggle('hidden', !APP
                .selectModeActive));
        }

        function toggleSelectAllWords(cb) {
            document.querySelectorAll('.row-select-checkbox').forEach(c => { c.checked = cb.checked; if (cb.checked) APP
                    .selectedWordIds.add(c.dataset.wordId);
                else APP.selectedWordIds.delete(c.dataset.wordId); });
        }

        function handleRowCheckChange(id, checked) { if (checked) APP.selectedWordIds.add(id);
            else APP.selectedWordIds.delete(id); }

        function toggleColumnVisibility(colClass) {
            document.querySelectorAll('.' + colClass).forEach(el => el.classList.toggle('col-hidden'));
        }

        function toggleColumnSelector() { document.getElementById('column-selector').classList.toggle('hidden'); }

        function applyFilters() { refreshWordsTable(); }

        function getFilteredWords() {
            const query = (document.getElementById('table-search')?.value || '').toLowerCase();
            const filtered = APP.words.filter(w => {
                const typeMatches = APP.filterTypes.length ? APP.filterTypes.includes(w.Type) : true;
                const sourceMatches = APP.filterSources.length ? APP.filterSources.includes(w.Source) : true;
                const difficultyMatches = APP.filterDifficulties.length ? APP.filterDifficulties.includes(w.Difficulty || w.difficulty || 'A1') : true;
                const quizResult = getLatestQuizResult(w.English);
                const quizBucket = quizResult === 'correct' ? 'correct' : quizResult === 'incorrect' ? 'incorrect' : 'none';
                const quizResultMatches = APP.filterQuizResults.length ? APP.filterQuizResults.includes(quizBucket) : true;
                const frequentMin = APP.filterFrequentMin && APP.filterFrequentMin !== 'off' ? Number(APP.filterFrequentMin) : 0;
                const frequentMatches = frequentMin ? normalizeFrequency(w.Frequency) >= frequentMin : true;
                const searchMatches = !query || APP.activeFilterFields.some(field => {
                    const value = getFieldValue(w, field).toString().toLowerCase();
                    if (value === query) return true;
                    // Match whole words only, not partial substrings.
                    return value.split(/[^\p{L}\p{N}]+/u).some(token => token === query);
                });
                return typeMatches && sourceMatches && difficultyMatches && quizResultMatches && frequentMatches && searchMatches;
            });
            if (!APP.sortCriteria.length) return filtered;
            return filtered.slice().sort((a, b) => {
                for (const key of APP.sortCriteria) {
                    const order = APP.sortOrders[key] || 'asc';
                    const compare = compareSortValues(a, b, key);
                    if (compare !== 0) return order === 'asc' ? compare : -compare;
                }
                return 0;
            });
        }

        function refreshWordsTable() {
            const tbody = document.getElementById('words-table-body');
            const empty = document.getElementById('table-empty-state');
            const filtered = getFilteredWords();
            tbody.innerHTML = '';
            if (!filtered.length) {
                const hasWords = APP.words.length > 0;
                const emptyTitle = document.getElementById('table-empty-title');
                const emptyHint = document.getElementById('table-empty-hint');
                if (emptyTitle) emptyTitle.textContent = hasWords ? 'No words match your filters' : 'No words in system';
                if (emptyHint) emptyHint.textContent = hasWords ? 'Clear or widen the Type / Source / Difficulty filters to see your words' : 'Start by clicking button "Add word" or use bulk import';
                empty.classList.remove('hidden');
                return;
            }
            empty.classList.add('hidden');
            filtered.forEach(w => {
                const tr = document.createElement('tr');
                tr.className = 'hover:bg-white/10 dark:hover:bg-slate-800/30 group';
                const posClass = POS_COLORS[w.Type] || 'pos-other';
                const srcClass = SRC_COLORS[w.Source] || 'src-general';
                const safeId = jsString(w.id);
                const safeIdAttr = escapeAttr(w.id);
                const safeEnglishText = escapeHTML(w.English || '');
                const safeEnglishJs = jsString(w.English || '');
                const safeThaiText = escapeHTML(w.Thai || '');
                const safeTypeText = escapeHTML(w.Type || 'Noun');
                const safeSourceText = escapeHTML(w.Source || 'General');
                const safeFrequencyText = escapeHTML(normalizeFrequency(w.Frequency));
                const safeDateText = escapeHTML(w.Date || '');
                tr.innerHTML = `
                    <td class="p-4 text-center select-col-row hidden"><input type="checkbox" class="row-select-checkbox rounded" data-word-id="${safeIdAttr}" onchange="handleRowCheckChange(${safeId},this.checked)"></td>
                    <td class="p-4 text-center col-color editable-cell" data-edit-cell="color" data-word-id="${safeIdAttr}"><span class="inline-block w-4 h-4 rounded-full shadow-sm" style="background:${safeCssColor(w.Color)}"></span></td>
                    <td class="p-4 col-word font-semibold text-slate-800 dark:text-slate-100 editable-cell" data-edit-cell="word" data-word-id="${safeIdAttr}"><div class="cell-inline"><button type="button" data-action="speak-word" data-word="${escapeAttr(w.English || '')}" class="icon-circle-btn p-1 text-slate-500 dark:text-slate-300" title="Speak"><i data-lucide="volume-2" class="w-3.5 h-3.5"></i></button><span class="word-text-content">${safeEnglishText}</span></div></td>
                    <td class="p-4 col-thai text-slate-700 dark:text-slate-200 editable-cell" data-edit-cell="thai" data-word-id="${safeIdAttr}"><div class="cell-inline"><button type="button" data-action="retranslate-word" data-word-id="${safeIdAttr}" class="icon-circle-btn p-1 text-slate-700 dark:text-slate-100" title="Retranslate with Google Translate"><i data-lucide="languages" class="w-3.5 h-3.5"></i></button><span class="thai-text-content">${safeThaiText}</span></div></td>
                    <td class="p-4 col-type editable-cell" data-edit-cell="type" data-word-id="${safeIdAttr}"><span class="px-2 py-0.5 rounded-lg text-[10px] font-semibold ${posClass}">${safeTypeText}</span></td>
                    <td class="p-4 col-source editable-cell" data-edit-cell="source" data-word-id="${safeIdAttr}"><span class="px-2 py-0.5 rounded-lg text-[10px] font-semibold ${srcClass}">${safeSourceText}</span></td>
                    <td class="p-4 col-frequency text-center"><span class="text-[10px] px-2 py-0.5 rounded-full bg-white/20 text-slate-600 dark:text-slate-400">${safeFrequencyText}</span></td>
                    <td class="p-4 col-date date-col text-xs text-slate-500 dark:text-slate-400">${safeDateText}</td>
                    <td class="p-4 col-example text-xs text-slate-600 dark:text-slate-300 editable-cell" data-edit-cell="example" data-word-id="${safeIdAttr}" title="${escapeAttr(w.ExampleSentence || w.exampleSentence || '')}"><div class="cell-inline example-cell-inline"><button type="button" data-action="speak-example" data-word="${escapeAttr(w.ExampleSentence || w.exampleSentence || '')}" class="icon-circle-btn p-1 text-slate-500 dark:text-slate-300" title="Speak example"><i data-lucide="volume-2" class="w-3.5 h-3.5"></i></button><span class="example-text-content">${escapeHTML(w.ExampleSentence || w.exampleSentence || '')}</span></div></td>
                    <td class="p-4 col-difficulty text-center"><span class="text-[10px] px-2 py-0.5 rounded-full ${ ({'A1':'bg-indigo-100 text-indigo-700','A2':'bg-indigo-200 text-indigo-800','B1':'bg-indigo-400 text-white','B2':'bg-indigo-600 text-white','C1':'bg-indigo-800 text-white','C2':'bg-slate-900 text-white'})[w.Difficulty || w.difficulty || 'A1'] || 'bg-white/20 text-slate-600 dark:text-slate-400'}">${escapeHTML(w.Difficulty || w.difficulty || 'A1')}</span></td>
                    <td class="p-4 col-quizresult text-center text-xs">${renderQuizResultIcon(w.English)}</td>
                    <td class="p-4 col-actions text-center"><div class="flex justify-center gap-1 opacity-100"><button type="button" data-action="edit-word" data-word-id="${safeIdAttr}" class="p-1.5 hover:bg-purple-100 dark:hover:bg-purple-950/50 rounded-lg text-purple-500" title="Edit"><i data-lucide="pencil" class="w-3.5 h-3.5"></i></button><button type="button" data-action="delete-word" data-word-id="${safeIdAttr}" class="p-1.5 hover:bg-rose-100 dark:hover:bg-rose-950/50 rounded-lg text-rose-500" title="Delete"><i data-lucide="trash-2" class="w-3.5 h-3.5"></i></button></div></td>`;
                tbody.appendChild(tr);
            });
            applyColumnSettings();
            fitContentColumns();
            syncHeaderLabels();
            updateSelectModeUI();
            initLucide();
        }

        function editCellColor(id) {
            const w = APP.words.find(x => x.id === id);
            if (!w) return;
            const picker = document.getElementById('hidden-color-picker');
            picker.onchange = function() { w.Color = this.value;
                saveToStorage();
                refreshWordsTable(); };
            picker.value = w.Color || '#A855F7';
            picker.click();
        }

        function editCellThai(id, event) {
            const w = APP.words.find(x => x.id === id);
            if (!w) return;
            const cell = event?.target?.closest('td');
            if (!cell) return;
            const currentText = w.Thai || '';
            cell.innerHTML = '';
            const input = document.createElement('input');
            input.type = 'text';
            input.value = currentText;
            input.className = 'w-full px-2 py-2 bg-white/90 dark:bg-slate-900/90 border border-slate-300 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-slate-100 outline-none';
            input.addEventListener('keydown', function(e) {
                if (e.key === 'Enter') { input.blur(); }
                if (e.key === 'Escape') { renderInlineThaiCell(); }
            });
            input.addEventListener('blur', function() {
                const value = input.value.trim();
                if (value !== currentText) {
                    w.Thai = value;
                    saveToStorage();
                }
                refreshWordsTable();
            });
            cell.appendChild(input);
            input.focus();
            input.select();
            function renderInlineThaiCell() {
                cell.innerHTML = `<div class="cell-inline"><button onclick="retranslateWord(${jsString(w.id)})" class="icon-circle-btn p-1 text-slate-700 dark:text-slate-100" title="Retranslate with Google Translate"><i data-lucide="languages" class="w-3.5 h-3.5"></i></button><span class="thai-text-content">${escapeHTML(currentText)}</span></div>`;
                initLucide();
            }
        }

        function startInlineTextEdit(cell, field) {
            const id = cell.dataset.wordId;
            const w = APP.words.find(x => x.id === id);
            if (!w) return;
            const spanSelector = field === 'English' ? '.word-text-content' : '.example-text-content';
            const span = cell.querySelector(spanSelector);
            if (!span) return;
            const original = field === 'English' ? (w.English || '') : (w.ExampleSentence || '');
            span.style.display = 'none';
            const input = document.createElement('input');
            input.type = 'text';
            input.value = original;
            input.className = 'inline-block px-1 py-0.5 text-xs rounded border border-purple-400 outline-none bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 align-middle';
            input.style.width = 'calc(100% - 2.5rem)';
            cell.appendChild(input);
            input.focus();
            input.select();
            let finished = false;
            function finish(move) {
                if (finished) return;
                finished = true;
                const val = input.value.trim();
                input.remove();
                span.style.display = '';
                if (val !== original) {
                    if (field === 'English') w.English = val; else w.ExampleSentence = val;
                    span.textContent = field === 'English' ? w.English : w.ExampleSentence;
                    saveToStorage();
                    if (APP.isOnlineMode && APP.settings.gasUrl) autoSyncToServer().catch(() => {});
                } else {
                    span.textContent = original;
                }
                if (move !== 0) {
                    const rows = Array.from(document.querySelectorAll('#words-datatable tbody tr'));
                    const tr = cell.closest('tr');
                    const idx = rows.indexOf(tr);
                    const nextIdx = idx + move;
                    if (nextIdx >= 0 && nextIdx < rows.length) {
                        const nextCell = rows[nextIdx].querySelector(`[data-edit-cell="${field === 'English' ? 'word' : 'example'}"]`);
                        if (nextCell) setTimeout(() => startInlineTextEdit(nextCell, field), 0);
                    }
                }
            }
            input.addEventListener('keydown', function(e) {
                if (e.key === 'Enter') { e.preventDefault(); finish(0); }
                else if (e.key === 'Escape') { input.value = original; finish(0); }
                else if (e.key === 'ArrowDown') { e.preventDefault(); finish(1); }
                else if (e.key === 'ArrowUp') { e.preventDefault(); finish(-1); }
            });
            input.addEventListener('blur', function() { finish(0); });
        }

        function editCellType(id, event) {
            const w = APP.words.find(x => x.id === id);
            if (!w) return;
            const types = ['Noun', 'Verb', 'Adjective', 'Adverb', 'Other'];
            const html = types.map(t => `<option value="${t}" ${w.Type===t?'selected':''}>${t}</option>`).join('');
            const sel = document.createElement('select');
            sel.innerHTML = html;
            sel.className =
                'px-2 py-1 bg-white dark:bg-slate-900 border rounded-lg text-xs outline-none text-slate-700 dark:text-slate-200';
            sel.onchange = function() { w.Type = this.value;
                saveToStorage();
                refreshWordsTable(); };
            sel.onblur = function() { refreshWordsTable(); };
            const cell = event.target.closest('td');
            cell.innerHTML = '';
            cell.appendChild(sel);
            sel.focus();
        }

        function editCellSource(id, event) {
            const w = APP.words.find(x => x.id === id);
            if (!w) return;
            const sources = ['Movie', 'Song', 'Book', 'Game', 'General'];
            const html = sources.map(s => `<option value="${s}" ${w.Source===s?'selected':''}>${s}</option>`).join('');
            const sel = document.createElement('select');
            sel.innerHTML = html;
            sel.className =
                'px-2 py-1 bg-white dark:bg-slate-900 border rounded-lg text-xs outline-none text-slate-700 dark:text-slate-200';
            sel.onchange = function() { w.Source = this.value;
                saveToStorage();
                refreshWordsTable(); };
            sel.onblur = function() { refreshWordsTable(); };
            const cell = event.target.closest('td');
            cell.innerHTML = '';
            cell.appendChild(sel);
            sel.focus();
        }

        async function retranslateWord(id) {
            const w = APP.words.find(x => x.id === id);
            if (!w) return;
            const result = await getTranslation(w.English);
            if (result && result.thai) { w.Thai = result.thai;
                w.Type = result.pos || w.Type;
                saveToStorage();
                refreshWordsTable();
                showNotice('✨ Retranslate with Google Translate Success', 'success'); }
        }

        function editWord(id) {
            const w = APP.words.find(x => x.id === id);
            if (!w) return;
            document.getElementById('edit-word-id').value = w.id;
            document.getElementById('form-english').value = w.English || '';
            document.getElementById('form-thai').value = w.Thai || '';
            document.getElementById('form-frequency').value = normalizeFrequency(w.Frequency);
            document.getElementById('form-source').value = w.Source || 'General';
            document.getElementById('form-sourcename').value = w.SourceName || '';
            const ft = document.getElementById('form-type');
            if (ft) { ft.dataset.manual = 'false'; ft.value = w.Type || autoDetectPOS(w.English || ''); }
            setExtendedWordFields(w);
            document.getElementById('word-modal-title').textContent = 'Edit word';
            document.getElementById('word-form-modal').classList.remove('hidden');
            initLucide();
        }

        function deleteWord(id) { if (!confirm('Delete?')) return;
            APP.words = APP.words.filter(w => w.id !== id);
            saveToStorage();
            refreshWordsTable(); }

        function showQuickAddModal(defaults = {}) {
            document.getElementById('edit-word-id').value = '';
            document.getElementById('form-english').value = '';
            document.getElementById('form-thai').value = '';
            document.getElementById('form-frequency').value = 1;
            document.getElementById('form-source').value = defaults.source || 'General';
            document.getElementById('form-sourcename').value = defaults.sourceName || '';
            const ft2 = document.getElementById('form-type');
            if (ft2) { ft2.dataset.manual = 'false'; ft2.value = 'Noun'; }
            setExtendedWordFields({});
            document.getElementById('word-modal-title').textContent = 'Add new word';
            document.getElementById('word-form-modal').classList.remove('hidden');
            initLucide();
        }

        function closeWordModal() { document.getElementById('word-form-modal').classList.add('hidden'); }

        function saveWordForm() {
            const id = document.getElementById('edit-word-id').value;
            const english = document.getElementById('form-english').value.trim();
            const thai = document.getElementById('form-thai').value.trim();
            if (!english || !thai) { showNotice('Please enter word and translation', 'error'); return; }
            const existing = APP.words.find(w => w.English.toLowerCase() === english.toLowerCase());
            if (!id && existing) {
                existing.Frequency = normalizeFrequency(existing.Frequency) + 1;
                existing.Thai = thai || existing.Thai;
                existing.Difficulty = autoDetectCEFR(english);
                const ftExisting = document.getElementById('form-type');
                existing.Type = (ftExisting && ftExisting.dataset.manual === 'true') ? (ftExisting.value || autoDetectPOS(english)) : autoDetectPOS(english);
                fetchPOS(english, autoDetectPOS(english)).then(p => { if (p && existing) { existing.Type = p; saveToStorage(); refreshWordsTable(); } }).catch(() => {});
                existing.Source = document.getElementById('form-source').value || existing.Source;
                const sn = document.getElementById('form-sourcename').value.trim();
                if (sn) existing.SourceName = sn;
                existing.ContextSentence = document.getElementById('form-context')?.value.trim() || existing.ContextSentence;
                existing.SceneNote = document.getElementById('form-scenenote')?.value.trim() || existing.SceneNote;
                saveToStorage();
                closeWordModal();
                refreshWordsTable();
                showNotice('Word added', 'success');
                return;
            }
            const data = {
                English: english,
                Thai: thai,
                Type: (function(){const ft=document.getElementById('form-type'); return (ft && ft.dataset.manual==='true') ? (ft.value || autoDetectPOS(english)) : autoDetectPOS(english);})(),
                Frequency: normalizeFrequency(document.getElementById('form-frequency').value),
                Source: document.getElementById('form-source').value,
                SourceName: document.getElementById('form-sourcename').value.trim(),
                ContextSentence: document.getElementById('form-context')?.value.trim() || '',
                SceneNote: document.getElementById('form-scenenote')?.value.trim() || '',
                Difficulty: autoDetectCEFR(english),
                Status: 'active'
            };
            if (id) { const w = APP.words.find(x => x.id === id); if (w) { Object.assign(w, data); const ft2=document.getElementById('form-type'); w.Type = (ft2 && ft2.dataset.manual==='true') ? (ft2.value || autoDetectPOS(english)) : autoDetectPOS(english); w.Difficulty = autoDetectCEFR(english); fetchPOS(english, autoDetectPOS(english)).then(p => { if (p && w) { w.Type = p; saveToStorage(); refreshWordsTable(); } }).catch(() => {}); } } else {
                APP.words.push({
                id: generateId(),
                Color: getNextColor(),
                Date: getTodayDate(),
                ...data });
                const addedWord = APP.words[APP.words.length - 1];
                fetchPOS(english, autoDetectPOS(english)).then(p => { if (p && addedWord) { addedWord.Type = p; saveToStorage(); refreshWordsTable(); } }).catch(() => {});
            }
            saveToStorage();
            autoCoverForNewSource(data.Source, data.SourceName);
            closeWordModal();
            refreshWordsTable();
            if (window._currentMediaEntry) {
                window._currentMediaEntry.words = getWordsForMedia(window._currentMediaEntry).map(w => w.English);
                renderMediaDetailWords();
                renderMediaGrid();
            }
        }

        function triggerBulkDelete() { if (!APP.selectedWordIds.size) return;
            APP.words = APP.words.filter(w => !APP.selectedWordIds.has(w.id));
            APP.selectedWordIds.clear();
            saveToStorage();
            refreshWordsTable(); }

        function openBulkEditModal() { if (!APP.selectedWordIds.size) return;
            document.getElementById('bulk-edit-modal').classList.remove('hidden');
            initLucide(); }

        function closeBulkEditModal() { document.getElementById('bulk-edit-modal').classList.add('hidden'); }

        function applyBulkEditValues() {
            const type = document.getElementById('bulk-form-type').value;
            const source = document.getElementById('bulk-form-source').value;
            const sourceName = document.getElementById('bulk-form-sourcename').value.trim();
            APP.words.forEach(w => { if (APP.selectedWordIds.has(w.id)) { if (type) w.Type = type; if (source) w.Source =
                    source; if (sourceName) w.SourceName = sourceName; } });
            saveToStorage();
            closeBulkEditModal();
            refreshWordsTable();
        }

        function openBulkImportModal() { document.getElementById('bulk-import-modal').classList.remove('hidden');
            initLucide(); }

        function closeBulkImportModal() { document.getElementById('bulk-import-modal').classList.add('hidden'); }

        async function processBulkImport() {
            const lines = document.getElementById('bulk-import-textarea').value.trim().split(/[\n,;]+/).filter(Boolean);
            if (!lines.length) return;
            const source = document.getElementById('bulk-import-source').value;
            const sourceName = document.getElementById('bulk-import-sourcename').value.trim();
            for (const word of lines) {
                const result = await getTranslation(word);
                const existing = APP.words.find(w => w.English.toLowerCase() === word.toLowerCase());
                if (existing) {
                    existing.Frequency = normalizeFrequency(existing.Frequency) + 1;
                    existing.Source = source;
                    existing.Difficulty = autoDetectCEFR(existing.English);
                    if (sourceName) existing.SourceName = sourceName;
                } else APP
                    .words.push({ id: generateId(), English: word, Thai: result.thai, Type: result.pos || (await fetchPOS(word, autoDetectPOS(word))) || autoDetectPOS(word), Frequency: 1,
                        Source: source, SourceName: sourceName, Color: getNextColor(), Date: getTodayDate(),
                        Status: 'active', AiExplanation: result.explanation || '', ExampleSentence: result.example || '',
                        Difficulty: autoDetectCEFR(word) });
            }
            saveToStorage();
            closeBulkImportModal();
            document.getElementById('bulk-import-textarea').value = '';
            refreshWordsTable();
            renderMediaGrid();
            if (!sourceName) return showNotice('✅ Import successful', 'success');
            try {
                const existing = APP.images.find(i => i.sourceName === sourceName && i.source === source && i.imageUrl);
                if (existing) {
                    openMediaDetail({ source, sourceName });
                    showNotice('Word added This media already has a cover', 'success');
                    return;
                }
                const candidates = await searchCoverCandidates(source, sourceName);
                if (candidates.length) {
                    openMediaDetail({ source, sourceName });
                    showMediaCoverCandidates(candidates);
                    showNotice(`Word added Cover selected ${candidates.length} Options`, 'success', 5000);
                } else showNotice('Word added but no free cover found', 'info', 5000);
            } catch (e) {
                console.warn('Bulk import cover search failed', e);
                showNotice('Word added but cover search failed Check internetdonetry searchingfromDetailsmedia', 'info', 5000);
            }
        }

        function normalizeSourceCategory(value) {
            const v = String(value || '').trim().toLowerCase();
            if (!v) return 'General';
            if (/movie|series|film|cinema|tv/.test(v)) return 'Movie';
            if (/song|music|lyric/.test(v)) return 'Song';
            if (/book|novel|reading|literature/.test(v)) return 'Book';
            if (/game|gaming|video game/.test(v)) return 'Game';
            return 'General';
        }

        function normalizeImportHeader(header) {
            const key = String(header || '').replace(/^\uFEFF/, '').trim().toLowerCase().replace(/[_-]+/g, ' ').replace(/\s+/g, ' ');
            const aliases = {
                'vocabulary': 'English', 'vocab': 'English', 'word': 'English', 'english': 'English',
                'english word': 'English', 'word english': 'English',
                'translation': 'Thai', 'thai': 'Thai', 'meaning': 'Thai', 'thai meaning': 'Thai',
                'source category': 'Source', 'source type': 'Source', 'source': 'Source', 'category': 'Source',
                'source name': 'SourceName', 'media name': 'SourceName', 'source title': 'SourceName',
                'title': 'SourceName', 'media title': 'SourceName',
                'example': 'ExampleSentence', 'example sentence': 'ExampleSentence', 'sentence': 'ExampleSentence',
                'example english': 'ExampleSentence', 'example sentence english': 'ExampleSentence',
                'type': 'Type', 'part of speech': 'Type', 'pos': 'Type',
                'frequency': 'Frequency', 'count': 'Frequency',
                'difficulty': 'Difficulty', 'cefr': 'Difficulty', 'cefr level': 'Difficulty',
                'date': 'Date', 'color': 'Color'
            };
            return aliases[key] || header;
        }

        // Small dependency-free CSV parser that handles quoted commas / newlines.
        function parseCSV(text) {
            const rows = [];
            let row = [];
            let field = '';
            let inQuotes = false;
            for (let i = 0; i < text.length; i++) {
                const c = text[i];
                const next = text[i + 1];
                if (inQuotes) {
                    if (c === '"') {
                        if (next === '"') { field += '"'; i++; } else inQuotes = false;
                    } else field += c;
                } else if (c === '"') {
                    inQuotes = true;
                } else if (c === ',') {
                    row.push(field); field = '';
                } else if (c === '\n') {
                    row.push(field); rows.push(row); row = []; field = '';
                } else if (c !== '\r') {
                    field += c;
                }
            }
            if (field.length || row.length) { row.push(field); rows.push(row); }
            return rows.filter(r => r.some(v => String(v).trim() !== ''));
        }

        function csvRowsToRecords(matrix) {
            if (!matrix.length) return [];
            const headers = matrix[0].map(normalizeImportHeader);
            const hasHeader = headers.includes('English');
            if (hasHeader) {
                return matrix.slice(1).map(row => {
                    const record = {};
                    headers.forEach((h, i) => { if (h) record[h] = row[i] ?? ''; });
                    return record;
                });
            }
            // No header row: assume Vocabulary, Translation, Source category, Source name, Example.
            return matrix.map(row => ({
                English: row[0] || '', Thai: row[1] || '', Source: row[2] || '',
                SourceName: row[3] || '', ExampleSentence: row[4] || ''
            }));
        }

        function loadSheetJS() {
            if (window.XLSX) return Promise.resolve(window.XLSX);
            return new Promise((resolve, reject) => {
                const script = document.createElement('script');
                script.src = 'https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js';
                script.onload = () => window.XLSX ? resolve(window.XLSX) : reject(new Error('Excel reader unavailable'));
                script.onerror = () => reject(new Error('Could not load Excel reader'));
                document.head.appendChild(script);
            });
        }

        async function importWordRecords(records) {
            if (!records.length) return showNotice('No rows found in file', 'error');
            const fallbackSource = document.getElementById('bulk-import-source')?.value || 'General';
            let added = 0, updated = 0, skipped = 0;
            for (const raw of records) {
                const record = {};
                Object.entries(raw || {}).forEach(([k, v]) => { record[normalizeImportHeader(k)] = v; });
                const english = String(record.English || '').trim();
                if (!english) { skipped++; continue; }
                const thaiInput = String(record.Thai || '').trim();
                const source = normalizeSourceCategory(record.Source || fallbackSource);
                const sourceName = String(record.SourceName || '').trim();
                const example = String(record.ExampleSentence || '').trim();
                const difficultyInput = String(record.Difficulty || '').trim().toUpperCase();
                const difficulty = ['A1','A2','B1','B2','C1','C2'].includes(difficultyInput) ? difficultyInput : autoDetectCEFR(english);
                const existing = APP.words.find(w => String(w.English || '').toLowerCase() === english.toLowerCase());
                if (existing) {
                    existing.Frequency = normalizeFrequency(existing.Frequency) + 1;
                    if (thaiInput) existing.Thai = thaiInput;
                    if (example) existing.ExampleSentence = example;
                    existing.Source = source;
                    if (sourceName) existing.SourceName = sourceName;
                    existing.Difficulty = difficulty;
                    updated++;
                } else {
                    APP.words.push({
                        id: generateId(), English: english, Thai: thaiInput || english,
                        Type: record.Type || autoDetectPOS(english),
                        Frequency: normalizeFrequency(record.Frequency) || 1,
                        Source: source, SourceName: sourceName, Color: getNextColor(),
                        Date: record.Date || getTodayDate(), Status: 'active',
                        AiExplanation: '', ExampleSentence: example, Difficulty: difficulty
                    });
                    added++;
                }
            }
            saveToStorage();
            refreshWordsTable();
            renderMediaGrid();
            const fileInput = document.getElementById('bulk-import-file');
            if (fileInput) fileInput.value = '';
            closeBulkImportModal();
            const parts = [`${added} new`];
            if (updated) parts.push(`${updated} updated`);
            if (skipped) parts.push(`${skipped} skipped`);
            showNotice(`Import finished: ${parts.join(', ')}`, 'success', 6000);
        }

        async function handleImportFile(event) {
            const input = event && event.target;
            const file = input && input.files && input.files[0];
            if (!file) return;
            const name = file.name.toLowerCase();
            try {
                let records = [];
                if (name.endsWith('.csv') || name.endsWith('.txt')) {
                    records = csvRowsToRecords(parseCSV(await file.text()));
                } else if (name.endsWith('.xlsx') || name.endsWith('.xls')) {
                    const XLSX = await loadSheetJS();
                    const workbook = XLSX.read(await file.arrayBuffer(), { type: 'array' });
                    const sheet = workbook.Sheets[workbook.SheetNames[0]];
                    records = XLSX.utils.sheet_to_json(sheet, { defval: '', raw: false });
                } else {
                    throw new Error('Please choose a .csv, .xlsx or .xls file');
                }
                await importWordRecords(records);
            } catch (err) {
                console.warn('Import failed', err);
                showNotice(err.message || 'Import failed', 'error', 6000);
                if (input) input.value = '';
            }
        }

        function resetQuizUI() { APP._quizRunId = (APP._quizRunId || 0) + 1;
            document.getElementById('active-quiz-frame').classList.add('hidden');
            document.getElementById('quiz-summary-panel').classList.add('hidden');
            document.getElementById('quiz-setup-container').style.display = '';
            document.getElementById('module-quiz').classList.remove('quiz-running');
            APP.quizSession.isActive = false; }

        // Builds 4 options (1 correct + 3 wrong) from the user's own vocabulary - no AI needed.
        //   Easy   -> wrong answers prefer a different part of speech (more obviously wrong)
        //   Normal -> random wrong answers
        //   Hard   -> wrong answers prefer the same part of speech and a similar length (more confusing)
        function getLatestQuizResult(english) {
            const key = String(english || '').trim().toLowerCase();
            let latest = null;
            for (const h of (APP.quizHistory || [])) {
                const details = Array.isArray(h.details) ? h.details : [];
                for (const d of details) {
                    if (String(d.word || '').trim().toLowerCase() === key) latest = d.result;
                }
            }
            return latest; // 'correct' | 'incorrect' | null
        }
        function renderQuizResultIcon(english) {
            const r = getLatestQuizResult(english);
            if (r === 'correct') return '<i data-lucide="check" class="w-4 h-4 text-emerald-500 inline-block"></i>';
            if (r === 'incorrect') return '<i data-lucide="x" class="w-4 h-4 text-rose-500 inline-block"></i>';
            return '<span class="text-slate-400">-</span>';
        }
        // Keyless choices: Datamuse finds semantically related English words, Google Translate
        // turns them into Thai, and the results are cached per word so repeat quizzes are instant.
        const SEMANTIC_CACHE_KEY = 'dictcab_semantic_choices_v2';
        const SEMANTIC_CACHE_TTL = 30 * 24 * 60 * 60 * 1000;

        function readSemanticCache(english) {
            try {
                const all = JSON.parse(localStorage.getItem(SEMANTIC_CACHE_KEY) || '{}');
                const hit = all[String(english || '').trim().toLowerCase()];
                if (hit && Array.isArray(hit.list) && hit.list.length >= 3 && (Date.now() - (hit.ts || 0)) < SEMANTIC_CACHE_TTL) return hit.list;
                if (Array.isArray(hit) && hit.length >= 3) return hit;
            } catch (_) {}
            return null;
        }

        function writeSemanticCache(english, list) {
            try {
                const all = JSON.parse(localStorage.getItem(SEMANTIC_CACHE_KEY) || '{}');
                all[String(english || '').trim().toLowerCase()] = { list: list, ts: Date.now() };
                const keys = Object.keys(all);
                if (keys.length > 600) keys.slice(0, keys.length - 600).forEach(k => delete all[k]);
                localStorage.setItem(SEMANTIC_CACHE_KEY, JSON.stringify(all));
            } catch (_) {}
        }

        async function fetchDatamuseWords(relation, word, max) {
            const url = `https://api.datamuse.com/words?${relation}=${encodeURIComponent(word)}&max=${max}&md=pf`;
            const resp = await fetch(url);
            if (!resp.ok) throw new Error('Datamuse HTTP ' + resp.status);
            const list = await resp.json();
            return Array.isArray(list) ? list : [];
        }

        function datamusePos(item) {
            const tags = Array.isArray(item && item.tags) ? item.tags : [];
            for (const t of tags) {
                if (t === 'n' || t === 'v' || t === 'adj' || t === 'adv') return t;
            }
            return '';
        }
        function datamuseFreq(item) {
            const tags = Array.isArray(item && item.tags) ? item.tags : [];
            for (const t of tags) {
                if (typeof t === 'string' && t.startsWith('f:')) {
                    const n = parseFloat(t.slice(2));
                    if (Number.isFinite(n)) return n;
                }
            }
            return 0;
        }
        function typeToPos(type) {
            const t = String(type || '').toLowerCase();
            if (t === 'noun') return 'n';
            if (t === 'verb') return 'v';
            if (t === 'adjective') return 'adj';
            if (t === 'adverb') return 'adv';
            return '';
        }

        async function buildSemanticQuizOptions(card, difficulty = 'All') {
            const correct = String(card.Thai || '').trim();
            const english = String(card.English || '').trim();
            if (!correct || !english || !/[A-Za-z]/.test(english)) return null;
            if (typeof navigator !== 'undefined' && navigator.onLine === false) return null;
            const level = ['A1', 'A2'].includes(difficulty) ? 'Easy' : (['C1', 'C2'].includes(difficulty) ? 'Hard' : 'Normal');
            const lowerCorrect = correct.toLowerCase();
            let pool = readSemanticCache(english);
            if (!pool) {
                try {
                    const targetPos = typeToPos(card.Type);
                    const [assoc, syns] = await Promise.all([
                        fetchDatamuseWords('ml', english, 40),
                        fetchDatamuseWords('rel_syn', english, 15)
                    ]);
                    const blocked = new Set([english.toLowerCase()]);
                    syns.forEach(x => { const w = String(x.word || '').trim().toLowerCase(); if (w) blocked.add(w); });
                    // Prefer same POS when known; collect matching-POS first, then fall back to any.
                    const seenWords = new Set();
                    const pool1 = []; // matching POS
                    const pool2 = []; // any POS
                    const consider = (item) => {
                        const word = String(item.word || '').trim().toLowerCase();
                        if (!word || blocked.has(word) || seenWords.has(word)) return;
                        if (!/^[a-z][a-z-]*$/.test(word)) return;
                        if (word.length < 3 || word.length > 18) return;
                        // frequency filter: skip ultra-rare (f < 0.5) when frequency present
                        const f = datamuseFreq(item);
                        if (f > 0 && f < 0.5) return;
                        seenWords.add(word);
                        const p = datamusePos(item);
                        if (targetPos && p && p === targetPos) pool1.push(word);
                        else pool2.push(word);
                    };
                    for (const item of assoc) consider(item);
                    const candidates = [...pool1, ...pool2];
                    // cap
                    const capped = candidates.slice(0, 12);
                    // replace candidates array contents
                    candidates.length = 0;
                    capped.forEach(w => candidates.push(w));
                    if (candidates.length < 4) return null;
                    const translated = [];
                    for (let i = 0; i < candidates.length; i += 4) {
                        const chunk = candidates.slice(i, i + 4);
                        const part = await Promise.all(chunk.map(async word => {
                            try {
                                const res = await translateWithGoogle(word);
                                const thai = String(res && res.thai || '').replace(/\s+/g, ' ').trim();
                                if (!thai || /[A-Za-z]/.test(thai)) return null;
                                if (thai.split(/\s+/).length > 2) return null;
                                const key = thai.toLowerCase();
                                if (key === lowerCorrect || key.includes(lowerCorrect) || lowerCorrect.includes(key)) return null;
                                if (thai.length > Math.max(24, correct.length * 2)) return null;
                                if (thai.length < 2) return null;
                                return { text: thai, pos: (res && res.pos) || 'Other' };
                            } catch (_) { return null; }
                        }));
                        translated.push(...part.filter(Boolean));
                    }
                    const seenThai = new Set();
                    pool = translated.filter(o => {
                        const k = o.text.toLowerCase();
                        if (seenThai.has(k)) return false;
                        seenThai.add(k);
                        return true;
                    });
                    if (pool.length) writeSemanticCache(english, pool);
                } catch (e) {
                    console.warn('Datamuse choices failed, falling back to saved words', e);
                    return null;
                }
            }
            if (!Array.isArray(pool) || pool.length < 3) return null;
            const ranked = pool
                .filter(o => o && o.text && !/[A-Za-z]/.test(o.text))
                .filter(o => {
                    const k = o.text.toLowerCase();
                    return !k.includes(lowerCorrect) && !lowerCorrect.includes(k);
                })
                .map(o => {
                    const sameType = o.pos === card.Type;
                    const lengthGap = Math.abs(o.text.length - correct.length) / Math.max(correct.length, 4);
                    let score;
                    if (level === 'Easy') score = (sameType ? 10 : 0) + lengthGap;
                    else if (level === 'Hard') score = (sameType ? 0 : 10) + lengthGap * 2;
                    else score = lengthGap;
                    return { text: o.text, score };
                })
                .sort((a, b) => a.score - b.score);
            const picked = [];
            const used = new Set();
            for (const o of ranked) {
                const k = o.text.toLowerCase();
                if (used.has(k)) continue;
                used.add(k);
                picked.push(o.text);
                if (picked.length === 3) break;
            }
            if (picked.length < 3) return null;
            return shuffleArray([correct, ...picked]);
        }

        function buildLocalQuizOptions(card, difficulty = 'All') {
            const level = difficulty === 'All' ? 'Normal' : difficulty;
            const localDifficulty = ['A1', 'A2'].includes(level) ? 'Easy' : (['C1', 'C2'].includes(level) ? 'Hard' : 'Normal');
            difficulty = localDifficulty;
            const norm = s => String(s || '').trim().toLowerCase();
            const correct = String(card.Thai || '').trim();
            const correctKey = norm(correct);
            const seen = new Set([correctKey]);
            const candidates = [];
            shuffleArray(APP.words).forEach(w => {
                const th = String(w.Thai || '').trim();
                if (!th || w.id === card.id) return;
                if (norm(th) === norm(w.English)) return;          // untranslated entry, skip
                const key = norm(th);
                if (seen.has(key)) return;
                if (key.includes(correctKey) || correctKey.includes(key)) return;   // near-synonym of the answer
                seen.add(key);
                const latest = getLatestQuizResult(w.English);
                const prefs = getQuizDistractorPrefs();
                if (prefs.excludeRightHistory && latest === 'correct') return;   // do not use right answers from history
                candidates.push({ th, type: w.Type, len: th.length, latest, freq: normalizeFrequency(w.Frequency) });
            });
            const prefs = getQuizDistractorPrefs();
            const score = c => {
                const sameType = c.type === card.Type;
                const lengthGap = Math.abs(c.len - correct.length) / Math.max(correct.length, 4);
                let base;
                if (difficulty === 'Easy') base = (sameType ? 10 : 0) + lengthGap;
                else if (difficulty === 'Hard') base = (sameType ? 0 : 10) + lengthGap * 2;
                else base = lengthGap;                       // keep option lengths close to the answer
                const histBoost = (prefs.useWrongHistory && c.latest === 'incorrect') ? -6 : 0;
                let freqBoost = 0;
                const thr = prefs.frequentThreshold === 'off' ? null : Number(prefs.frequentThreshold);
                if (thr !== null && (c.freq || 0) >= thr) freqBoost = -Math.min(c.freq || 0, 5) * 0.4;
                return base + histBoost + freqBoost;
            };
            candidates.sort((x, y) => score(x) - score(y));
            const wrong = candidates.slice(0, 3).map(c => c.th);
            return shuffleArray([correct, ...wrong]);        // never pad with fake meanings
        }

        function buildFallbackQuizOptions(card) {
            return buildLocalQuizOptions(card, 'Normal');
        }

                async function generateTyphoonQuizOptions(card, difficulty = 'All') {
            if (!APP.settings.typhoonApiKey || APP.settings.aiProvider !== 'typhoon') throw new Error('Settings Typhoon AI Before starting Quiz');
            const level = ['A1', 'A2'].includes(difficulty) ? 'Easy' : (['C1', 'C2'].includes(difficulty) ? 'Hard' : 'Normal');
            const correct = String(card.Thai || '').trim();
            if (!correct) throw new Error('This word has no Thai meaning yet');
            const context = [card.ExampleSentence, card.ContextSentence, card.SceneNote].filter(Boolean).join(' | ');
            const rule = level === 'Easy'
                ? 'Wrong choices must be clearly different meanings from other topics, so they are easy to eliminate.'
                : level === 'Hard'
                    ? 'Wrong choices must share the part of speech and be close in meaning to the correct one, yet still definitely wrong here.'
                    : 'Wrong choices must be plausible meanings from a similar topic, yet definitely wrong here.';
            try {
                const resp = await fetch('https://api.opentyphoon.ai/v1/chat/completions', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': 'Bearer ' + APP.settings.typhoonApiKey
                    },
                    body: JSON.stringify({
                        model: 'typhoon-v2.1-12b-instruct',
                        temperature: level === 'Hard' ? 0.6 : 0.35,
                        max_tokens: 300,
                        messages: [
                            { role: 'system', content: 'You write Thai answer choices for an English vocabulary quiz. Reply with JSON only, no explanation.' },
                            { role: 'user', content: `English word: "${card.English}"
Meaning in this card: "${correct}"
Part of speech: ${card.Type || 'Noun'}
Source: ${card.Source || 'General'}${card.SourceName ? ' (' + card.SourceName + ')' : ''}
Example in this context: ${context || 'not provided'}
Learner level: ${level}

Return exactly four Thai answer choices for the question "What does \"${card.English}\" mean?", as JSON {"options":["...","...","...","..."]}.
Rules:
- Exactly one choice is the correct meaning "${correct}" (write it exactly as given).
- The other three are wrong meanings, written in Thai only (no English letters, no romanization, no explanation).
- Each choice is 1-4 Thai words and close in length to the correct meaning.
- No choice may be a synonym, a paraphrase, or a part of the correct meaning.
- No duplicates and no empty strings.
${rule}` }
                        ]
                    })
                });
                if (!resp.ok) {
                    const body = await resp.text();
                    let detail = body;
                    try { detail = JSON.parse(body)?.error?.message || JSON.parse(body)?.message || body; } catch (_) {}
                    const reason = resp.status === 401 ? 'API Key Invalid or expired' :
                        resp.status === 403 ? 'API Key No permission to call this model' :
                        resp.status === 429 ? 'Call API Rate limited temporarily' :
                        `Typhoon API Answer HTTP ${resp.status}`;
                    throw new Error(`${reason}${detail ? `: ${String(detail).slice(0, 180)}` : ''}`);
                }
                const data = await resp.json();
                const content = String(data?.choices?.[0]?.message?.content || '');
                const cleanContent = content.replace(/```(?:json)?/gi, '').replace(/```/g, '').trim();
                const jsonText = cleanContent.match(/\{[\s\S]*\}/)?.[0];
                if (!jsonText) throw new Error('AI Response is not JSON (Options incomplete format)');
                const parsed = JSON.parse(jsonText);
                if (!Array.isArray(parsed.options)) throw new Error('AI Response has no option list');
                const lowerCorrect = correct.toLowerCase();
                const seen = new Set([lowerCorrect]);
                const wrong = [];
                for (const raw of parsed.options) {
                    const text = String(raw || '').replace(/\s+/g, ' ').trim();
                    if (!text || text.length > 60) continue;
                    if (/[A-Za-z]/.test(text)) continue;                                   // Thai choices only
                    const key = text.toLowerCase();
                    if (seen.has(key)) continue;
                    if (key.includes(lowerCorrect) || lowerCorrect.includes(key)) continue;  // near-synonym of the answer
                    seen.add(key);
                    wrong.push(text);
                    if (wrong.length === 3) break;
                }
                if (wrong.length === 3) return shuffleArray([correct, ...wrong]);
                throw new Error('AI Incomplete options sent 4 duplicate');
            } catch (e) {
                console.warn('Typhoon quiz option generation failed', e);
                if (e instanceof SyntaxError) throw new Error('Read answer JSON from AI Not Try starting Quiz again');
                if (e instanceof TypeError) throw new Error('Connect Typhoon API Not Check internet and permission');
                throw e;
            }
        }

                async function prepareQuizCards(pool, difficulty) {
            const useAi = APP.settings.aiProvider === 'typhoon' && !!APP.settings.typhoonApiKey;
            const results = new Array(pool.length).fill(null);
            const label = useAi ? 'AI writing choices' : 'Building quiz choices';
            const showProgress = pool.length > 3;
            let finished = 0;
            let aiFailures = 0;
            let cursor = 0;
            const worker = async () => {
                while (cursor < pool.length) {
                    const index = cursor++;
                    const word = pool[index];
                    let options = null;
                    if (useAi) {
                        try { options = await generateTyphoonQuizOptions(word, difficulty); }
                        catch (e) { aiFailures++; console.warn('AI choices fallback for', word && word.English, e); }
                    } else {
                        try { options = await buildSemanticQuizOptions(word, difficulty); }
                        catch (e) { console.warn('Semantic choices fallback for', word && word.English, e); }
                    }
                    results[index] = options;
                    finished++;
                    if (showProgress) showNotice(`${label} ${finished}/${pool.length}`, 'info', 900);
                }
            };
            await Promise.all(Array.from({ length: Math.min(4, pool.length) }, worker));
            if (useAi && aiFailures >= pool.length) showNotice('AI could not write choices, used your saved words instead', 'error', 6000);
            const cards = [];
            for (let i = 0; i < pool.length; i++) {
                const word = pool[i];
                const options = (Array.isArray(results[i]) && results[i].length >= 2) ? results[i] : buildLocalQuizOptions(word, difficulty);
                let correctIndex = options.findIndex(o => o === word.Thai);
                if (correctIndex === -1) {
                    console.warn('Correct meaning missing from options, rebuilding for', word.English);
                    options[Math.floor(Math.random() * options.length)] = word.Thai;
                    correctIndex = options.findIndex(o => o === word.Thai);
                }
                cards.push({ ...word, quizOptions: options, quizCorrectIndex: Math.max(0, correctIndex) });
            }
            return cards;
        }

        async function startVocabularyQuiz({ quick = false } = {}) {
            const selectedTypes = [...document.querySelectorAll('.quiz-type-cb:checked')].map(c => c.value);
            const selectedSources = [...document.querySelectorAll('.quiz-source-cb:checked')].map(c => c.value);
            const selectedNames = [...document.querySelectorAll('.quiz-source-name-cb:checked')].map(c => c.value);
            const types = quick || !selectedTypes.length ? [...new Set(APP.words.map(w => w.Type).filter(Boolean))] : selectedTypes;
            const sources = quick || !selectedSources.length ? [...new Set(APP.words.map(w => w.Source).filter(Boolean))] : selectedSources;
            const sourceNames = quick ? [] : selectedNames;
            const limit = parseInt(document.getElementById('quiz-limit-text').value) || 10;
            const difficulty = document.getElementById('quiz-difficulty-select')?.value || 'All';
            saveQuizSetupPrefs();
            let pool = APP.words.filter(w => types.includes(w.Type) && sources.includes(w.Source));
            if (sourceNames.length) pool = pool.filter(w => sourceNames.includes(w.SourceName));
            if (difficulty && difficulty !== 'All') pool = pool.filter(w => (w.Difficulty || 'A1') === difficulty);
            const onlyWrongCb = document.getElementById('quiz-only-wrong');
            const onlyWrong = APP._retryWrong || (onlyWrongCb && onlyWrongCb.checked);
            APP._retryWrong = false;
            if (onlyWrong) {
                const wrongIds = new Set(APP._lastQuizWrongWords || []);
                pool = pool.filter(w => wrongIds.has(w.id || w.English) || (Number(w.WrongCount || 0) > Number(w.CorrectCount || 0)));
                if (!pool.length) pool = APP.words.filter(w => (Number(w.WrongCount || 0) > 0));
            }
            if (!pool.length) { showNotice('No words match selected filters', 'error'); return; }
            pool = shuffleArray(pool).slice(0, quick ? Math.min(limit, pool.length) : limit);
            showNotice('Preparing options Quiz...', 'info');
            showTopLoader();
            let cards;
            try { cards = await prepareQuizCards(pool, difficulty); }
            catch (e) { hideTopLoader(); showNotice(`Quiz Option Failed: ${e.message || 'AI Failed to create options'}`, 'error', 7000); return; }
            hideTopLoader();
            APP.quizSession = { cards, currentIndex: 0, answeredIndices: new Set(), answerResults: {}, selectedAnswers: {}, correctCount: 0, isFlipped: false, isAnimating: false,
                isActive: true, difficulty };
            document.getElementById('quiz-setup-container').style.display = 'none';
            document.getElementById('module-quiz').classList.add('quiz-running');
            document.getElementById('active-quiz-frame').classList.remove('hidden');
            document.getElementById('quiz-summary-panel').classList.add('hidden');
            loadQuizCard(0);
            initLucide();
        }

        function quickVocabularyQuiz() {
            if (!loadQuizSetupPrefs()) {
                document.querySelectorAll('.quiz-type-cb,.quiz-source-cb,.quiz-source-name-cb').forEach(c => c.checked = true);
            } else restoreQuizSetupPrefs();
            startVocabularyQuiz({ quick: true });
        }

        function loadQuizCard(i) {
            const c = APP.quizSession.cards[i];
            if (!c) return;
            const quizCard = document.getElementById('quiz-3d-card');
            quizCard.classList.add('no-transition');
            quizCard.classList.remove('flipped', 'quiz-card-exit', 'answered-correct', 'answered-wrong');
            void quizCard.offsetHeight;
            quizCard.classList.remove('no-transition');
            document.getElementById('card-front-english').textContent = c.English;
            const pronEl = document.getElementById('card-pronunciation');
            if (pronEl) pronEl.textContent = '';
            document.getElementById('card-front-type').textContent = c.Type;
            document.getElementById('card-front-type').className =
                'px-2.5 py-1 text-[10px] rounded-lg font-semibold uppercase tracking-wider ' + (POS_COLORS[c.Type] ||
                    'pos-other');
            document.getElementById('card-front-source').textContent = c.Source || 'General';
            document.getElementById('card-back-thai').textContent = c.Thai;
            document.getElementById('card-back-sourcename').textContent = 'from: ' + (c.SourceName || c.Source);
            document.getElementById('card-back-frequency').textContent = 'Frequency: ' + normalizeFrequency(c.Frequency);
            document.getElementById('quiz-counter-text').textContent = `Word ${i+1} from ${APP.quizSession.cards.length}`;
            renderQuizOptions(c);
            APP.quizSession.isFlipped = false;
            renderQuizProgressBar();
            // Auto-speak the word when a new flash card appears.
            setTimeout(() => { try { speakWord(); } catch (_) {} }, 150);
            // Fetch and show pronunciation (IPA) for the current word.
            const wordForPron = c.English;
            fetchPronunciation(wordForPron).then(pron => {
                const el = document.getElementById('card-pronunciation');
                if (el && document.getElementById('card-front-english')?.textContent === wordForPron) el.textContent = pron || '';
            });
        }

        function renderQuizOptions(card) {
            const box = document.getElementById('quiz-options-grid');
            if (!box) return;
            const keys = ['1', '2', '3', '4'];
            box.innerHTML = (card.quizOptions || buildFallbackQuizOptions(card)).map((option, index) => `
                <button type="button" data-action="quiz-answer" data-option-index="${index}" class="quiz-option-btn">
                    <span class="quiz-option-key">${keys[index]}</span>
                    <span class="quiz-option-text">${escapeHTML(option)}</span>
                </button>
            `).join('');
        }

        function renderQuizProgressBar() {
            const bar = document.getElementById('quiz-progress-story-bar');
            bar.innerHTML = APP.quizSession.cards.map((_, i) =>
                `<div class="flex-1 h-full rounded-full ${APP.quizSession.answeredIndices.has(i)?'bg-purple-500':'bg-slate-300 dark:bg-slate-600'}"></div>`
                ).join('');
        }

        function flipActiveQuizCard() { document.getElementById('quiz-3d-card').classList.toggle('flipped');
            APP.quizSession.isFlipped = !APP.quizSession.isFlipped; }

        function nextQuizCard() { APP.quizSession.currentIndex = (APP.quizSession.currentIndex + 1) % APP.quizSession.cards
                .length;
            loadQuizCard(APP.quizSession.currentIndex); }

        function prevQuizCard() { APP.quizSession.currentIndex = (APP.quizSession.currentIndex - 1 + APP.quizSession.cards
                .length) % APP.quizSession.cards.length;
            loadQuizCard(APP.quizSession.currentIndex); }

        function recordQuizAnswer(optionIndex, event) {
            if (event) event.stopPropagation();
            const index = APP.quizSession.currentIndex;
            if (APP.quizSession.answeredIndices.has(index) || APP.quizSession.isAnimating) return;
            const activeCard = APP.quizSession.cards[index];
            const correct = Number(optionIndex) === Number(activeCard.quizCorrectIndex);
            APP.quizSession.isAnimating = true;
            APP.quizSession.answeredIndices.add(index);
            APP.quizSession.answerResults[index] = !!correct;
            APP.quizSession.selectedAnswers[index] = Number(optionIndex);
            if (correct) APP.quizSession.correctCount++;
            if (activeCard) {
                activeCard.LastReviewed = new Date().toLocaleString('th-TH');
                activeCard.CorrectCount = Number(activeCard.CorrectCount || 0) + (correct ? 1 : 0);
                activeCard.WrongCount = Number(activeCard.WrongCount || 0) + (correct ? 0 : 1);
                const realWord = APP.words.find(w => w.id === activeCard.id);
                if (realWord) Object.assign(realWord, {
                    LastReviewed: activeCard.LastReviewed,
                    CorrectCount: activeCard.CorrectCount,
                    WrongCount: activeCard.WrongCount
                });
                scheduleReviewForWord(realWord || activeCard, correct);
            }
            document.querySelectorAll('.quiz-option-btn').forEach((btn, i) => {
                btn.disabled = true;
                btn.classList.toggle('selected', i === Number(optionIndex));
                btn.classList.toggle('correct', i === Number(activeCard.quizCorrectIndex));
                btn.classList.toggle('wrong', i === Number(optionIndex) && !correct);
            });
            const card = document.getElementById('quiz-3d-card');
            card.classList.add('flipped', correct ? 'answered-correct' : 'answered-wrong');
            APP.quizSession.isFlipped = true;
            renderQuizProgressBar();
            setTimeout(() => {
                card.classList.add('quiz-card-exit');
                setTimeout(() => {
                    APP.quizSession.isAnimating = false;
                    if (APP.quizSession.answeredIndices.size >= APP.quizSession.cards.length) finishQuiz();
                    else nextQuizCard();
                }, 360);
            }, 720);
        }

        function finishQuiz() {
            APP.quizSession.isActive = false;
            document.getElementById('active-quiz-frame').classList.add('hidden');
            document.getElementById('quiz-summary-panel').classList.remove('hidden');
            document.getElementById('summary-score-value').textContent =
                `${APP.quizSession.correctCount} / ${APP.quizSession.cards.length}`;
            APP.quizHistory.push({ date: new Date().toLocaleString('th-TH'), score: APP.quizSession.correctCount,
                total: APP.quizSession.cards.length, percent: Math.round(APP.quizSession.correctCount / APP.quizSession
                    .cards.length * 100), details: APP.quizSession.cards.map((c, i) => ({ word: c.English, result: APP
                        .quizSession.answerResults[i] ? 'correct' : 'incorrect' })) });
            APP._lastQuizWrongWords = APP.quizSession.cards.filter((c, i) => !APP.quizSession.answerResults[i]).map(c => c.id || c.English);
            saveToStorage();
            try { renderHistoryTable(); } catch (_) {}
            try { autoSyncToServer(); } catch (_) {}
        }

        function startWrongAgainQuiz() {
            APP._retryWrong = true;
            const cb = document.getElementById('quiz-only-wrong');
            if (cb) cb.checked = true;
            try { startVocabularyQuiz(); } catch (e) { APP._retryWrong = false; showNotice('Cannot start quiz', 'error'); }
        }

        function renderHistoryTable() {
            const tbody = document.getElementById('history-table-body');
            tbody.innerHTML = APP.quizHistory.length ? [...APP.quizHistory].reverse().map(h => `
                <tr class="hover:bg-white/10"><td class="p-4 text-xs">${h.date}</td><td class="p-4 text-center">${h.score}/${h.total}</td><td class="p-4 text-center"><span class="px-2 py-0.5 rounded-full text-[10px] ${h.percent>=70?'bg-emerald-500/20 text-emerald-600':h.percent>=40?'bg-amber-500/20 text-amber-600':'bg-rose-500/20 text-rose-600'}">${h.percent}%</span></td><td class="p-4"><div class="flex flex-nowrap gap-x-2 overflow-x-auto whitespace-nowrap">${(Array.isArray(h.details)?h.details:[]).map(d=>`<span class="text-xs font-semibold flex-shrink-0 ${d.result==='correct'?'text-emerald-600 dark:text-emerald-400':'text-rose-600 dark:text-rose-400'}">${escapeHTML(d.word)} ${d.result==='correct'?'✔':'✘'}</span>`).join('')}</div></td></tr>`)
                .join('') : '<tr><td colspan="4" class="p-12 text-center text-slate-400">No history</td></tr>';
            document.getElementById('history-empty-state').classList.toggle('hidden', APP.quizHistory.length > 0);
        }

        function clearQuizHistory() { APP.quizHistory = [];
            saveToStorage();
            renderHistoryTable(); }

        function switchMediaGroupFilter(f) { APP.mediaGroupFilter = f;
            const labelMap = { all: 'All', Movie: 'Movie', Song: 'Song', Book: 'Book', Other: 'Other' };
            document.querySelectorAll('.media-group-tab').forEach(b => {
                const label = b.textContent.trim();
                const selected = label === (labelMap[f] || f);
                b.classList.toggle('active', selected);
                b.classList.toggle('bg-white', selected);
                b.classList.toggle('dark:bg-slate-800', selected);
            });
            renderMediaGrid(); }

        function renderMediaGrid() {
            const grid = document.getElementById('media-grid');
            const map = {};
            APP.words.forEach(w => {
                const name = w.SourceName || 'Unknown', src = w.Source || 'General';
                const k = name + '|||' + src;
                if (!map[k]) map[k] = { sourceName: name, source: src, count: 0 };
                map[k].count++;
            });
            let entries = Object.values(map);
            if (APP.mediaGroupFilter !== 'all') entries = entries.filter(e => e.source === APP.mediaGroupFilter || (APP
                .mediaGroupFilter === 'Other' && !['Movie', 'Song', 'Book'].includes(e.source)));
            grid.innerHTML = entries.map(e => {
                const img = APP.images.find(i => i.sourceName === e.sourceName && i.source === e.source);
                const payload = encodeURIComponent(JSON.stringify(e));
                const title = escapeHTML(e.sourceName || 'Unknown');
                const sourceText = escapeHTML(e.source || 'General');
                const imageUrl = img ? escapeAttr(normalizeImageUrl(img.imageUrl)) : '';
                return `<button type="button" onclick="openMediaDetailFromPayload(this.dataset.payload)" data-payload="${payload}" aria-label="Details ${escapeAttr(title)}" class="media-source-card mx-auto text-left rounded-2xl overflow-hidden shadow-md hover:shadow-xl cursor-pointer group bg-transparent border-0 p-0" style="width:100%;max-width:150px">
                    <div class="media-cover-frame h-48 relative flex items-center justify-center">
                        ${imageUrl?`<img src="${imageUrl}" referrerpolicy="no-referrer" loading="lazy" class="media-cover-img absolute inset-0 w-full h-full object-cover" onload="this.nextElementSibling.style.display='none'" onerror="this.style.display='none'">`:''}
                        <i data-lucide="${e.source==='Movie'?'film':e.source==='Song'?'music':e.source==='Book'?'book-open':'book-open'}" class="media-cover-fallback w-8 h-8 text-white/70 z-10"></i>
                        <span class="absolute top-2 right-2 px-2 py-0.5 bg-black/30 text-white text-[10px] rounded-lg z-20">${e.count} Word</span>
                    </div>
                    <div class="media-cover-caption p-2.5"><h4 class="font-semibold text-xs text-slate-800 dark:text-slate-100 truncate">${title}</h4><span class="text-[10px] text-slate-500 dark:text-slate-400">${sourceText}</span></div>
                </button>`;
            }).join('');
            document.getElementById('media-empty-state').classList.toggle('hidden', entries.length > 0);
            initLucide();
        }

        function getWordsForMedia(entry) {
            if (!entry) return [];
            return APP.words.filter(w => sameMedia(w, entry));
        }

        function openMediaDetailFromPayload(payload) {
            try { openMediaDetail(JSON.parse(decodeURIComponent(payload))); }
            catch (e) { showNotice('Cannot open media details', 'error'); }
        }

        function upscaleItunesArtwork(url) {
            return String(url || '').replace(/\/\d+x\d+bb\./, '/600x600bb.');
        }

        async function fetchJson(url) {
            const resp = await fetch(url);
            if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
            return resp.json();
        }

        // Wikipedia gives a free, key-less fallback for every category (films, games, songs, books, anything).
        async function searchWikipediaCovers(sourceName, source) {
            const isThai = /[\u0E00-\u0E7F]/.test(sourceName);
            const hints = { Movie: 'film', Song: 'song', Book: 'novel', Game: 'video game' };
            const term = encodeURIComponent(isThai ? sourceName : `${sourceName} ${hints[source] || ''}`.trim());
            const host = isThai ? 'th' : 'en';
            const data = await fetchJson(`https://${host}.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${term}&gsrlimit=6&prop=pageimages&piprop=thumbnail&pithumbsize=500&format=json&origin=*`);
            return Object.values(data?.query?.pages || {})
                .filter(p => p.thumbnail?.source)
                .sort((x, y) => (x.index || 0) - (y.index || 0))
                .map(p => ({ imageUrl: p.thumbnail.source, title: p.title, provider: 'Wikipedia', externalId: String(p.pageid) }));
        }

        async function searchItunesCovers(query, params) {
            const data = await fetchJson(`https://itunes.apple.com/search?term=${query}&limit=5&${params}`);
            return (data.results || []).filter(x => x.artworkUrl100).map(x => ({
                imageUrl: upscaleItunesArtwork(x.artworkUrl100),
                title: x.collectionName || x.trackName || x.trackCensoredName || '',
                provider: 'iTunes Search',
                externalId: String(x.collectionId || x.trackId || x.artistId || '')
            }));
        }

        async function searchBookCovers(query, sourceName) {
            const [ol, gb] = await Promise.allSettled([
                fetchJson(`https://openlibrary.org/search.json?title=${query}&fields=key,title,cover_i&limit=5`).then(data =>
                    (data.docs || []).filter(x => x.cover_i).map(x => ({
                        imageUrl: `https://covers.openlibrary.org/b/id/${x.cover_i}-L.jpg`,
                        title: x.title || sourceName, provider: 'Open Library', externalId: String(x.key || x.cover_i) }))),
                fetchJson(`https://www.googleapis.com/books/v1/volumes?q=intitle:${query}&maxResults=5`).then(data =>
                    (data.items || []).filter(x => x.volumeInfo?.imageLinks?.thumbnail).map(x => ({
                        imageUrl: normalizeImageUrl(x.volumeInfo.imageLinks.thumbnail),
                        title: x.volumeInfo.title || sourceName, provider: 'Google Books', externalId: String(x.id || '') })))
            ]);
            return [ol, gb].flatMap(r => r.status === 'fulfilled' ? r.value : (console.warn('Book cover search failed', r.reason), []));
        }

        async function searchCoverCandidates(source, sourceName) {
            const name = String(sourceName || '').trim();
            if (!name) return [];
            const query = encodeURIComponent(name);
            const jobs = [];
            if (source === 'Book') jobs.push(searchBookCovers(query, name));
            else if (source === 'Song') jobs.push(searchItunesCovers(query, 'media=music&entity=album'));
            else if (source === 'Movie') {
                jobs.push(searchItunesCovers(query, 'media=movie'));
                jobs.push(searchItunesCovers(query, 'media=tvShow&entity=tvSeason'));
            } else if (source === 'Game') jobs.push(searchItunesCovers(query, 'media=software'));
            jobs.push(searchWikipediaCovers(name, source));          // fallback for every category
            const settled = await Promise.allSettled(jobs);
            const lists = settled.map(r => r.status === 'fulfilled' ? r.value : (console.warn('Cover search failed', r.reason), []));
            if (settled.every(r => r.status === 'rejected')) throw new Error('all cover providers failed');
            // round-robin between providers so the choices are varied, then de-duplicate
            const merged = [];
            for (let i = 0; merged.length < 40 && lists.some(l => i < l.length); i++) lists.forEach(l => { if (l[i]) merged.push(l[i]); });
            return [...new Map(merged.map(x => [x.imageUrl, x])).values()].slice(0, 6);
        }

        function ensureMediaCoverCandidateBox() {
            let box = document.getElementById('media-cover-candidate-list');
            if (box) return box;
            const wordPanel = document.querySelector('#media-detail-modal .media-words-panel');
            if (!wordPanel?.parentElement) return null;
            box = document.createElement('div');
            box.id = 'media-cover-candidate-list';
            box.className = 'media-cover-candidate-list hidden';
            box.setAttribute('aria-live', 'polite');
            wordPanel.insertAdjacentElement('beforebegin', box);
            return box;
        }

        function showMediaCoverCandidates(candidates) {
            const box = ensureMediaCoverCandidateBox();
            if (!box) return;
            window._mediaCoverCandidates = candidates.slice(0, 6);
            box.classList.remove('hidden');
            box.innerHTML = `<strong class="block text-xs mb-2">Select cover</strong><div class="media-cover-candidate-grid">${window._mediaCoverCandidates.map((candidate, index) => `
                <button type="button" class="media-cover-candidate" data-action="choose-media-cover" data-cover-index="${index}" title="Select ${escapeAttr(candidate.title || 'Cover')} from ${escapeAttr(candidate.provider || '')}">
                    <img src="${escapeAttr(normalizeImageUrl(candidate.imageUrl))}" alt="${escapeAttr(candidate.title || 'Cover')}" referrerpolicy="no-referrer" loading="lazy" onerror="this.closest('.media-cover-candidate').style.display='none'">
                    <span>${escapeHTML(candidate.title || `Options ${index + 1}`)}</span><small>${escapeHTML(candidate.provider || '')}</small>
                </button>`).join('')}</div>`;
        }

        function chooseMediaCover(index) {
            const candidate = window._mediaCoverCandidates?.[index];
            const entry = window._currentMediaEntry;
            if (!candidate || !entry) return;
            const image = { source: entry.source, sourceName: entry.sourceName, ...candidate, imageUrl: normalizeImageUrl(candidate.imageUrl) };
            const old = APP.images.find(i => i.source === entry.source && i.sourceName === entry.sourceName);
            if (old) Object.assign(old, image); else APP.images.push(image);
            document.getElementById('media-edit-imageurl').value = image.imageUrl;
            const poster = document.getElementById('media-modal-poster-img');
            poster.style.display = '';
            poster.onerror = () => { poster.classList.add('hidden'); document.getElementById('media-modal-poster-fallback').classList.remove('hidden'); };
            poster.onload = () => { poster.classList.remove('hidden'); document.getElementById('media-modal-poster-fallback').classList.add('hidden'); };
            poster.src = image.imageUrl;
            saveToStorage();
            renderMediaGrid();
            document.getElementById('media-cover-candidate-list')?.classList.add('hidden');
            showNotice('Cover saved', 'success');
        }

        async function autoSearchMediaCover() {
            const entry = window._currentMediaEntry;
            if (!entry || !entry.sourceName) return showNotice('No source name to search', 'error');
            showNotice('Searching for cover...', 'info');
            try {
                const candidates = await searchCoverCandidates(entry.source, entry.sourceName);
                if (!candidates.length) return showNotice('No cover from Open Library / Google Books / iTunes', 'error', 4500);
                showMediaCoverCandidates(candidates);
                showNotice(`Cover found ${candidates.length} Options Select the image you want`, 'success', 4000);
            } catch (e) {
                console.warn('Cover search failed', e);
                showNotice('Cover search failed', 'error');
            }
        }

        // Fire-and-forget: fetch a cover for a newly used source name (skips General and sources that already have one).
        function autoCoverForNewSource(source, sourceName) {
            if (!sourceName || source === 'General') return;
            saveCoverForSource(source, sourceName, true).then(r => { if (r) renderMediaGrid(); }).catch(() => {});
        }

        async function saveCoverForSource(source, sourceName, silent = false) {
            if (!sourceName) return null;
            try {
                const exists = APP.images.find(i => i.sourceName === sourceName && i.source === source && i.imageUrl);
                if (exists) return exists;
                const candidates = await searchCoverCandidates(source, sourceName);
                if (!candidates.length) return null;
                const first = { ...candidates[0], imageUrl: normalizeImageUrl(candidates[0].imageUrl) };
                const existing = APP.images.find(i => i.sourceName === sourceName && i.source === source);
                if (existing) Object.assign(existing, first);
                else APP.images.push({ source, sourceName, ...first });
                saveToStorage();
                if (!silent) renderMediaGrid();
                return first;
            } catch (e) {
                console.warn('Auto cover save failed', e);
                return null;
            }
        }

        function openMediaDetail(e) {
            e = e || {};
            e.words = Array.isArray(e.words) ? e.words : [];
            e.sourceName = e.sourceName || 'Unknown';
            e.source = e.source || 'General';
            window._currentMediaEntry = e;
            window._mediaWordsPage = 1;
            document.getElementById('media-detail-name').textContent = e.sourceName;
            document.getElementById('media-detail-name').style.color = APP.accentLight;
            document.getElementById('media-detail-artist').textContent = `${getWordsForMedia(e).length} Vocabulary`;
            document.getElementById('media-detail-platform').textContent = e.source;
            const img = APP.images.find(i => i.sourceName === e.sourceName && i.source === e.source);
            document.getElementById('media-edit-source-name').value = e.sourceName;
            document.getElementById('media-edit-imageurl').value = img ? normalizeImageUrl(img.imageUrl) : '';
            document.getElementById('media-edit-source').value = e.source;
            const poster = document.getElementById('media-modal-poster-img');
            if (img && img.imageUrl) { poster.src = normalizeImageUrl(img.imageUrl);
                poster.style.display = '';
                poster.classList.remove('hidden');
                document.getElementById('media-modal-poster-fallback').classList.add('hidden'); } else { poster.classList
                    .add('hidden');
                document.getElementById('media-modal-poster-fallback').classList.remove('hidden'); }
            document.getElementById('media-cover-candidate-list')?.classList.add('hidden');
            document.getElementById('media-poster-container').className = (e.source === 'Movie' || e.source === 'Book') ?
                'w-32 h-48 bg-white/10 rounded-xl overflow-hidden shadow flex-shrink-0' :
                'w-32 h-32 bg-white/10 rounded-xl overflow-hidden shadow flex-shrink-0';
            const modal = document.getElementById('media-detail-modal');
            modal.classList.remove('hidden');
            modal.style.display = 'flex';
            renderMediaDetailWords();
            initLucide();
        }

        function closeMediaDetailModal() { const modal = document.getElementById('media-detail-modal'); modal.classList.add('hidden'); modal.style.display = ''; }

        function updateMediaSourceType() {
            const newSource = document.getElementById('media-edit-source').value;
            const entry = window._currentMediaEntry;
            if (!entry) return;
            APP.words.forEach(w => { if (sameMedia(w, entry)) w.Source = newSource; });
            const img = APP.images.find(i => i.sourceName === entry.sourceName && i.source === entry.source);
            if (img) img.source = newSource;
            entry.source = newSource;
            saveToStorage();
            document.getElementById('media-poster-container').className = (newSource === 'Movie' || newSource === 'Book') ?
                'w-32 h-48 bg-white/10 rounded-xl overflow-hidden shadow flex-shrink-0' :
                'w-32 h-32 bg-white/10 rounded-xl overflow-hidden shadow flex-shrink-0';
            renderMediaGrid();
            renderMediaDetailWords();
        }

        function saveMediaSourceName() {
            const newName = document.getElementById('media-edit-source-name').value.trim();
            const entry = window._currentMediaEntry;
            if (!entry || !newName) return;
            APP.words.forEach(w => { if (sameMedia(w, entry)) w.SourceName = newName; });
            APP.images.forEach(i => { if (i.sourceName === entry.sourceName && i.source === entry.source) i.sourceName = newName; });
            entry.sourceName = newName;
            document.getElementById('media-detail-name').textContent = newName;
            saveToStorage();
            renderMediaGrid();
            renderMediaDetailWords();
        }

        function saveMediaImageUrl() {
            const url = normalizeImageUrl(document.getElementById('media-edit-imageurl').value);
            document.getElementById('media-edit-imageurl').value = url;
            const entry = window._currentMediaEntry;
            if (!entry) return;
            const existing = APP.images.find(i => i.sourceName === entry.sourceName && i.source === entry.source);
            if (existing) existing.imageUrl = url;
            else APP.images.push({ source: entry.source, sourceName: entry.sourceName, imageUrl: url });
            saveToStorage();
            const poster = document.getElementById('media-modal-poster-img');
            if (url) { poster.style.display = '';
                poster.src = url;
                poster.classList.remove('hidden');
                document.getElementById('media-modal-poster-fallback').classList.add('hidden'); }
            else { poster.removeAttribute('src');
                poster.classList.add('hidden');
                document.getElementById('media-modal-poster-fallback').classList.remove('hidden'); }
            renderMediaGrid();
        }

        function renderMediaDetailWords() {
            const list = document.getElementById('media-word-list');
            if (!list || !window._currentMediaEntry) return;
            const words = getWordsForMedia(window._currentMediaEntry);
            const pageSize = 20;
            const totalPages = Math.max(1, Math.ceil(words.length / pageSize));
            window._mediaWordsPage = Math.min(Math.max(1, window._mediaWordsPage || 1), totalPages);
            const start = (window._mediaWordsPage - 1) * pageSize;
            const pageWords = words.slice(start, start + pageSize);
            list.innerHTML = pageWords.length ? `<div class="overflow-x-auto"><table class="w-full text-left border-collapse text-xs"><thead class="bg-slate-200/30 dark:bg-slate-800/20 text-xs font-semibold text-slate-600 dark:text-slate-300 border-b border-slate-200/50 dark:border-slate-800/50"><tr><th class="p-2">Vocabulary</th><th class="p-2">Translation</th><th class="p-2">Type</th><th class="p-2">Source</th><th class="p-2 text-center">Frequent</th><th class="p-2 text-center">Manage</th></tr></thead><tbody>${pageWords.map(w => `<tr class="hover:bg-white/10 dark:hover:bg-slate-800/30 border-b border-slate-200/30 dark:border-slate-800/30"><td class="p-2 font-semibold text-slate-800 dark:text-slate-100">${escapeHTML(w.English)}</td><td class="p-2 text-slate-700 dark:text-slate-200">${escapeHTML(w.Thai || '-')}</td><td class="p-2"><span class="px-2 py-0.5 rounded-lg text-[10px] font-semibold ${POS_COLORS[w.Type] || 'pos-other'}">${escapeHTML(w.Type || 'Noun')}</span></td><td class="p-2"><span class="px-2 py-0.5 rounded-lg text-[10px] font-semibold ${SRC_COLORS[w.Source] || 'src-general'}">${escapeHTML(w.Source || 'General')}</span></td><td class="p-2 text-center"><span class="text-[10px] px-2 py-0.5 rounded-full bg-white/20 text-slate-600 dark:text-slate-400">${escapeHTML(normalizeFrequency(w.Frequency))}</span></td><td class="p-2 text-center"><button type="button" data-action="edit-word" data-word-id="${escapeAttr(w.id)}" class="p-1.5 hover:bg-purple-100 dark:hover:bg-purple-950/50 rounded-lg text-purple-500" title="Edit"><i data-lucide="pencil" class="w-3.5 h-3.5"></i></button></td></tr>`).join('')}</tbody></table></div>` : '<div class="text-xs text-slate-500 dark:text-slate-400 text-center py-4">No words from this media yet</div>';
            document.getElementById('media-words-page-label').textContent = `${window._mediaWordsPage} / ${totalPages}`;
            document.getElementById('media-detail-artist').textContent = `${words.length} Vocabulary`;
            initLucide();
        }

        function nextMediaWordsPage() {
            if (!window._currentMediaEntry) return;
            const total = Math.max(1, Math.ceil(getWordsForMedia(window._currentMediaEntry).length / 20));
            window._mediaWordsPage = Math.min(total, (window._mediaWordsPage || 1) + 1);
            renderMediaDetailWords();
        }

        function prevMediaWordsPage() {
            window._mediaWordsPage = Math.max(1, (window._mediaWordsPage || 1) - 1);
            renderMediaDetailWords();
        }

        function addWordFromCurrentMedia() {
            const entry = window._currentMediaEntry;
            if (!entry) return showQuickAddModal();
            showQuickAddModal({ source: entry.source, sourceName: entry.sourceName });
        }

        async function processMediaBulkImport() {
            const entry = window._currentMediaEntry;
            if (!entry) return showNotice('No media selected', 'error');
            const textarea = document.getElementById('media-add-words-textarea');
            const lines = (textarea?.value || '').trim().split(/[\n,;]+/).filter(Boolean);
            if (!lines.length) return showNotice('Enter at least one word', 'error');
            const source = entry.source || 'General';
            const sourceName = entry.sourceName || '';
            for (const word of lines) {
                const result = await getTranslation(word);
                const existing = APP.words.find(w => w.English.toLowerCase() === word.toLowerCase());
                if (existing) {
                    existing.Frequency = normalizeFrequency(existing.Frequency) + 1;
                    existing.Source = source;
                    existing.Difficulty = autoDetectCEFR(existing.English);
                    if (sourceName) existing.SourceName = sourceName;
                } else {
                    APP.words.push({
                        id: generateId(), English: word, Thai: result.thai, Type: result.pos || autoDetectPOS(word),
                        Frequency: 1, Source: source, SourceName: sourceName, Color: getNextColor(), Date: getTodayDate(),
                        Status: 'active', AiExplanation: result.explanation || '', ExampleSentence: result.example || '',
                        Difficulty: autoDetectCEFR(word)
                    });
                }
            }
            saveToStorage();
            if (textarea) textarea.value = '';
            renderMediaDetailWords();
            renderMediaGrid();
            refreshWordsTable();
            showNotice('Words imported', 'success');
        }

        function renderAnalytics() {
            document.getElementById('stat-total-words').textContent = APP.words.length + ' Word';
            document.getElementById('stat-mastered-words').textContent = APP.words.filter(w => w.Status === 'mastered')
                .length + ' Word';
            document.getElementById('stat-review-words').textContent = APP.words.filter(w => w.Status !== 'mastered')
                .length + ' Word';
            const monthly = {};
            APP.words.forEach(w => { const m = (w.Date || '').substring(0, 7); if (m) monthly[m] = (monthly[m] || 0) +
                1; });
            const max = Math.max(1, ...Object.values(monthly));
            document.getElementById('monthly-chart-container').innerHTML = Object.entries(monthly).sort().map(([m, c]) =>
                `<div class="flex flex-col items-center gap-1 flex-1"><span class="text-[10px] text-slate-500">${c}</span><div class="w-full bg-gradient-to-t from-purple-500 to-indigo-400 rounded-t-md" style="height:${c/max*180}px"></div><span class="text-[9px] text-slate-500">${m}</span></div>`
                ).join('');
            const yearly = {};
            APP.words.forEach(w => { const y = (w.Date || '').substring(0, 4); if (y) yearly[y] = (yearly[y] || 0) + 1; });
            const ymax = Math.max(1, ...Object.values(yearly));
            const yearlyEl = document.getElementById('yearly-chart-container');
            if (yearlyEl) yearlyEl.innerHTML = Object.entries(yearly).sort().map(([y, c]) =>
                `<div class="flex flex-col items-center gap-1 flex-1"><span class="text-[10px] text-slate-500">${c}</span><div class="w-full bg-gradient-to-t from-indigo-500 to-purple-400 rounded-t-md" style="height:${c/ymax*180}px"></div><span class="text-[9px] text-slate-500">${y}</span></div>`
                ).join('');
            const typeCount = {};
            APP.words.forEach(w => { typeCount[w.Type || 'Other'] = (typeCount[w.Type || 'Other'] || 0) + 1; });
            const total = APP.words.length || 1;
            document.getElementById('chart-legend-container').innerHTML = Object.entries(typeCount).map(([t, c]) =>
                `<span class="flex items-center gap-1 text-slate-600"><span class="w-2.5 h-2.5 rounded-full bg-purple-500"></span> ${t} (${Math.round(c/total*100)}%)</span>`
                ).join('');
            document.getElementById('main-vocab-proportion').textContent = Object.entries(typeCount).sort((a, b) => b[1] -
                a[1])[0]?.[0] || 'Noun';
        }

        // ===== [Edit item 6 & 7] Auto Sync + Pull data from Server + Update status Online Mode =====
        async function autoSyncToServer() {
            if (!APP.settings.gasUrl || APP._suspendSync) return false;
            try {
                const resp = await fetch(APP.settings.gasUrl, {
                    method: 'POST',
                    body: JSON.stringify({
                        words: APP.words.map(w => ({
                            id: w.id, en: w.English, th: w.Thai, type: w.Type, source: w.Source, sourceName: w.SourceName,
                            status: w.Status, date: w.Date, color: w.Color, frequency: w.Frequency,
                            contextSentence: w.ContextSentence, sceneNote: w.SceneNote, aiExplanation: w.AiExplanation,
                            exampleSentence: w.ExampleSentence, difficulty: w.Difficulty, reviewDueDate: w.ReviewDueDate,
                            masteryLevel: w.MasteryLevel, correctCount: w.CorrectCount, wrongCount: w.WrongCount,
                            lastReviewed: w.LastReviewed
                        })),
                        config: {
                            username: APP.settings.username,
                            sysName: APP.settings.systemName,
                            darkTheme: APP.darkMode,
                            TranslationSystem: APP.settings.aiProvider === 'typhoon' ? 'Typhoon AI' : 'Google Translate'
                        },
                        images: APP.images,
                        metadata: APP.metadata,
                        quizHistory: APP.quizHistory,
                    })
                });
                if (resp.ok) {
                    APP.lastSyncTime = new Date().toLocaleString('th-TH');
                    APP.isOnlineMode = true;
                    updateStatusLabel();
                    saveToStorage({ scheduleSync: false });
                    console.log('✅ Auto Sync Success');
                    return true;
                }
            } catch (e) {
                console.warn('⚠️ Auto Sync Failed (network error):', e);
            }
            return false;
        }

        async function pullFromSheet(options = {}) {
            showTopLoader();
            if (!APP.settings.gasUrl) {
                if (!options.silent) showNotice('No GAS URL set', 'error');
                hideTopLoader();
                return false;
            }
            APP._suspendSync = true;
            try {
                const r = await fetch(APP.settings.gasUrl);
                const rawText = await r.text();
                console.log('[pullFromSheet] HTTP', r.status, rawText.slice(0, 300));
                if (!r.ok) {
                    if (!options.silent) showNotice('Cannot reach server (HTTP ' + r.status + ')', 'error');
                    return false;
                }
                let d;
                try { d = JSON.parse(rawText); } catch (e) {
                    console.error('[pullFromSheet] JSON parse failed:', e, rawText.slice(0, 500));
                    if (!options.silent) showNotice('Server returned non-JSON response', 'error');
                    return false;
                }
                if (d && d.error) {
                    if (!options.silent) showNotice('Server error: ' + d.error, 'error');
                    return false;
                }
                const words = Array.isArray(d) ? d : (d && (d.words || d.data || d.items)) || [];
                if (words.length) {
                    APP.words = words.map(normalizeWordRecord);
                } else {
                    console.warn('[pullFromSheet] no words in response', d);
                }
                if (d && d.config) {
                    const cfg = Object.assign({}, d.config);
                    delete cfg.geminiApiKey;
                    APP.settings = {
                        ...APP.settings,
                        username: cfg.username || cfg.Username || APP.settings.username,
                        systemName: cfg.systemName || cfg.sysName || cfg.SysName || APP.settings.systemName,
                        theme: cfg.theme || APP.settings.theme,
                        aiProvider: APP.settings.aiProvider,
                        typhoonApiKey: APP.settings.typhoonApiKey,
                        gasUrl: APP.settings.gasUrl
                    };
                }
                if (d && d.images) APP.images = d.images;
                if (d && d.metadata) APP.metadata = d.metadata;
                if (Array.isArray(d && d.quizHistory) && d.quizHistory.length) APP.quizHistory = d.quizHistory;
                APP.lastSyncTime = new Date().toLocaleString('en-US');
                APP.isOnlineMode = true;
                updateStatusLabel();
                saveToStorage({ scheduleSync: false });
                refreshWordsTable();
                renderMediaGrid();
                renderAnalytics();
                const gasInput = document.getElementById('settings-gas-url');
                const usernameInput = document.getElementById('settings-username');
                const authGasInput = document.getElementById('auth-gas-url');
                if (gasInput) gasInput.value = APP.settings.gasUrl || '';
                if (usernameInput) usernameInput.value = APP.settings.username || '';
                if (authGasInput) authGasInput.value = APP.settings.gasUrl || '';
                if (!words.length) {
                    if (!options.silent) showNotice('Pulled 0 words from sheet', 'info');
                } else {
                    if (!options.silent) showNotice('Pulled ' + words.length + ' words', 'success');
                }
                return true;
            } catch (e) {
                console.warn('Pull from sheet failed:', e);
                if (!options.silent) showNotice('Connection failed', 'error');
            } finally {
                APP._suspendSync = false;
                hideTopLoader();
            }
            return false;
        }

        function getCustomThemeColors() {
            return {
                bg: document.getElementById('custom-theme-bg')?.value || '#1E0A55',
                main: document.getElementById('custom-theme-main')?.value || '#633FFB',
                sub: document.getElementById('custom-theme-sub')?.value || '#3E23C9',
            };
        }

        function setCustomThemeInputs(colors) {
            if (!colors) return;
            const bg = document.getElementById('custom-theme-bg');
            const main = document.getElementById('custom-theme-main');
            const sub = document.getElementById('custom-theme-sub');
            if (bg) bg.value = colors.bg || bg.value;
            if (main) main.value = colors.main || main.value;
            if (sub) sub.value = colors.sub || sub.value;
        }

        function applyCustomThemeColors(persist = true) {
            const colors = getCustomThemeColors();
            APP.customThemes = APP.customThemes || [null, null, null];
            APP.theme = 'custom-active';
            // apply via temporary theme object by calling applyTheme with a pseudo name won't work; do inline
            APP.accentColor = colors.main;
            APP.accentLight = colors.sub;
            APP.darkMode = isDarkBg(colors.bg);
            const root = document.documentElement.style;
            root.setProperty('--theme-bg', colors.bg);
            root.setProperty('--theme-main', colors.main);
            root.setProperty('--theme-sub', colors.sub);
            const dark = APP.darkMode;
            const k = {
                p: colors.main,
                pC: mixHex(colors.main, dark ? '#000000' : '#ffffff', dark ? 0.72 : 0.86),
                s: colors.sub,
                t: colors.sub,
                e: colors.sub,
                sf: mixHex(colors.bg, '#ffffff', dark ? 0.05 : 0.80),
                sf1: mixHex(colors.bg, '#ffffff', dark ? 0.08 : 0.60),
                sf2: mixHex(colors.bg, '#ffffff', dark ? 0.12 : 0.35),
                sf3: mixHex(colors.bg, '#ffffff', dark ? 0.17 : 0.15),
                onSf: (isDarkBg(colors.bg) ? '#F7F4FF' : '#1C1B22'),
                onSfV: mixHex((isDarkBg(colors.bg) ? '#F7F4FF' : '#1C1B22'), colors.bg, 0.38),
                outline: mixHex(colors.bg, (isDarkBg(colors.bg) ? '#F7F4FF' : '#1C1B22'), 0.22),
            };
            root.setProperty('--p', k.p);
            root.setProperty('--p-c', k.pC);
            root.setProperty('--s', k.s);
            root.setProperty('--t', k.t);
            root.setProperty('--e', k.e);
            root.setProperty('--sf', k.sf);
            root.setProperty('--sf-1', k.sf1);
            root.setProperty('--sf-2', k.sf2);
            root.setProperty('--sf-3', k.sf3);
            root.setProperty('--on-sf', k.onSf);
            root.setProperty('--on-sf-v', k.onSfV);
            root.setProperty('--outline', k.outline);
            applyAccentColor();
            applyDarkMode();
            APP.customThemeActive = colors;
            APP.theme = 'custom-active';
            if (persist) saveToStorage();
        }

        function saveCustomThemeSlot(slot) {
            const colors = getCustomThemeColors();
            APP.customThemes = APP.customThemes || [null, null, null];
            while (APP.customThemes.length < 3) APP.customThemes.push(null);
            APP.customThemes[slot] = colors;
            renderCustomThemeSlots();
            saveToStorage();
            showNotice('Custom theme saved to slot ' + (slot + 1), 'success');
        }

        function applyCustomThemeSlot(slot, persist = true) {
            const colors = (APP.customThemes || [])[slot];
            if (!colors) { showNotice('Slot ' + (slot + 1) + ' is empty', 'info'); return; }
            setCustomThemeInputs(colors);
            APP.theme = 'custom-' + slot;
            // apply colors
            APP.accentColor = colors.main;
            APP.accentLight = colors.sub;
            APP.darkMode = isDarkBg(colors.bg);
            const root = document.documentElement.style;
            root.setProperty('--theme-bg', colors.bg);
            root.setProperty('--theme-main', colors.main);
            root.setProperty('--theme-sub', colors.sub);
            const dark = APP.darkMode;
            const k = {
                p: colors.main,
                pC: mixHex(colors.main, dark ? '#000000' : '#ffffff', dark ? 0.72 : 0.86),
                s: colors.sub,
                t: colors.sub,
                e: colors.sub,
                sf: mixHex(colors.bg, '#ffffff', dark ? 0.05 : 0.80),
                sf1: mixHex(colors.bg, '#ffffff', dark ? 0.08 : 0.60),
                sf2: mixHex(colors.bg, '#ffffff', dark ? 0.12 : 0.35),
                sf3: mixHex(colors.bg, '#ffffff', dark ? 0.17 : 0.15),
                onSf: (isDarkBg(colors.bg) ? '#F7F4FF' : '#1C1B22'),
                onSfV: mixHex((isDarkBg(colors.bg) ? '#F7F4FF' : '#1C1B22'), colors.bg, 0.38),
                outline: mixHex(colors.bg, (isDarkBg(colors.bg) ? '#F7F4FF' : '#1C1B22'), 0.22),
            };
            root.setProperty('--p', k.p);
            root.setProperty('--p-c', k.pC);
            root.setProperty('--s', k.s);
            root.setProperty('--t', k.t);
            root.setProperty('--e', k.e);
            root.setProperty('--sf', k.sf);
            root.setProperty('--sf-1', k.sf1);
            root.setProperty('--sf-2', k.sf2);
            root.setProperty('--sf-3', k.sf3);
            root.setProperty('--on-sf', k.onSf);
            root.setProperty('--on-sf-v', k.onSfV);
            root.setProperty('--outline', k.outline);
            applyAccentColor();
            applyDarkMode();
            if (persist) saveToStorage();
        }

        function renderCustomThemeSlots() {
            const container = document.getElementById('custom-theme-slots');
            if (!container) return;
            const themes = APP.customThemes || [null, null, null];
            container.innerHTML = themes.map((c, i) => {
                const dots = c ? [c.bg, c.main, c.sub].map(x => `<span class="theme-swatch" style="background:${x}"></span>`).join('') : '<span class="text-[10px] text-slate-400">Empty</span>';
                return `<div class="flex flex-col gap-1 p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white/70 dark:bg-slate-900/60">
                    <span class="text-[10px] font-medium">Slot ${i + 1}</span>
                    <span class="flex gap-0.5">${dots}</span>
                    <div class="flex gap-1">
                        <button onclick="applyCustomThemeSlot(${i})" class="flex-1 flex items-center justify-center text-[10px] px-1.5 py-1 rounded bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700" title="Apply"><i data-lucide="check" class="w-3 h-3"></i></button>
                        <button onclick="saveCustomThemeSlot(${i})" class="flex-1 flex items-center justify-center text-[10px] px-1.5 py-1 rounded bg-indigo-500/20 text-indigo-600 dark:text-indigo-300 hover:bg-indigo-500/30" title="Save"><i data-lucide="save" class="w-3 h-3"></i></button>
                    </div>
                </div>`;
            }).join('');
            initLucide();
        }

        function renderThemePicker() {
            const grid = document.getElementById('theme-grid');
            if (!grid) return;
            const themeNames = ['dictcab', ...Object.keys(THEMES).filter(n => n !== 'dictcab')];
            grid.innerHTML = themeNames.map(name => {
                const t = THEMES[name];
                const colors = (t.palette || [t.bg, t.main, t.sub]).slice(0, 3);
                const dots = colors.map(c => `<span class="theme-swatch" style="background:${c}"></span>`).join('');
                const label = name === 'dictcab' ? 'Dictcab' : name.replace(/-/g, ' ').replace(/\b\w/g, ch => ch.toUpperCase());
                return `<button onclick="applyTheme('${name}')" class="flex items-center gap-2 px-2.5 py-1.5 rounded-xl text-xs font-medium border border-slate-200 dark:border-slate-700 bg-white/70 dark:bg-slate-900/60 hover:shadow" title="${label}"><span class="flex gap-0.5">${dots}</span>${label}</button>`;
            }).join('');
        }

        async function init() {
            exposeGlobals();
            bindDelegatedHandlers();
            loadFromStorage();
            applyDarkMode();
            applyBgPalette();
            applyTheme(APP.theme || 'serika-dark', false);
            renderThemePicker();
            renderCustomThemeSlots();
            initColumnResizing();
            initHeaderColumnIcons();
            syncHeaderLabels();
            window.addEventListener('resize', syncHeaderLabels);
            renderFilterFieldList();
            const authGasInput = document.getElementById('auth-gas-url');
            if (authGasInput) authGasInput.value = APP.settings.gasUrl || '';
            const settingsGasInput = document.getElementById('settings-gas-url');
            const settingsUsernameInput = document.getElementById('settings-username');
            if (settingsGasInput) settingsGasInput.value = APP.settings.gasUrl || '';
            if (settingsUsernameInput) settingsUsernameInput.value = APP.settings.username || '';
            const displayUser = document.getElementById('display-username');
            if (displayUser) displayUser.innerHTML = 'Pick Up Vocab,<wbr> Fast Track To LEVEL UP!';
            const displaySys = document.getElementById('display-sysname');
            if (displaySys) displaySys.textContent = APP.settings.systemName || 'Dictcab';
            const typhoonInput = document.getElementById('settings-typhoon-api-key');
            const providerSelect = document.getElementById('settings-ai-provider');
            if (typhoonInput) typhoonInput.value = APP.settings.typhoonApiKey || '';
            if (providerSelect) providerSelect.value = APP.settings.aiProvider || 'google';
            syncAiProviderUI();
            const rememberCb = document.getElementById('settings-remember-login');
            if (rememberCb) rememberCb.checked = APP.rememberLogin !== false;
            updateStatusLabel();
            switchAuthTab('returning');
            initLucide();
            if (APP.isLoggedIn) {
                if (APP.settings.gasUrl && APP.isOnlineMode) {
                    showTopLoader();
                    await pullFromSheet({ silent: true });
                }
                enterMainWorkspace();
            } else if (APP.settings.gasUrl && !APP.words.length) {
                // This build has no sign-in screen, so a brand-new device (a phone)
                // starts signed out with no stored words and used to show an empty
                // table forever. Connect to the shared sheet and pull instead.
                APP.isLoggedIn = true;
                APP.isOnlineMode = true;
                showTopLoader();
                await pullFromSheet({ silent: true });
                enterMainWorkspace();
            }
        }
        document.addEventListener('DOMContentLoaded', init);

